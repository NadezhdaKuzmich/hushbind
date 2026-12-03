/**
 * Renders the app icons from public/favicon.svg with Playwright's Chromium.
 * Run after changing the logo: `node scripts/generate-icons.ts` (Node 24 runs TypeScript as is).
 *
 * - icon-192 / icon-512: regular icons, the SVG fills the square
 * - icon-maskable-512: Android crops icons to circles and squircles, so the logo sits inside
 *   the central 80 % "safe zone" on a full-bleed background
 * - apple-touch-icon: 180 px, iOS adds its own rounded corners
 */
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const svg = readFileSync('public/favicon.svg', 'utf8')
const BACKGROUND = '#0B0F14'

const icons = [
  { file: 'icon-192.png', size: 192, padding: 0 },
  { file: 'icon-512.png', size: 512, padding: 0 },
  { file: 'icon-maskable-512.png', size: 512, padding: 0.2 },
  { file: 'apple-touch-icon.png', size: 180, padding: 0 },
]

const browser = await chromium.launch()
const page = await browser.newPage()
for (const { file, size, padding } of icons) {
  const inner = Math.round(size * (1 - padding))
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(
    `<body style="margin:0;display:grid;place-items:center;width:${String(size)}px;height:${String(size)}px;background:${BACKGROUND}">
       <div style="width:${String(inner)}px;height:${String(inner)}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div>
     </body>`,
  )
  await page.screenshot({ path: `public/icons/${file}`, omitBackground: false })
  console.log(`public/icons/${file}`)
}
await browser.close()
