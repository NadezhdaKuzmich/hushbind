import { expect, test } from '@playwright/test'

test.describe('clock check', () => {
  test('warns when this phone’s clock is 5 minutes behind', async ({ page }) => {
    // The page's clock runs 5 minutes late; the preview server answers with the real time
    await page.clock.install({ time: Date.now() - 5 * 60_000 })
    await page.goto('/#/app')
    await expect(page.getByRole('status').filter({ hasText: 'off by 5 minutes' })).toBeVisible()
  })

  test('stays quiet when the clock is right', async ({ page }) => {
    const answered = page.waitForResponse((response) => response.request().method() === 'HEAD')
    await page.goto('/#/app')
    await answered
    // One frame for React to commit whatever the answer changed
    await page.evaluate(() => new Promise(requestAnimationFrame))
    await expect(page.getByText(/clock is off/)).toHaveCount(0)
  })
})
