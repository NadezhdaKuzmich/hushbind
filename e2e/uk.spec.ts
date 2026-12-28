import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.describe('Ukrainian from the device language', () => {
  test.use({ locale: 'uk-UA' })

  test('landing and app speak Ukrainian, with <html lang="uk">', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'uk')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Голос можна клонувати')

    await page.goto('/#/app')
    await expect(page.getByRole('heading', { level: 1, name: 'Мої контакти' })).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'Три правила перед першим дзвінком' }),
    ).toBeVisible()

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
  })
})
