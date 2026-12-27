import { test, expect } from '@playwright/test'

test.describe('Critical Smoke Paths', () => {
  test('the header leads to the pages about paying agents', async ({ page, isMobile }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('footer')).toBeVisible()

    const toggle = page.getByRole('button', { name: 'Open menu', exact: true })
    if (isMobile) {
      for (const width of [280, 320]) {
        await page.setViewportSize({ width, height: 800 })
        const header = page.locator('header')
        await expect(header.locator('a[href="/build/quickstart"]:visible')).toHaveCount(0)
        const overlap = await header.locator('a:visible, button:visible, summary:visible').evaluateAll(controls => {
          const boxes = controls.map(control => control.getBoundingClientRect()).sort((a, b) => a.left - b.left)
          return boxes.some((box, i) => box.left < 0 || box.right > window.innerWidth || (i > 0 && box.left < boxes[i - 1].right - 0.5))
        })
        expect(overlap, `header controls at ${width}px`).toBe(false)
      }
      await toggle.click()
      await expect(page.getByRole('dialog').getByRole('link', { name: 'Get the code' })).toHaveAttribute('href', '/build/quickstart')
    }
    const nav = page.getByRole('navigation', { name: 'Main navigation', exact: true })
    const build = nav.getByRole('button', { name: 'Build' })
    const about = nav.getByRole('button', { name: 'About Ergo' })
    for (const [name, href] of [['How it works', '/agent-economy'], ['Compare', '/agent-economy/vs'], ['Projects', '/agent-economy/projects'], ['Status', '/agent-economy/status'], ['Blog', '/blog']]) {
      await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href)
    }
    await expect(nav.getByRole('button')).toHaveCount(2)

    await about.click()
    await expect(nav.getByRole('link', { name: 'Wallets', exact: true })).toHaveAttribute('href', '/wallet')
    await expect(nav.getByRole('link', { name: 'Main site of Ergo' })).toHaveAttribute('href', 'https://ergoplatform.org/')
    await build.click()
    await expect(nav.getByRole('link', { name: 'Wallets', exact: true })).toBeHidden()
    await expect(nav.getByRole('link', { name: 'Quickstart' })).toHaveAttribute('href', '/build/quickstart')
    await expect(nav.getByRole('link', { name: 'Contract playground' })).toHaveAttribute('href', '/build/playground')

    if (isMobile) {
      await page.getByRole('dialog').getByRole('button', { name: 'Close menu' }).click()
      await expect(page.getByRole('dialog')).toBeHidden()
      await toggle.focus()
      await page.keyboard.press('Enter')
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(toggle).toBeFocused()
    } else {
      await expect(build).toHaveAttribute('aria-keyshortcuts', /ArrowDown/)
      await build.focus()
      await page.keyboard.press('ArrowDown')
      await expect(nav.getByRole('link', { name: 'Quickstart' })).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(build).toBeFocused()
      await expect(nav.getByRole('link', { name: 'Quickstart' })).toBeHidden()
    }
  })

  test.describe('Navigation without JavaScript', () => {
    test.use({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } })

    test('offers all twelve languages and follows the current page in a short viewport', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 360 })
      await page.goto('/fr/start', { waitUntil: 'domcontentloaded' })
      const trigger = page.getByRole('button', { name: /^Changer de langue/ })
      await expect(trigger).toContainText(/fr/i)
      await trigger.click()
      const choices = page.getByRole('list', { name: 'Changer de langue' })
      await expect(choices.getByRole('link')).toHaveCount(12)
      const box = await choices.boundingBox()
      expect(box).toBeTruthy()
      expect(box!.x).toBeGreaterThanOrEqual(0)
      expect(box!.x + box!.width).toBeLessThanOrEqual(320)
      expect(box!.y + box!.height).toBeLessThanOrEqual(360)
      await expect(choices.locator('a[hreflang="en"]')).toHaveAttribute('href', '/start')
      await expect(choices.locator('a[hreflang="zh-TW"]')).toHaveAttribute('href', '/zh-tw/start')
      await choices.locator('a[hreflang="it"]').click()
      await expect(page).toHaveURL(/\/it\/start$/)
      await expect(page.locator('html')).toHaveAttribute('lang', 'it')
    })

    test('opens and closes the mobile drawer and follows a localized link', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto('/ru', { waitUntil: 'domcontentloaded' })
      const menu = page.getByRole('button', { name: 'Открыть меню' })
      const dialog = page.getByRole('dialog', { name: 'Основная навигация' })
      await menu.click()
      await expect(dialog.getByRole('link', { name: 'Взять код' })).toHaveAttribute('href', '/ru/build/quickstart')
      await dialog.getByRole('button', { name: 'Закрыть меню' }).click()
      await expect(dialog).toBeHidden()
      await menu.click()
      await dialog.getByRole('button', { name: 'Разработка' }).click()
      await dialog.locator('a[href="/ru/patterns"]').click()
      await expect(page).toHaveURL(/\/ru\/patterns$/)
    })

    test('opens each section and follows a localized link', async ({ page }) => {
      await page.goto('/ru', { waitUntil: 'domcontentloaded' })
      const nav = page.getByRole('navigation', { name: 'Основная навигация' })
      await nav.getByRole('button', { name: 'Об Ergo' }).click()
      await expect(nav.locator('a[href="/ru/wallet"]')).toBeVisible()
      await nav.getByRole('button', { name: 'Разработка' }).click()
      await expect(nav.locator('a[href="/ru/wallet"]')).toBeHidden()
      await nav.locator('a[href="/ru/patterns"]').click()
      await expect(page).toHaveURL(/\/ru\/patterns$/)
    })
  })

  test('Russian introduction and footer links keep a single locale prefix', async ({ page }) => {
    await page.goto('/ru/start/introduction')

    const footer = page.getByRole('contentinfo')
    await expect(footer.locator('a[href="/ru/agent-economy"]')).toHaveCount(1)
    await expect(footer.locator('a[href="/ru/start/community"]')).toHaveCount(1)
    await expect(footer.locator('a[href="https://ergoplatform.org/"]').first()).toBeAttached()
    const main = page.getByRole('main')
    for (const slug of ['eutxo-model', 'secure-pow', 'storage-rent', 'privacy-features']) {
      await expect(main.locator(`a[href="/ru/technology/${slug}"]`).first()).toBeAttached()
    }
    await expect(page.locator('a[href^="/ru/ru/"]')).toHaveCount(0)
  })

  test('blog features the article about paying for accepted work', async ({ page }) => {
    await page.goto('/blog', { waitUntil: 'domcontentloaded' })

    await expect(page.getByRole('heading', { name: /Ergo Blog/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /How to Pay an AI Agent Only After the Work Is Accepted/i }).first()).toHaveAttribute(
      'href',
      '/blog/pay-ai-agent-after-work-is-accepted',
    )
  })

  test('the pages about paying agents lead to each other and to the code', async ({ page }) => {
    const code = 'https://github.com/bez111/ergo_v0/tree/main/examples/pay-on-acceptance'
    for (const [path, target] of [
      ['/', '/build/quickstart'],
      ['/agent-economy', '/agent-economy/vs'],
      ['/build/quickstart', code],
      ['/agent-economy/vs', code],
      ['/agent-economy/projects', 'https://agenticaihome.pages.dev/'],
      ['/agent-economy/status', code],
      ['/agent-economy/architecture', '/agent-economy'],
      ['/agents', '/llms.txt'],
      ['/developers', code],
    ]) {
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      await expect(page.locator('h1')).toBeVisible()
      await expect(page.getByRole('main').locator(`a[href="${target}"]`).first(), `${path} -> ${target}`).toBeAttached()
    }
  })

  test('replaced pages lead to their successors in the same language', async ({ page }) => {
    for (const [from, to] of [
      ['/agent-economy/start', '/build/quickstart'],
      ['/ru/agent-economy/clearing', '/ru/agent-economy'],
      ['/agent-economy/interop', '/agent-economy/vs'],
      ['/agent-economy/roadmap', '/agent-economy/status'],
    ]) {
      const response = await page.goto(from, { waitUntil: 'domcontentloaded' })
      expect(response?.status()).toBe(200)
      expect(new URL(page.url()).pathname).toBe(to)
    }
  })

  test('demos and drafts say what they are', async ({ page }) => {
    await page.goto('/agents/registry', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('note')).toContainText('sample data')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await page.goto('/ru/demos', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('note').getByRole('link')).toHaveAttribute('href', '/ru/agent-economy')
  })

  test('robots and sitemap are accessible', async ({ page }) => {
    const robots = await page.goto('/robots.txt')
    expect(robots?.status()).toBe(200)
    const robotsText = await robots?.text()
    expect(robotsText).toMatch(/User-Agent:/i)
    expect(robotsText).toContain('Sitemap:')

    const sitemap = await page.goto('/sitemap.xml')
    expect(sitemap?.status()).toBe(200)
    const sitemapText = await sitemap?.text()
    expect(sitemapText).toContain('<?xml')
    expect(sitemapText).toContain('<sitemapindex')
    expect(sitemapText).toContain('/sitemaps/sitemap-pages.xml')

    const pagesSitemap = await page.goto('/sitemaps/sitemap-pages.xml')
    expect(pagesSitemap?.status()).toBe(200)
    const pagesSitemapText = await pagesSitemap?.text()
    expect(pagesSitemapText).toContain('<urlset')
  })
})
