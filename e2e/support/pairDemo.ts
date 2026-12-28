import { expect, type Page } from '@playwright/test'

/**
 * Pairs on this device (the demo) and saves "Demo phone A" and "Demo phone B".
 * On A, B's code is "My code for Demo phone B"; B checks it as "Check caller Demo phone A".
 */
export async function pairOnThisDevice(page: Page) {
  await page.goto('/#/app/pair/demo')
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: 'Send to phone B' }).click()
  await page.getByRole('button', { name: 'Send to phone A' }).click()
  await page.getByRole('button', { name: 'Send to phone B' }).click()
  await page.getByRole('button', { name: 'They match' }).click()
  await page.getByRole('button', { name: 'Save both contacts' }).click()
  await expect(page.getByRole('heading', { name: 'Saved two demo contacts' })).toBeVisible()
}
