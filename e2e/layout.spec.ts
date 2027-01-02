import { expect, test } from '@playwright/test'
import { pairOnThisDevice } from './support/pairDemo.ts'

/**
 * Texts whose last line is a single word, as "…two words / lone". Runs in the page.
 * Two-word texts are left out: one word per line is all they can do on a narrow screen.
 */
function findLoneWords() {
  const found: string[] = []
  for (const el of document.querySelectorAll('h1, h2, h3, p, li, label')) {
    if (el.closest('[aria-hidden="true"], .visually-hidden, [inert], button, a')) continue
    const words: { text: string; top: number }[] = []
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent ?? ''
      for (const match of text.matchAll(/\S+/g)) {
        const range = document.createRange()
        range.setStart(node, match.index)
        range.setEnd(node, match.index + match[0].length)
        const box = range.getClientRects()[0]
        if (box) words.push({ text: match[0], top: Math.round(box.top) })
      }
    }
    if (words.length < 3) continue
    const last = words.at(-1)
    const before = words.at(-2)
    // A new line starts with the last word: it is alone there
    if (last && before && Math.abs(last.top - before.top) > 5) {
      found.push(`…${before.text} / ${last.text}`)
    }
  }
  return found
}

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

    test('no text ends with a lone word on its last line', async ({ page }) => {
      for (const path of PATHS) {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        expect(await page.evaluate(findLoneWords), path).toEqual([])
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

test('the footer sits at the bottom of a short screen, so it has nowhere to jump', async ({
  page,
}) => {
  await page.goto('/#/app')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const { footerBottom, viewport } = await page.evaluate(() => ({
    footerBottom: document.querySelector('footer')?.getBoundingClientRect().bottom ?? 0,
    viewport: window.innerHeight,
  }))
  expect(footerBottom).toBeGreaterThanOrEqual(viewport - 1)
})

for (const locale of ['en-US', 'uk-UA']) {
  test.describe(`header, ${locale}`, () => {
    test.use({ locale })

    test('keeps one row at every width: full from 1200px, with the menu below', async ({
      page,
    }) => {
      for (const path of ['/', '/#/app']) {
        await page.goto(path)
        // By place, not by name: the names are translated
        const sections = page.locator('header nav').first()
        const menuButton = page.locator('header button[aria-expanded]:not([aria-haspopup])')
        for (const width of [320, 360, 390, 768, 1024, 1199, 1200, 1280, 1440]) {
          await page.setViewportSize({ width, height: 800 })
          const wide = width >= 1200
          await expect(sections, `${path} ${String(width)}px`).toBeVisible({ visible: wide })
          await expect(menuButton, `${path} ${String(width)}px`).toBeVisible({ visible: !wide })
          const problem = await page.evaluate(() => {
            const row = document.querySelector('header > div')
            if (!row) return 'no header row'
            if (row.scrollWidth > row.clientWidth) return 'overflows'
            const boxes = [...row.children]
              .map((element) => element.getBoundingClientRect())
              .filter((box) => box.width > 0)
              .sort((a, b) => a.left - b.left)
            if (boxes.some((box, i) => i > 0 && box.left < (boxes[i - 1]?.right ?? 0))) {
              return 'items overlap'
            }
            const tall = [...row.querySelectorAll('a, button')].some(
              (element) => element.getBoundingClientRect().height > 49,
            )
            return tall ? 'an item breaks onto two lines' : null
          })
          expect(problem, `${path} at ${String(width)}px`).toBeNull()
        }
      }
    })
  })
}
