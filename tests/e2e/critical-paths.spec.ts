import { test, expect } from '@playwright/test'

test.describe('Critical Smoke Paths', () => {
  test('header offers four entry points and compact task menus', async ({ page, isMobile }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('footer')).toBeVisible()

    const toggle = page.getByRole('button', { name: 'Open menu', exact: true })
    if (isMobile) {
      for (const width of [280, 320]) {
        await page.setViewportSize({ width, height: 800 })
        const header = page.locator('header')
        await expect(header.locator('a[href="/wallet"]:visible')).toHaveCount(0)
        const overlap = await header.locator('a:visible, button:visible, summary:visible').evaluateAll(controls => {
          const boxes = controls.map(control => control.getBoundingClientRect()).sort((a, b) => a.left - b.left)
          return boxes.some((box, i) => box.left < 0 || box.right > window.innerWidth || (i > 0 && box.left < boxes[i - 1].right - 0.5))
        })
        expect(overlap, `header controls at ${width}px`).toBe(false)
      }
      await toggle.click()
      await expect(page.getByRole('dialog').locator('a[href="/wallet"]')).toBeVisible()
    }
    const nav = page.getByRole('navigation', { name: 'Main navigation', exact: true })
    const explore = nav.getByRole('button', { name: 'Explore Ergo' })
    const developers = nav.getByRole('button', { name: 'Developers' })
    await expect(nav.getByRole('link', { name: 'Get started' })).toHaveAttribute('href', '/start')
    await expect(nav.getByRole('link', { name: 'Docs', exact: true })).toHaveAttribute('href', '/docs')
    await expect(nav.getByRole('button')).toHaveCount(2)

    await explore.click()
    await expect(nav.getByRole('link', { name: 'Blog', exact: true })).toHaveAttribute('href', '/blog')
    await developers.click()
    await expect(nav.getByRole('link', { name: 'Blog', exact: true })).toBeHidden()
    await expect(nav.getByRole('link', { name: 'Testnet proofs' })).toHaveAttribute('href', '/agent-economy/proofs')
    await expect(nav.getByRole('link', { name: 'ErgoScript playground' })).toHaveAttribute('href', '/build/playground')

    if (isMobile) {
      await page.getByRole('dialog').getByRole('button', { name: 'Close menu' }).click()
      await expect(page.getByRole('dialog')).toBeHidden()
      await toggle.focus()
      await page.keyboard.press('Enter')
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(toggle).toBeFocused()
    } else {
      await expect(developers).toHaveAttribute('aria-keyshortcuts', /ArrowDown/)
      await developers.focus()
      await page.keyboard.press('ArrowDown')
      await expect(nav.getByRole('link', { name: 'Developer guides' })).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(developers).toBeFocused()
      await expect(nav.getByRole('link', { name: 'Developer guides' })).toBeHidden()
    }
  })

  test.describe('Navigation without JavaScript', () => {
    test.use({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } })

    test('offers all twelve languages and follows the current page in a short viewport', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 360 })
      await page.goto('/fr/start', { waitUntil: 'domcontentloaded' })
      const trigger = page.getByRole('button', { name: 'Changer de langue (Français)' })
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
      await expect(dialog.locator('a[href="/ru/wallet"]')).toBeVisible()
      await dialog.getByRole('button', { name: 'Закрыть меню' }).click()
      await expect(dialog).toBeHidden()
      await menu.click()
      await dialog.getByRole('button', { name: 'Разработчикам' }).click()
      await dialog.locator('a[href="/ru/developers"]').click()
      await expect(page).toHaveURL(/\/ru\/developers$/)
    })

    test('opens each section and follows a localized link', async ({ page }) => {
      await page.goto('/ru', { waitUntil: 'domcontentloaded' })
      const nav = page.getByRole('navigation', { name: 'Основная навигация' })
      await nav.getByRole('button', { name: 'Об Ergo' }).click()
      await expect(nav.locator('a[href="/ru/blog"]')).toBeVisible()
      await nav.getByRole('button', { name: 'Разработчикам' }).click()
      await expect(nav.locator('a[href="/ru/blog"]')).toBeHidden()
      await nav.locator('a[href="/ru/developers"]').click()
      await expect(page).toHaveURL(/\/ru\/developers$/)
    })
  })

  test('Russian introduction and footer links keep a single locale prefix', async ({ page }) => {
    await page.goto('/ru/start/introduction')

    const footer = page.getByRole('contentinfo')
    await expect(footer.locator('a[href="/ru/agent-economy/first-receipt"]')).toHaveCount(1)
    await expect(footer.getByRole('link', { name: 'Присоединиться к сообществу', exact: true })).toHaveAttribute('href', '/ru/start/community')
    const main = page.getByRole('main')
    for (const slug of ['eutxo-model', 'secure-pow', 'storage-rent', 'privacy-features']) {
      await expect(main.locator(`a[href="/ru/technology/${slug}"]`).first()).toBeAttached()
    }
    await expect(page.locator('a[href^="/ru/ru/"]')).toHaveCount(0)
  })

  test('blog exposes the Agent Economy Manifesto as the featured article', async ({ page }) => {
    await page.goto('/blog', { waitUntil: 'domcontentloaded' })

    await expect(page.getByRole('heading', { name: /Ergo Blog/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /The Agent Economy Manifesto/i }).first()).toHaveAttribute(
      'href',
      '/blog/agent-economy-manifesto',
    )
  })

  test('agent economy page links to the Accord Protocol repository', async ({ page }) => {
    await page.goto('/agent-economy')

    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('a[href="https://github.com/accord-protocol/accord-protocol"]').first()).toBeVisible()
  })

  test('quickstart uses the new Accord Protocol clone target', async ({ page }) => {
    await page.goto('/build/quickstart')

    await expect(page.locator('body')).toContainText('github.com/accord-protocol/accord-protocol')
  })

  test('developer page references Accord Protocol, not the legacy repo name', async ({ page }) => {
    await page.goto('/developers')

    await expect(page.locator('body')).toContainText('accord-protocol')
    await expect(page.locator('a[href="https://github.com/accord-protocol/accord-protocol"]').first()).toBeVisible()
    await expect(page.locator('a[href*="bez111/ergo-agent-economy"]')).toHaveCount(0)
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
