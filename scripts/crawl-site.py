#!/usr/bin/env python3
"""Crawl rendered navigation, fragment targets, sitemaps and SEO on a local production build."""
import argparse
import concurrent.futures
from collections import Counter, defaultdict
from html.parser import HTMLParser
import gzip
import json
from pathlib import Path
import re
import sys
import subprocess
import time
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qsl, quote, unquote, urlencode, urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, ProxyHandler, Request, build_opener
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
LOCALES = "en ru zh-cn zh-tw tr ko-kr es pt-br ja de fr it".split()
LOCALE_PROBES = ("", "/developers", "/start", "/build", "/docs", "/docs/developers/tooling")
PUBLIC_HOSTS = {"www.ergoblockchain.org", "ergoblockchain.org"}
SCRIPTS = re.compile(r"(<script\b[^>]*>).*?</script>", re.I | re.S)
CSS_URL = re.compile(r"""url\(\s*['"]?([^)'"]+)['"]?\s*\)""", re.I)
READ_APIS = {
    "/api/agent-economy/" + name for name in (
        "discovery", "events", "first-receipt", "launch-kit", "live", "mainnet-gate", "proofs",
        "release/current", "review-pack", "roadmap", "wallet-agent", "wallet-agent/policy-check",
        "wallet-agent/reference-flow")
} | {"/api/agents", "/api/agents/mcp-tools", "/api/agents/onboarding", "/api/agents/publish",
     "/api/agents/registry", "/api/agents/reputation", "/api/dev/services", "/api/dev/tools",
     "/api/ergo-watch", "/api/ergo-watch/sigmausd", "/api/jobs", "/api/jobs/accept", "/api/jobs/quote", "/api/protocol-facts",
     "/api/sage/accord", "/api/sage/activity", "/api/sage/signer-health"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.ids, self.assets = set(), set(), set()
        self.alts, self.canonicals, self.robots, self.descriptions = [], [], [], []
        self.language_links = []
        self.lang = self.title = ""
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in {"img", "script", "iframe", "video", "source", "audio", "embed", "object"}:
            self.assets.update(a[k] for k in ("src", "poster", "data") if a.get(k))
        if a.get("style"):
            self.assets.update(CSS_URL.findall(a["style"]))
        if tag in {"img", "source", "link"}:
            srcset = a.get("srcset") or a.get("imagesrcset") or ""
            if srcset and "data:" not in srcset:
                self.assets.update(item.strip().split()[0] for item in srcset.split(",") if item.strip())
        if "id" in a:
            self.ids.add(a["id"])
        if tag == "a":
            if a.get("href") and a.get("hreflang") and "data-site-language" in a:
                self.language_links.append((a["hreflang"].lower(), a["href"]))
            elif a.get("href"):
                self.links.add(a["href"])
            if "name" in a:
                self.ids.add(a["name"])
        elif tag == "html":
            self.lang = a.get("lang", "").lower()
        elif tag == "link":
            rel = (a.get("rel") or "").lower().split()
            if a.get("href") and set(rel) & {"icon", "apple-touch-icon", "stylesheet", "preload", "manifest", "search", "modulepreload"}:
                self.assets.add(a["href"])
            if "canonical" in rel:
                self.canonicals.append(a.get("href") or "")
            if "alternate" in rel and a.get("hreflang"):
                self.alts.append((a["hreflang"].lower(), a.get("href") or ""))
        elif tag == "meta":
            if (a.get("property") or a.get("name")) in {"og:image", "og:image:secure_url", "twitter:image"} and a.get("content"):
                self.assets.add(a["content"])
            if a.get("name") == "robots":
                self.robots.append(a.get("content", ""))
            if a.get("name") == "description":
                self.descriptions.append(a.get("content", ""))
        elif tag == "title":
            self.in_title = True

    def handle_data(self, data):
        if self.in_title:
            self.title += data

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def language(path):
    segment = path.partition("?")[0].split("/")[1].lower()
    return segment if segment in LOCALES else "en"


def route(path):
    parts = path.partition("?")[0].strip("/").split("/")
    return "/" + "/".join(parts[1:] if parts[0] in LOCALES else parts)


def is_doc(path):
    return path == "/docs" or path.startswith("/docs/")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--base", default="http://localhost:3000")
    cli.add_argument("--canonical-origin", default="https://www.ergoblockchain.org")
    cli.add_argument("--workers", type=int, default=4)
    cli.add_argument("--history", type=Path, help="Also recheck all successful and redirect URLs in a previous requests.jsonl.gz journal")
    cli.add_argument("--all-locales", action="store_true", help="Expand links from each locale and visit every advertised alternate")
    cli.add_argument("--output", type=Path, default=Path("artifacts/site-crawl.json"))
    args = cli.parse_args()
    base, origin = args.base.rstrip("/"), args.canonical_origin.rstrip("/")
    if urlsplit(base).hostname not in {"127.0.0.1", "localhost", "::1"}:
        cli.error("--base must be a local site server")
    hosts = {urlsplit(base).netloc, urlsplit(origin).netloc, *PUBLIC_HOSTS}
    errors, skipped = defaultdict(set), set()
    pages, redirects, statuses = {}, {}, {}
    pending, sitemap, search, probes, images = set(), set(), set(), set(), set()
    fragments, sources = defaultdict(set), defaultdict(set)
    canonical_titles = defaultdict(set)
    assets, pdfs, history = set(), set(), set()

    def target(source, href, keep_tracking=False):
        parsed = urlsplit(urljoin(base + source, href))
        if parsed.scheme not in {"http", "https"} or parsed.netloc not in hosts:
            return None
        path = quote(unquote(parsed.path or "/"), safe="/!$&'()*+,-.:;=@_~")
        # Tabs can change which fragment targets are rendered. Tracking parameters do not.
        query = [(k,v) for k,v in parse_qsl(parsed.query, keep_blank_values=True) if keep_tracking or not k.startswith("utm_")]
        return path + ("?" + urlencode(query) if query else ""), unquote(parsed.fragment)

    def include(path):
        path = path.partition("?")[0]
        if path.startswith(("/_next/static/", "/_next/image")):
            return True
        if path.startswith(("/admin", "/_next/", "/_vercel/", "/ui-kit", "/test-")):
            return False
        if path.startswith("/api/"):
            return path in READ_APIS or path.startswith("/api/pdf/") or re.fullmatch("/api/sage/receipt/[0-9a-f]{64}", path) is not None
        return True

    def request(path, full=False):
        req = Request(base + path, headers={"User-Agent": "ErgoSiteAudit/1.0 (compatible; Googlebot)", "Accept": "*/*"})
        for attempt in range(3):
            try:
                with build_opener(ProxyHandler({}), NoRedirect).open(req, timeout=45) as response:
                    kind = response.headers.get_content_type()
                    body = response.read() if full or kind in {"text/html", "text/css"} else response.read(8)
                    return response.status, kind, body, ""
            except HTTPError as exc:
                if exc.code not in (429, 502, 503, 504) or attempt == 2:
                    return exc.code, "", b"", exc.headers.get("Location", "")
            except (URLError, OSError) as exc:
                if attempt == 2:
                    return 0, "", b"", str(exc)
            time.sleep(1 + attempt)

    xml_paths = ["/sitemap.xml"]
    visited_xml = set()
    while xml_paths:
        path = xml_paths.pop()
        if path in visited_xml:
            continue
        visited_xml.add(path)
        status, _, body, _ = request(path, full=True)
        if status != 200:
            errors[path].add(f"sitemap HTTP {status}")
            continue
        xml = ET.fromstring(body)
        for item in xml:
            href = item.findtext("{*}loc", "")
            value = target(path, href)
            if not value or not href:
                errors[path].add(f"invalid sitemap location {href}")
                continue
            listed = value[0]
            if item.tag.endswith("}sitemap"):
                xml_paths.append(listed)
            elif item.tag.endswith("}url"):
                sitemap.add(listed)
                for loc in item.findall("{*}image/{*}loc"):
                    asset = target(path, loc.text or "")
                    if asset:
                        images.add(asset[0])
    if not sitemap:
        errors["/sitemap.xml"].add("empty sitemap")
    inventory = json.loads(subprocess.check_output(["node", "scripts/site-crawl-inputs.cjs"], cwd=ROOT))
    header_search = inventory["search"]
    docs_policy = inventory["indexableDocs"]
    for pathname, indexable in docs_policy.items():
        if (pathname in sitemap) != indexable:
            errors[pathname].add("submitted docs disagree with the configured index policy")
    for href in header_search:
        value = target("/", href)
        if value and include(value[0]):
            search.add(value[0])
            if value[1]:
                fragments[value].add("header search")

    # Each search API has its own consumers and URL inventory.
    for index in ("/api/search-index", "/api/search.json", "/api/site-search/en"):
        status, _, payload, _ = request(index, full=True)
        if status != 200:
            errors[index].add(f"HTTP {status}")
            continue
        data = json.loads(payload)
        if index == "/api/search-index":
            entries = [entry for group in data["index"].values() for entry in group]
        elif index == "/api/search.json":
            entries = data["pages"]
        else:
            entries = data["items"]
        for entry in entries:
            value = target("/", entry.get("url") or entry["href"])
            if value and include(value[0]):
                search.add(value[0])
                if value[1]:
                    fragments[value].add(index)
    status, _, payload, _ = request("/opensearch.xml", full=True)
    if status != 200:
        errors["/opensearch.xml"].add(f"HTTP {status}")
    else:
        for element in ET.fromstring(payload):
            url = (element.attrib.get("template") or element.text or "").replace("{searchTerms}", "wallet")
            if url.startswith(("http:", "https:", "/")):
                dest = target("/", url)
                if dest:
                    search.add(dest[0])
    if args.history:
        opener = gzip.open if args.history.suffix == ".gz" else open
        with opener(args.history, "rt") as journal:
            for line in journal:
                item = json.loads(line)
                if item["status"] < 400:
                    dest = target("/", item["path"], keep_tracking=True)
                    if dest and include(dest[0]):
                        history.add(dest[0])

    aliases = {}
    for config in ("legacy-route-redirects", "legacy-docs-redirects"):
        for original, dest in json.loads((ROOT / f"src/config/{config}.json").read_text()).items():
            for prefix in ("", "/ru"):
                # Static Unicode paths are represented percent-encoded on the wire.
                public = target("/", prefix + original)[0]
                destination = prefix + dest if dest.startswith("/") else dest
                if prefix and is_doc(original):
                    # Next redirects language-prefixed bookmarks before resolving historical slugs.
                    destination = original
                elif is_doc(dest):
                    destination = dest
                aliases[public] = destination
                if config == "legacy-docs-redirects":
                    aliases[public + ".md"] = target("/", original)[0]
    resources = json.loads((ROOT / "src/config/legacy-resource-paths.json").read_text())
    localized_resources = {f"/{locale}{path}": path for locale in LOCALES[1:] for path in resources}
    aliases.update(localized_resources)
    pending.update(history | aliases.keys())

    static_routes = set()
    app = ROOT / "src/app/[locale]"
    for file in app.rglob("page.tsx"):
        segments = file.parent.relative_to(app).parts
        if all(not s.startswith(("[", "@", "_", "(")) for s in segments):
            public = "/" + "/".join(segments)
            if include(public):
                static_routes.add(public)
    probes.update("/" + locale + suffix for locale in LOCALES if locale != "en" for suffix in LOCALE_PROBES)
    expected_html = static_routes | sitemap | probes
    if args.all_locales:
        public_routes = {p for p in expected_html | search if language(p) == "en" and not Path(p).suffix
                         and not p.startswith("/api/") and "?" not in p}
        probes.update("/" + locale + ("" if p == "/" else p) for p in public_routes for locale in LOCALES[1:])
        expected_html |= probes
    # Explicitly exercise localized bookmarks even though the UI links straight to English.
    for path in probes:
        if language(path) != "en" and is_doc(route(path)) and route(path) in docs_policy:
            aliases.setdefault(path, route(path))
    pending |= static_routes | sitemap | images | search | probes
    seen_errors = set()

    def fetch_batch(pool, batch):
        # Bound retained response bodies even when an earlier URL is slow to render.
        for i in range(0, len(batch), 48):
            chunk = batch[i:i + 48]
            yield from zip(chunk, pool.map(request, chunk))
            for failed in sorted(errors.keys() - seen_errors):
                if len(seen_errors) < 20:
                    print(f"Issue at {failed}: {min(errors[failed])}", flush=True)
                seen_errors.add(failed)
            if (i + len(chunk)) // 500 > i // 500:
                print(f"Checked {len(statuses)} addresses, {len(errors)} with issues", flush=True)

    rounds = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        while pending:
            batch, pending = sorted(pending - statuses.keys()), set()
            if not batch:
                break
            if len(statuses) + len(batch) > (60000 if args.all_locales else 12000):
                raise RuntimeError("Crawl did not converge. Inspect the navigation before increasing the bound.")
            rounds.append(len(batch))
            print(f"Wave {len(rounds)}: checking {len(batch)} addresses", flush=True)
            for path, (status, kind, body, location) in fetch_batch(pool, batch):
                statuses[path] = status
                if path in aliases:
                    actual = urljoin(base + path, location)
                    desired = urljoin(base, aliases[path])
                    if status not in (301, 308) or unquote(actual) != unquote(desired):
                        errors[path].add(f"expected permanent redirect to {aliases[path]}, got {status} {location}")
                if 300 <= status < 400 and location:
                    dest = target(path, location)
                    if path in sitemap:
                        errors[path].add(f"sitemap redirect to {location}")
                    if dest and include(dest[0]):
                        redirects[path] = dest[0]
                        pending.add(dest[0])
                    continue
                if status != 200:
                    errors[path].add(f"HTTP {status} {location}".strip())
                    continue
                if path.partition("?")[0].lower().endswith(".pdf"):
                    pdfs.add(path)
                    if kind != "application/pdf" or not body.startswith(b"%PDF-"):
                        errors[path].add("invalid PDF response")
                if kind == "text/css":
                    for raw in CSS_URL.findall(body.decode("utf-8", "replace")):
                        value = target(path, raw)
                        if value and include(value[0]):
                            assets.add(value[0])
                            pending.add(value[0])
                if kind != "text/html":
                    if path in expected_html:
                        errors[path].add(f"expected HTML, received {kind!r}")
                    continue
                doc = Page()
                doc.feed(SCRIPTS.sub(r"\1</script>", body.decode("utf-8", "replace")))
                pages[path] = doc
                expected = origin + path.partition("?")[0]
                expected_lang = language(path)
                if doc.lang != expected_lang:
                    errors[path].add(f"html lang={doc.lang!r}, expected {expected_lang}")
                if is_doc(route(path)) and expected_lang != "en":
                    errors[path].add("localized document served HTML rather than redirecting to English")
                indexable = not any("noindex" in value.lower() for value in doc.robots)
                if route(path) in docs_policy and docs_policy[route(path)] != indexable:
                    errors[path].add("rendered robots disagree with the configured docs policy")
                if path in sitemap and not indexable:
                    errors[path].add("sitemap advertises a noindex page")
                own = expected.rstrip("/")
                candidates = [value.rstrip("/") for value in doc.canonicals]
                # Nontranslated interfaces can canonically reference the English article.
                allowed = {own}
                if path not in sitemap and expected_lang != "en" and route(path) not in {"/", "/start", "/developers"} and not is_doc(route(path)):
                    allowed.add((origin + route(path)).rstrip("/"))
                if (indexable or path in sitemap or route(path).startswith("/docs")) and (len(candidates) != 1 or candidates[0] not in allowed):
                    errors[path].add(f"canonical={doc.canonicals!r}, expected {sorted(allowed)}")
                if path in sitemap or route(path).startswith("/docs"):
                    if not doc.title.strip() or len(doc.descriptions) != 1 or not doc.descriptions[0].strip():
                        errors[path].add("missing title or unique description")
                    if path in sitemap:
                        canonical_titles[expected_lang, doc.title.strip()].add(path)
                alt_tags = set()
                for code, href in doc.alts:
                    alt = target(path, href)
                    suffix = "" if route(path) == "/" else route(path)
                    wanted = (origin + ("" if code in {"en", "x-default"} else "/" + code) + suffix).rstrip("/")
                    if code in alt_tags or href.rstrip("/") != wanted or code not in {*LOCALES, "x-default"}:
                        errors[path].add(f"invalid or duplicate hreflang {code}: {href}")
                    alt_tags.add(code)
                    if candidates != [own]:
                        errors[path].add("noncanonical alias advertises hreflang")
                    if args.all_locales and alt:
                        pending.add(alt[0])
                if alt_tags and expected_lang not in alt_tags:
                    errors[path].add("hreflang cluster does not include its own language")
                for raw in doc.assets:
                    value = target(path, raw)
                    if value and include(value[0]):
                        assets.add(value[0])
                        pending.add(value[0])
                        if len(sources[value[0]]) < 8:
                            sources[value[0]].add(path)
                doc.assets.clear()
                # The short PR crawl samples localized pages. Check the target of every
                # language choice here, and request them all in the full locale crawl.
                for code, href in doc.language_links:
                    page_route = route(path)
                    localized_route = "" if page_route == "/" or is_doc(page_route) else page_route
                    wanted = page_route if code == "en" else "/" + code + localized_route
                    if code not in LOCALES or target(path, href) != target(path, wanted):
                        errors[path].add(f"incorrect {code} language choice: {href}, expected {wanted}")
                    if args.all_locales or href in expected_html:
                        doc.links.add(href)
                doc.language_links.clear()
                for href in doc.links:
                    value = target(path, href)
                    if not value:
                        continue
                    dest, fragment = value
                    segments = urlsplit(dest).path.strip("/").split("/")
                    if len(segments) > 1 and segments[0] in LOCALES and segments[1] in LOCALES:
                        errors[path].add(f"navigation repeats the locale prefix: {href}")
                    if language(dest) != "en" and is_doc(route(dest)):
                        errors[path].add(f"navigation links to a locale-prefixed English document: {href}")
                    if not args.all_locales and expected_lang != "en":
                        continue
                    if language(dest) != "en" and route(dest).startswith("/api/"):
                        errors[path].add(f"localized link to a language-independent API: {href}")
                    if not include(dest):
                        skipped.add(dest)
                        continue
                    if len(sources[dest]) < 8:
                        sources[dest].add(path)
                    pending.add(dest)
                    if fragment and fragment.lower() != "top" and not fragment.startswith(":~:text="):
                        if len(fragments[(dest, fragment)]) < 8:
                            fragments[(dest, fragment)].add(path)
                doc.links.clear()

    for path, doc in pages.items():
        for code, href in doc.alts:
            if code == "x-default":
                continue
            alt = target(path, href)
            if not alt or alt[0] not in pages:
                continue
            translated = pages[alt[0]]
            if [value.rstrip("/") for value in translated.canonicals] != [href.rstrip("/")]:
                errors[path].add(f"advertised {code} alternative is not self-canonical: {href}")
            own_href = (origin + path.partition("?")[0]).rstrip("/")
            if not any(lang == language(path) and url.rstrip("/") == own_href for lang, url in translated.alts):
                errors[path].add(f"missing reciprocal hreflang from {alt[0]}")
    for paths in canonical_titles.values():
        if len(paths) > 1:
            for path in paths:
                errors[path].add(f"duplicate sitemap title: {sorted(paths - {path})}")
    for (path, fragment), refs in fragments.items():
        resolved, seen = path, set()
        while resolved in redirects and resolved not in seen:
            seen.add(resolved)
            resolved = redirects[resolved]
        if resolved in pages and fragment not in pages[resolved].ids:
            errors[path].add(f"missing #{fragment} linked by {min(refs)}")
    for path in redirects:
        seen = set()
        here = path
        while here in redirects and here not in seen:
            seen.add(here)
            here = redirects[here]
        if here in seen:
            errors[path].add("redirect loop")

    report = {
        "origin": base, "canonicalOrigin": origin, "allLocales": args.all_locales,
        "requests": len(statuses), "status": dict(Counter(statuses.values())),
        "html": len(pages), "docsRoutes": len(docs_policy), "indexableDocs": sum(docs_policy.values()), "sitemaps": len(visited_xml) - 1, "listed": len(sitemap),
        "headerSearchTargets": len(header_search), "searchTargets": len(search), "fragmentTargets": len(fragments), "languageProbes": len(probes),
        "sitemapImages": len(images), "assetTargets": len(assets), "pdfDownloads": len(pdfs),
        "legacyRedirects": len(aliases), "localizedResourceRedirects": len(localized_resources), "historicalTargets": len(history), "rounds": rounds, "excludedPrivateOrApi": sorted(skipped),
        "errors": {p: {"issues": sorted(notes), "linkedFrom": sorted(sources[p])[:8]} for p, notes in sorted(errors.items())},
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n")
    print(json.dumps({k: v for k, v in report.items() if k not in {"errors", "excludedPrivateOrApi"}}))
    for path, issue in list(report["errors"].items())[:20]:
        print(path, issue)
    print(f"{len(errors)} addresses with issues. Report: {args.output}")
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(main())
