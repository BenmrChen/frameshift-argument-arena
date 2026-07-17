import { expect, test } from '@playwright/test'

const collectErrors = (page: import('@playwright/test').Page) => {
  const errors: string[] = []
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

async function expectWebglArena(page: import('@playwright/test').Page) {
  const canvas = page.locator('.arena-3d canvas').first()
  await expect(canvas).toBeVisible()
  const ready = await canvas.evaluate((element) => {
    const surface = element as HTMLCanvasElement
    const context = surface.getContext('webgl2') ?? surface.getContext('webgl')
    return Boolean(context && surface.width > 300 && surface.height > 200)
  })
  expect(ready).toBe(true)
}

async function startDefaultMission(page: import('@playwright/test').Page, capturePreview = false) {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Build the argument/ })).toBeVisible()
  await expectWebglArena(page)
  if (capturePreview) await page.screenshot({ path: 'artifacts/architect-arena-home.png', fullPage: true })
  await page.getByRole('button', { name: /Start mission/ }).click()
  await expect(page.getByRole('heading', { name: 'Frame the mission' })).toBeVisible()
  await page.getByRole('button', { name: /Generate blueprint/ }).click()
  await expect(page.getByRole('heading', { name: 'Assessment Integrity', exact: true })).toBeVisible()
  await expectWebglArena(page)
  if (capturePreview) await page.screenshot({ path: 'artifacts/architect-arena-preview.png', fullPage: true })
  await page.getByRole('button', { name: /Enter build table|Begin clash/ }).click()
  await expect(page.getByRole('heading', { name: /Build table|Argument Clash|Idea Playground/ })).toBeVisible()
  await expectWebglArena(page)
}

async function place(page: import('@playwright/test').Page, card: RegExp, slot: RegExp) {
  await page.getByRole('button', { name: card }).click()
  await page.getByRole('button', { name: slot }).click()
}

async function deployAndContinue(page: import('@playwright/test').Page, final = false, capturePath?: string) {
  await page.getByRole('button', { name: /Deploy turn|Play this turn/ }).click()
  await expect(page.getByRole('heading', { name: /Challenge resolved|Crack detected/ })).toBeVisible()
  if (capturePath) {
    await page.waitForTimeout(400)
    await page.screenshot({ path: capturePath, fullPage: true })
  }
  await page.getByRole('button', { name: final ? /Inspect blueprint/ : /Continue to next round/ }).click()
}

