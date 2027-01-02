import { expect, test } from '@playwright/test'

test.describe('language', () => {
  test.use({ locale: 'en-US' })

  test('the header menu switches the language and it stays after a reload', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Phones pick it in the menu: see the next test')
    await page.goto('/')
    await page.getByRole('button', { name: 'Language: English' }).click()
    await page.getByRole('menuitemradio', { name: 'Українська' }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'uk')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Голос')
    await expect(page.getByRole('button', { name: 'Мова: Українська' })).toBeFocused()
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Голос')
  })

  test('phones pick it in the menu', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Wide screens have the menu in the header')
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('group', { name: 'Language' }).getByText('Українська').click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'uk')
    await expect(page.getByRole('group', { name: 'Мова' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Голос')
  })
})
