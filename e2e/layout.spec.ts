import { expect, test } from '@playwright/test'
import { pairOnThisDevice } from './support/pairDemo.ts'

// Every screen that needs no contact
const PATHS = [
  '/',
  '/#/app',
  '/#/app/rules',
  '/#/app/pair',
  '/#/app/pair/start',
  '/#/app/pair/join',
  '/#/app/pair/demo',
  '/#/nope',
]

// Ukrainian words are longer: both languages on the narrowest screen
for (const locale of ['en-US', 'uk-UA']) {
  test.describe(`320px phone, ${locale}`, () => {
    // The narrowest phones still in use: iPhone SE (1st gen), small Androids
    test.use({ viewport: { width: 320, height: 640 }, locale })

    test('no screen scrolls sideways', async ({ page }) => {
      for (const path of PATHS) {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        )
        expect(overflow, path).toBeLessThanOrEqual(0)
      }
    })
  })
}

test('the code stays inside its box, narrow and wide', async ({ page }) => {
  await pairOnThisDevice(page)
  await page.goto('/#/app')
  await page.getByRole('link', { name: 'My code for Demo phone B' }).click()
  const box = page.getByRole('group', { name: 'Your code for Demo phone B' })
  const code = page.getByTestId('code')
  await expect(code).toHaveText(/\d{3} \d{3}/)

  // A box that shrank to its padding doesn't scroll the page: compare the two boxes
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    const outer = await box.boundingBox()
    const inner = await code.boundingBox()
    if (!outer || !inner) throw new Error(`The code is not on screen at ${String(width)}px`)
    expect(inner.x, `${String(width)}px`).toBeGreaterThanOrEqual(outer.x)
    expect(inner.x + inner.width, `${String(width)}px`).toBeLessThanOrEqual(outer.x + outer.width)
  }
})
