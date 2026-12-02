import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isDocsPath } from './i18n/docs-path';
import { docsPathHeader, routing } from './i18n/routing';
import docsAliases from './config/legacy-docs-redirects.json';
import routeAliases from './config/legacy-route-redirects.json';
import resourceAliases from './config/legacy-resource-paths.json';

const legacyDocsRedirects = new Map(Object.entries(docsAliases));
const legacyResourcePaths = new Set(resourceAliases);

const intlProxy = createMiddleware(routing);
const localeHeaderName = 'X-NEXT-INTL-LOCALE';
const internalLocaleRewriteHeader = 'X-ERGO-INTERNAL-LOCALE-REWRITE';
const agentHubHosts = new Set([
  'agents.ergoblockchain.org',
]);
const localePrefixes = new Set([
  'en', 'ru', 'zh-cn', 'zh-tw',
  'tr', 'ko-kr', 'es', 'pt-br',
  'ja', 'de', 'fr', 'it',
]);
const legacyRouteRedirects = new Map(Object.entries(routeAliases).map(([path, destination]) => [encodeURI(path), destination]));

export function proxy(request: NextRequest) {
  const host = normalizeHost(request.headers.get('host'));
  const path = request.nextUrl.pathname;
  const currentPath = normalizePathname(path);
  const firstSegment = currentPath.split('/')[1];
  const routePath = localePrefixes.has(firstSegment) ? currentPath.slice(firstSegment.length + 1) : currentPath;
  if (localePrefixes.has(firstSegment) && routePath.startsWith('/api/')) {
    if ((request.method === 'GET' || request.method === 'HEAD') && legacyResourcePaths.has(routePath)) {
      const url = request.nextUrl.clone();
      url.pathname = routePath;
      return NextResponse.redirect(url, 308);
    }
    return NextResponse.next();
  }
  if (isDocsPath(routePath)) {
    // All rendering branches forward request.headers. Set this from the URL on
    // each pass, including the internal /en rewrite, before next-intl sees it.
    request.headers.set(docsPathHeader, routePath);
  }

  if (request.headers.get(internalLocaleRewriteHeader) === '1') {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(localeHeaderName, routing.defaultLocale);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const agentHubPath = getAgentHubPath(path);
  if (agentHubHosts.has(host) && agentHubPath) {
    const url = request.nextUrl.clone();
    url.pathname = agentHubPath;
    return NextResponse.rewrite(url);
  }

  const legacyRedirectPath = getLegacyRedirectPath(path);
  if (legacyRedirectPath) {
    if (legacyRedirectPath.startsWith('https://')) {
      return NextResponse.redirect(legacyRedirectPath, 308);
    }
    const url = request.nextUrl.clone();
    url.pathname = legacyRedirectPath;
    return NextResponse.redirect(url, 308);
  }

  if (firstSegment && localePrefixes.has(firstSegment)) {
    return intlProxy(request);
  }

  const url = request.nextUrl.clone();
  url.pathname = currentPath === '/' ? '/en' : `/en${currentPath}`;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(localeHeaderName, routing.defaultLocale);
  requestHeaders.set(internalLocaleRewriteHeader, '1');
  return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
}

function getAgentHubPath(pathname: string): string | null {
  const normalized = normalizePathname(pathname);
  if (normalized === '/') return '/en/agent-economy/live';

  const parts = normalized.split('/').filter(Boolean);
  const maybeLocale = parts[0];
  if (maybeLocale && localePrefixes.has(maybeLocale) && parts.length === 1) {
    return `/${maybeLocale}/agent-economy/live`;
  }

  const locale = maybeLocale && localePrefixes.has(maybeLocale) ? maybeLocale : 'en';
  const routeParts = maybeLocale && localePrefixes.has(maybeLocale) ? parts.slice(1) : parts;
  const route = `/${routeParts.join('/')}`;
  const aliases = new Map<string, string>([
    ['/start', '/agent-economy/start'],
    ['/live', '/agent-economy/live'],
    ['/launch-kit', '/agent-economy/launch-kit'],
    ['/proofs', '/agent-economy/proofs'],
    ['/roadmap', '/agent-economy/roadmap'],
    ['/registry', '/agents/registry'],
    ['/reputation', '/agents/reputation'],
    ['/publish', '/agents/publish'],
    ['/onboarding', '/agents/onboarding'],
    ['/jobs', '/jobs'],
    ['/accept', '/jobs/accept'],
    ['/quote', '/jobs/quote'],
    ['/ergo-connect', '/build/ergo-connect'],
    ['/sage-widget', '/agent-economy/sage-widget'],
    ['/wallet-agent', '/agent-economy/wallet-agent'],
    ['/wallet-agent-runner', '/build/agent-payments/wallet-agent-runner'],
    ['/policy-playground', '/build/agent-payments/policy-playground'],
    ['/runner', '/build/agent-payments/wallet-agent-runner'],
    ['/trust', '/agent-economy/trust'],
    ['/review-pack', '/agent-economy/review-pack'],
    ['/quickstart', '/build/agent-payments/quickstart'],
    ['/playground', '/build/playground'],
    ['/services', '/build/services'],
  ]);
  const target = aliases.get(route);
  if (target) return `/${locale}${target}`;

  return null;
}

function normalizeHost(value: string | null): string {
  if (!value) return '';
  if (value.startsWith('[')) {
    const end = value.indexOf(']');
    return end >= 0 ? value.slice(1, end).toLowerCase() : value.toLowerCase();
  }
  return value.split(':')[0]?.toLowerCase() ?? '';
}

function getLegacyRedirectPath(pathname: string): string | null {
  const normalized = normalizePathname(pathname);
  const parts = normalized.split('/').filter(Boolean);
  const maybeLocale = parts[0];
  const locale = maybeLocale && localePrefixes.has(maybeLocale) ? maybeLocale : null;
  const route = locale ? `/${parts.slice(1).join('/')}` : normalized;
  const target = legacyRouteRedirects.get(route) ?? legacyDocsRedirects.get(route);

  if (!target) return null;
  return locale && target.startsWith('/') && !isDocsPath(target) ? `/${locale}${target}` : target;
}

function normalizePathname(pathname: string): string {
  if (pathname !== '/' && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

export const config = {
  // Match app routes while excluding APIs, Next internals, Vercel internals,
  // admin routes, and static assets with file extensions.
  matcher: [
    '/((?!api|admin|_next|_vercel|.*\\..*).*)',
    '/:locale(en|ru|zh-cn|zh-tw|tr|ko-kr|es|pt-br|ja|de|fr|it)/api/pdf/documents/:filename'
  ]
};
