import { expect, test, type Page } from '@playwright/test'

const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor)

test.describe('theme', () => {
  test.use({ colorScheme: 'dark' })

  test('the header button switches the theme and it stays after a reload', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Phones switch it in the menu: see the next test')
    await page.goto('/')
    const dark = await background(page)
    await page.getByRole('button', { name: 'Switch to light theme' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect.poll(() => background(page)).not.toBe(dark)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible()
  })

  test('phones switch it in the menu', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Wide screens have the button in the header')
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu' }).click()
    const darkSwitch = page.getByRole('switch', { name: 'Dark theme' })
    await expect(darkSwitch).toBeChecked()
    await darkSwitch.click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(darkSwitch).not.toBeChecked()
  })

  test('a saved theme is on the page before the app runs: no flash', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('hushbind:theme', 'light')
    })
    // Without the app's own code only theme-init.js can have set it
    await page.route('**/assets/*.js', (route) => route.abort())
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  })
})

test.describe('phone menu', () => {
  test('lists the sections, takes you there and closes', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Wide screens show the sections in the header')
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu' }).click()
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Privacy' })
      .click()
    await expect(page).toHaveURL(/#privacy$/)
    await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    await expect(page.locator('#privacy-title')).toBeInViewport()
  })
})