test('builds a complete coherent blueprint with zero browser errors', async ({ page }) => {
  const errors = collectErrors(page)
  await page.setViewportSize({ width: 1440, height: 960 })
  await startDefaultMission(page, true)
  await page.screenshot({ path: 'artifacts/architect-arena-build.png', fullPage: true })

  await place(page, /Protect Assessment Integrity, 2 Focus/, /Claim.*Required module/)
  await place(page, /Work Must Reflect Ability, 1 Focus/, /Reason.*Required module/)
  await deployAndContinue(page, false, 'artifacts/architect-arena-clash.png')

  await place(page, /Assessment Validity Principle, 2 Focus/, /Evidence.*Required module/)
  await place(page, /Connect Work to Ability, 1 Focus/, /Warrant.*Required module/)
  await deployAndContinue(page)

  await place(page, /Preserve Legitimate Support, 1 Focus/, /Boundary.*Optional resilience/)
  await deployAndContinue(page, true)

  await expect(page.getByRole('heading', { name: 'Argument X-ray' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Blueprint complete' })).toBeVisible()
  await expect(page.getByText('94', { exact: true })).toBeVisible()
  await page.screenshot({ path: 'artifacts/architect-complete.png', fullPage: true })
  expect(errors).toEqual([])
})

test('shows a semantic crack and repairs the weak module', async ({ page }) => {
  const errors = collectErrors(page)
  await page.setViewportSize({ width: 1440, height: 960 })
  await startDefaultMission(page)

  await place(page, /Protect Assessment Integrity, 2 Focus/, /Claim.*Required module/)
  await place(page, /Work Must Reflect Ability, 1 Focus/, /Reason.*Required module/)
  await deployAndContinue(page)

  await place(page, /Human Guidance Matters, 2 Focus/, /Evidence.*Required module/)
  await place(page, /Connect Work to Ability, 1 Focus/, /Warrant.*Required module/)
  await deployAndContinue(page)
  await page.screenshot({ path: 'artifacts/architect-build.png', fullPage: true })

  await place(page, /Preserve Legitimate Support, 1 Focus/, /Boundary.*Optional resilience/)
  await deployAndContinue(page, true)

  await expect(page.getByRole('heading', { name: 'Needs repair' })).toBeVisible()
  await page.getByRole('button', { name: /Open repair bay/ }).click()
  await expect(page.getByRole('heading', { name: 'Repair bay' })).toBeVisible()
  await page.getByRole('button', { name: /Assessment Validity Principle, 2 Focus/ }).click()
  await page.getByRole('button', { name: /Install repair/ }).click()
  await expect(page.locator('.repair-scores small').filter({ hasText: 'Blueprint recalculated' })).toBeVisible()
  await expect(page.getByText('3 valid links · 1 cracks remain')).toBeVisible()
  await page.screenshot({ path: 'artifacts/architect-repair.png', fullPage: true })
  expect(errors).toEqual([])
})

test('framing changes the route and required boundary module', async ({ page }) => {
  const errors = collectErrors(page)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  await page.getByRole('button', { name: /Start mission/ }).click()
  await page.getByRole('button', { name: 'Any AI use' }).click()
  await page.getByRole('button', { name: 'All learning' }).click()
  await page.getByRole('button', { name: 'Oppose a blanket limit' }).click()
  await page.getByRole('button', { name: /Generate blueprint/ }).click()
  await expect(page.getByText('Fair-use Guardrails', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /Boundary.*Required module/ })).toBeVisible()
  await page.getByRole('button', { name: /Enter build table|Begin clash/ }).click()
  await expect(page.getByText('Avoid the blanket ban')).toBeVisible()
  expect(errors).toEqual([])
})

test('supports Traditional Chinese and landscape phone without horizontal overflow', async ({ page }) => {
  const errors = collectErrors(page)
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Change language' }).click()
  await expect(page.getByRole('heading', { name: /建造論證/ })).toBeVisible()
  await page.getByRole('button', { name: /開始任務/ }).click()
  await expect(page.getByRole('heading', { name: '定義任務' })).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(overflow).toBe(false)
  await page.screenshot({ path: 'artifacts/architect-phone.png', fullPage: true })
  expect(errors).toEqual([])
})

test('renders the Traditional Chinese mission arena at the reported desktop size', async ({ page }) => {
  const errors = collectErrors(page)
  await page.setViewportSize({ width: 1080, height: 1080 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Change language' }).click()
  await page.getByRole('button', { name: /開始任務/ }).click()
  await page.getByRole('button', { name: /生成論證藍圖/ }).click()
  await expect(page.getByRole('heading', { name: '評量誠信藍圖', exact: true })).toBeVisible()
  await expectWebglArena(page)
  const previewOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(previewOverflow).toBe(false)
  await page.screenshot({ path: 'artifacts/architect-arena-preview-zh.png', fullPage: true })
  await page.getByRole('button', { name: /開始對決/ }).click()
  await expect(page.getByRole('heading', { name: '想法遊樂場' })).toBeVisible()
  await expectWebglArena(page)
  await page.screenshot({ path: 'artifacts/architect-arena-build-zh.png', fullPage: true })
  expect(errors).toEqual([])
})

test('supports keyboard deployment, Escape-to-close details, and portrait guidance', async ({ page }) => {
  const errors = collectErrors(page)
  await page.setViewportSize({ width: 1024, height: 768 })
  await startDefaultMission(page)

  const claim = page.getByRole('button', { name: /Protect Assessment Integrity, 2 Focus/ })
  await claim.focus()
  await page.keyboard.press('Enter')
  const claimSlot = page.getByRole('button', { name: /Claim.*Required module/ })
  await claimSlot.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: /Protect Assessment Integrity.*Remove from queue/ })).toBeVisible()

  await page.getByRole('button', { name: /Details for Work Must Reflect Ability/ }).click()
  await expect(page.getByRole('dialog', { name: 'Work Must Reflect Ability' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Close' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()

  const unnamedButtons = await page.locator('button').evaluateAll((buttons) => buttons.filter((button) => !button.textContent?.trim() && !button.getAttribute('aria-label')).length)
  expect(unnamedButtons).toBe(0)
  await page.setViewportSize({ width: 844, height: 390 })
  const landscapeOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(landscapeOverflow).toBe(false)
  await page.screenshot({ path: 'artifacts/architect-phone-build.png', fullPage: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.getByText('Rotate your phone to landscape to open the build table.')).toBeVisible()
  expect(errors).toEqual([])
})
