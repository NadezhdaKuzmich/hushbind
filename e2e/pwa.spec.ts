import { expect, test } from '@playwright/test'

interface Manifest {
  name: string
  display: string
  start_url: string
  icons: { src: string; purpose?: string }[]
}

test.describe('installable app', () => {
  test('has a valid manifest whose icons exist', async ({ page, request }) => {
    await page.goto('/')
    const href = await page.locator('link[rel="manifest"]').getAttribute('href')
    const manifestUrl = new URL(href ?? '', page.url())
    const response = await request.get(manifestUrl.href)
    expect(response.ok()).toBe(true)

    const manifest = (await response.json()) as Manifest
    expect(manifest).toMatchObject({
      name: 'Hushbind',
      display: 'standalone',
      start_url: './#/app',
    })
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true)
    for (const icon of manifest.icons) {
      const image = await request.get(new URL(icon.src, manifestUrl).href)
      expect(image.ok(), icon.src).toBe(true)
    }
  })

  test('opens without a network after one visit, even screens never opened', async ({
    page,
    context,
  }) => {
    await page.goto('/#/app')
    await expect(page.getByRole('heading', { level: 1, name: 'My contacts' })).toBeVisible()
    // `ready` resolves once the worker is active, i.e. after it precached every screen
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })

    await context.setOffline(true)
    await page.reload()
    await expect(page.getByRole('heading', { level: 1, name: 'My contacts' })).toBeVisible()

    // The pairing screen (and the QR code library) was never opened online
    await page.getByRole('link', { name: 'Pair with someone' }).click()
    await page.getByRole('link', { name: 'Start pairing' }).click()
    await expect(page.getByRole('img', { name: 'QR code: Your invite' })).toBeVisible()
  })
})
