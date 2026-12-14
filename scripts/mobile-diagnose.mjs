import { chromium, devices } from 'playwright'

const BASE = process.env.BASE_URL || 'http://localhost:5173'

const browser = await chromium.launch()
const context = await browser.newContext({ ...devices['iPhone 13'], isMobile: true, hasTouch: true })
const page = await context.newPage()

page.on('pageerror', (e) => console.log('PAGEERROR:', String(e).slice(0, 300)))
page.on('console', (m) => {
  if (m.type() === 'error' && !m.text().includes('favicon')) console.log('CONSOLE:', m.text().slice(0, 300))
})

await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' })
await page.getByRole('button', { name: 'Sign in' }).click()
await page.waitForURL('**/dashboard')
await page.waitForTimeout(800)

await page.getByRole('button', { name: 'Toggle navigation' }).click()
await page.waitForTimeout(900)

const info = await page.evaluate(() => {
  const asides = [...document.querySelectorAll('aside')]
  return {
    count: asides.length,
    asides: asides.map((a) => {
      const r = a.getBoundingClientRect()
      const cs = getComputedStyle(a)
      return {
        cls: a.className,
        display: cs.display,
        visibility: cs.visibility,
        opacity: cs.opacity,
        width: Math.round(r.width),
        height: Math.round(r.height),
        x: Math.round(r.x),
        links: a.querySelectorAll('a').length,
        children: a.children.length,
      }
    }),
    drawerExists: !!document.querySelector('.fixed.inset-0.z-\\[60\\]'),
    bodyText: document.body.innerText.slice(0, 300),
  }
})

console.log(JSON.stringify(info, null, 2))
await browser.close()
