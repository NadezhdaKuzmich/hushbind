import { expect, test, type Page } from '@playwright/test'

/**
 * Collects every CSP violation (Trusted Types included) the page reports. A strict CSP is only
 * useful if the app never trips it: any violation here is either a bug or a blocked feature.
 */
async function watchViolations(page: Page) {
  await page.addInitScript(() => {
    const seen: string[] = []
    ;(window as unknown as { cspViolations: string[] }).cspViolations = seen
    document.addEventListener('securitypolicyviolation', (event) => {
      seen.push(`${event.violatedDirective} ${event.blockedURI} ${event.sample}`.trim())
    })
  })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  return async () => {
    const violations = await page.evaluate(
      () => (window as unknown as { cspViolations: string[] }).cspViolations,
    )
    return [...violations, ...errors]
  }
}

test('no CSP or Trusted Types violations across the app', async ({ page }) => {
  const problems = await watchViolations(page)

  await page.goto('/')
  await expect(page.getByTestId('code').first()).toHaveText(/\d{3} \d{3}/)
  // Service worker registration is a Trusted Types sink (script URL)
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })

  await page.goto('/#/app/pair/demo')
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: 'Send to phone B' }).click()
  await page.getByRole('button', { name: 'Send to phone A' }).click()
  await page.getByRole('button', { name: 'Send to phone B' }).click()
  await page.getByRole('button', { name: 'They match' }).click()
  await page.getByRole('button', { name: 'Save both contacts' }).click()

  await page.goto('/#/app')
  await page.getByRole('link', { name: 'My code for Demo phone B' }).click()
  await expect(page.getByTestId('code')).toHaveText(/\d{3} \d{3}/)
  await page.goto('/#/app')
  await page.getByRole('link', { name: 'Check caller Demo phone A' }).click()
  await page.getByRole('textbox', { name: 'Code you hear' }).fill('000000')
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(page.getByRole('alert')).toBeVisible()

  await page.goto('/#/app/rules')
  await expect(page.getByRole('heading', { level: 1, name: 'The three rules' })).toBeVisible()
  await page.goto('/#/app/pair/start')
  await expect(page.getByRole('img', { name: 'QR code: Your invite' })).toBeVisible()
  await page.goto('/#/app/pair/join')
  await page.getByRole('button', { name: 'Scan QR code' }).click()
  await expect(page.getByRole('button', { name: /Cancel scanning|Close/ })).toBeVisible()

  expect(await problems()).toEqual([])
})

test('Trusted Types really are on: a raw HTML string is refused', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  // What an XSS payload would try. With Trusted Types enforced, the browser throws
  const outcome = await page.evaluate(() => {
    const target = document.createElement('div')
    try {
      // eslint-disable-next-line no-restricted-syntax -- on purpose: the attack we prove is blocked
      target.innerHTML = '<img src=x onerror="window.pwned=true">'
      return 'accepted'
    } catch (error) {
      return error instanceof TypeError ? 'blocked' : 'other error'
    }
  })
  expect(outcome).toBe('blocked')
})
