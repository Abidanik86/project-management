/**
 * Mobile smoke test.
 *
 * Signs in, walks the app at a phone viewport, and fails on any console
 * error, page error, or horizontal overflow. Run with:
 *   node scripts/mobile-check.mjs
 */
import { chromium, devices } from 'playwright'

const BASE = process.env.BASE_URL || 'http://localhost:5173'
const SHOTS = process.env.SHOT_DIR || 'C:/Users/User/AppData/Local/Temp/pf-mobile'

const problems = []
const note = (message) => {
  problems.push(message)
  console.log(`  ✗ ${message}`)
}

const browser = await chromium.launch()
const context = await browser.newContext({
  ...devices['iPhone 13'],
  isMobile: true,
  hasTouch: true,
})
const page = await context.newPage()

page.on('console', (msg) => {
  if (msg.type() === 'error') {
    const text = msg.text()
    // Ignore noise that is not caused by the app.
    if (text.includes('favicon') || text.includes('Download the React DevTools')) return
    note(`console error: ${text.slice(0, 220)}`)
  }
})
page.on('pageerror', (error) => {
  note(`page error: ${String(error).slice(0, 220)}`)
})

async function shot(name) {
  await page.screenshot({ path: `${SHOTS}-${name}.png` })
}

async function expectVisible(locator, label) {
  try {
    await locator.waitFor({ state: 'visible', timeout: 4000 })
  } catch {
    note(`${label} was not visible`)
    return false
  }
  return true
}

/** Reports any element that actually widens the page. */
async function checkOverflow(label) {
  const result = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth
    const offenders = []

    const isClipped = (el) => {
      let node = el.parentElement
      while (node && node !== document.body) {
        const style = getComputedStyle(node)
        if (
          style.overflowX === 'auto' ||
          style.overflowX === 'scroll' ||
          style.overflowX === 'hidden' ||
          style.overflow === 'hidden'
        ) {
          return true
        }
        node = node.parentElement
      }
      return false
    }

    document.querySelectorAll('body *').forEach((el) => {
      const style = getComputedStyle(el)
      if (style.position === 'fixed' || style.display === 'none') return
      const rect = el.getBoundingClientRect()
      if (rect.width === 0) return
      if (rect.right <= vw + 1) return
      // Elements clipped by an ancestor (scroll containers, overflow-hidden
      // wrappers) do not widen the page.
      if (isClipped(el)) return
      offenders.push(
        `${el.tagName.toLowerCase()}.${String(el.className || '').split(' ').slice(0, 3).join('.')} right=${Math.round(rect.right)}`,
      )
    })

    return {
      vw,
      offenders: offenders.slice(0, 6),
      scrollWidth: document.documentElement.scrollWidth,
    }
  })
  if (result.offenders.length) {
    note(`${label}: horizontal overflow -> ${result.offenders.join(' | ')}`)
  }
  if (result.scrollWidth > result.vw + 1) {
    note(`${label}: document scrollWidth ${result.scrollWidth} > viewport ${result.vw}`)
  }
  return result
}

console.log('1. login page')
await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' })
await expectVisible(page.getByRole('heading', { name: /Welcome back/i }), 'login heading')
await checkOverflow('login')

console.log('2. sign in')
await page.getByRole('button', { name: 'Sign in' }).click()
await page.waitForURL('**/dashboard', { timeout: 10000 })
await page.waitForLoadState('networkidle')
await expectVisible(page.getByRole('heading', { name: /Welcome back/i }), 'dashboard heading')
await checkOverflow('dashboard')
await shot('dashboard')

console.log('3. mobile nav drawer')
const menuBtn = page.getByRole('button', { name: 'Toggle navigation' })
await expectVisible(menuBtn, 'hamburger button')
await menuBtn.click()
await page.waitForTimeout(700)

// The desktop rail is `hidden` on mobile, so pick the visible aside.
const drawer = page.locator('aside').filter({ visible: true }).first()
if (await expectVisible(drawer, 'drawer sidebar')) {
  const box = await drawer.boundingBox()
  if (!box || box.width < 100 || box.height < 100) {
    note(`drawer has no size: ${JSON.stringify(box)}`)
  }
  const navLinks = await drawer.getByRole('link').count()
  if (navLinks < 5) note(`drawer shows only ${navLinks} nav links`)
}
await shot('drawer')
await checkOverflow('drawer-open')

console.log('4. close drawer and open a page from it')
const drawerVisible = page.locator('aside').filter({ visible: true }).first()
const overview = drawerVisible.getByRole('link', { name: 'Overview' })
if (await expectVisible(overview, 'Overview link in drawer')) {
  await overview.click()
  await page.waitForTimeout(900)
  const stillOpen = await page.locator('aside').filter({ visible: true }).count()
  if (stillOpen > 0) {
    note('drawer stayed open after navigating')
  }
}

console.log('5. board page')
await page.goto(`${BASE}/board`, { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await checkOverflow('board')
await shot('board')

console.log('6. create a project from the drawer')
await page.getByRole('button', { name: 'Toggle navigation' }).click()
await page.waitForTimeout(600)
const drawerAgain = page.locator('aside').filter({ visible: true }).first()
const newProject = drawerAgain.getByRole('button', { name: 'New project' })
if (await expectVisible(newProject, 'New project button in drawer')) {
  await newProject.click()
  await page.waitForTimeout(700)
  await expectVisible(page.getByRole('dialog'), 'project modal')
  await page.getByLabel('Project name').fill('Mobile Test Project')
  await page.getByRole('button', { name: 'Create project' }).click()
  await page.waitForTimeout(900)
}

console.log('7. board with a project')
await page.goto(`${BASE}/board`, { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
await checkOverflow('board-with-project')
await shot('board-populated')

console.log('8. create an issue and open it')
await page.getByRole('button', { name: 'New issue' }).first().click()
await page.waitForTimeout(700)
if (await expectVisible(page.getByRole('dialog'), 'create issue modal')) {
  await page.getByLabel('Title').fill('Mobile layout check')
  await page.getByRole('button', { name: 'Create issue' }).click()
  await page.waitForTimeout(1000)
}

console.log('9. open the issue')
const card = page.getByText('Mobile layout check').first()
if (await expectVisible(card, 'issue card')) {
  await card.click()
  await page.waitForTimeout(900)
  if (await expectVisible(page.getByRole('dialog'), 'issue modal')) {
    await checkOverflow('issue-modal')
    await shot('issue-modal')
    await page.getByRole('button', { name: 'Close' }).first().click()
    await page.waitForTimeout(500)
  }
}

console.log('10. team page')
await page.goto(`${BASE}/team`, { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await checkOverflow('team')
await shot('team')

console.log('11. profile dropdown')
const profileByName = page.getByRole('button', { name: /^Administrator$/ })
const profileTarget = (await profileByName.count()) ? profileByName.first() : page.locator('header button').last()
if (await expectVisible(profileTarget, 'profile pill')) {
  await profileTarget.click()
  await page.waitForTimeout(600)
  await shot('profile-dropdown')
  await checkOverflow('profile-dropdown')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
}

console.log('12. settings page')
await page.goto(`${BASE}/settings`, { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await checkOverflow('settings')
await shot('settings')

await browser.close()

console.log('')
if (problems.length) {
  console.log(`FAILED with ${problems.length} problem(s):`)
  problems.forEach((p) => console.log(` - ${p}`))
  process.exit(1)
}
console.log('PASSED - no console errors, no page errors, no overflow.')
