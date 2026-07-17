import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/coach', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        ok: false,
        error: {
          code: 'NOT_CONFIGURED',
          retryable: false,
          fallbackRecommended: true,
          userMessage: {
            en: 'Nova is not configured in this browser test. The deterministic coach will take over.',
            'zh-TW': '瀏覽器測試未設定 Nova，將改由確定性教練接手。',
          },
        },
      }),
    })
  })
})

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

async function calibrateMission(page: import('@playwright/test').Page, locale: 'en' | 'zh-TW' = 'en') {
  const choices = locale === 'en'
    ? [/Submit a fully AI-generated answer/, /Formal assessments only/, /Show real learning/, /Build a clear guardrail/]
    : [/提交整份 AI 生成答案/, /只限正式評量/, /看見真實學習/, /建立一條清楚護欄/]
  const next = locale === 'en' ? /Next challenge/ : /前往下一關/
  const generate = locale === 'en' ? /Generate blueprint/ : /生成論證藍圖/

  for (const [index, choice] of choices.entries()) {
    await page.getByRole('button', { name: choice }).click()
    if (index < choices.length - 1) await page.getByRole('button', { name: next }).click()
  }
  await page.getByRole('button', { name: generate }).click()
}

async function startDefaultMission(page: import('@playwright/test').Page, capturePreview = false) {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Build the argument/ })).toBeVisible()
  await expectWebglArena(page)
  if (capturePreview) await page.screenshot({ path: 'artifacts/architect-arena-home.png', fullPage: true })
  await page.getByRole('button', { name: /Start mission/ }).click()
  await expect(page.getByRole('heading', { name: 'Calibrate the mission' })).toBeVisible()
  await calibrateMission(page)
  await expect(page.getByRole('heading', { name: 'Assessment Integrity', exact: true })).toBeVisible()
  await expectWebglArena(page)
  if (capturePreview) await page.screenshot({ path: 'artifacts/architect-arena-preview.png', fullPage: true })
  await page.getByRole('button', { name: /Enter build table|Begin clash|Begin building/ }).click()
  await expect(page.getByRole('heading', { name: /Build table|Argument Clash|Idea Playground/ })).toBeVisible()
  await expectWebglArena(page)
}

async function place(page: import('@playwright/test').Page, card: RegExp, slot: RegExp) {
  await page.getByRole('button', { name: card }).click()
  await page.getByRole('button', { name: slot }).click()
}

async function deployAndContinue(page: import('@playwright/test').Page, final = false, capturePath?: string, locale: 'en' | 'zh-TW' = 'en') {
  await page.getByRole('button', { name: locale === 'en' ? /Deploy turn|Play this turn/ : /打出本回合/ }).click()
  await expect(page.getByRole('heading', { name: locale === 'en' ? /Challenge resolved|Crack detected/ : /已解除質疑|發現裂痕/ })).toBeVisible()
  if (capturePath) {
    await page.waitForTimeout(400)
    await page.screenshot({ path: capturePath, fullPage: true })
  }
  await page.getByRole('button', { name: locale === 'en'
    ? (final ? /Inspect blueprint/ : /Continue to next round/)
    : (final ? /檢視完整藍圖/ : /進入下一回合/) }).click()
}

test('builds a complete coherent blueprint with zero browser errors', async ({ page }) => {
  const errors = collectErrors(page)
  await page.setViewportSize({ width: 1440, height: 960 })
  await startDefaultMission(page, true)
  await page.screenshot({ path: 'artifacts/architect-arena-build.png', fullPage: true })

  await page.getByRole('button', { name: /Protect Assessment Integrity, 2 Focus/ }).click()
  await page.getByRole('button', { name: /Evidence.*Required module/ }).click()
  await expect(page.locator('.deployment-status')).toContainText('This card cannot build that module')
  await page.getByRole('button', { name: /Claim.*Required module/ }).click()
  await place(page, /Work Must Reflect Ability, 1 Focus/, /Reason.*Required module/)
  await deployAndContinue(page, false, 'artifacts/architect-arena-clash.png')

  await place(page, /Assessment Validity Principle, 2 Focus/, /Evidence.*Required module/)
  await place(page, /Connect Work to Ability, 1 Focus/, /Warrant.*Required module/)
  await deployAndContinue(page)

  await place(page, /Preserve Legitimate Support, 1 Focus/, /Boundary.*3-star resilience/)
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

  await place(page, /Preserve Legitimate Support, 1 Focus/, /Boundary.*3-star resilience/)
  await deployAndContinue(page, true)

  await expect(page.getByRole('heading', { name: 'Needs repair', exact: true })).toBeVisible()
  await page.getByRole('button', { name: /Open repair bay/ }).click()
  await expect(page.getByRole('heading', { name: 'Repair bay' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Stability check' })).toBeVisible()
  await page.getByRole('button', { name: /Assessment Validity Principle, 2 Focus/ }).click()
  await page.getByRole('button', { name: /Install repair/ }).click()
  await expect(page.getByText('REPAIR COMPLETE', { exact: true })).toBeVisible()
  await expect(page.locator('.repair-mastery-race')).toContainText('94')
  await expect(page.locator('.repair-mastery-race')).toContainText('3 valid links · 0 cracks')
  await expect(page.locator('.repair-crack-delta')).toContainText('Prove the connection')
  await page.screenshot({ path: 'artifacts/architect-repair.png', fullPage: true })
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.getByRole('heading', { name: 'Stability check' })).toBeVisible()
  const repairOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(repairOverflow).toBe(false)
  await page.screenshot({ path: 'artifacts/architect-repair-phone.png', fullPage: true })
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.getByRole('button', { name: /Return to (?:Argument )?X-ray/ }).click()
  await expect(page.getByRole('heading', { name: 'Blueprint complete' })).toBeVisible()
  await expect(page.getByText('94', { exact: true })).toBeVisible()
  await expect(page.locator('.result-metrics')).toContainText('0cracks')
  expect(errors).toEqual([])
})

test('framing changes the route and required boundary module', async ({ page }) => {
  const errors = collectErrors(page)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  await page.getByRole('button', { name: /Start mission/ }).click()
  await page.getByRole('button', { name: /Treat any AI use as in scope/ }).click()
  await page.getByRole('button', { name: /Next challenge/ }).click()
  await page.getByRole('button', { name: /All learning activities/ }).click()
  await page.getByRole('button', { name: /Next challenge/ }).click()
  await page.getByRole('button', { name: /Keep conditions fair/ }).click()
  await page.getByRole('button', { name: /Next challenge/ }).click()
  await page.getByRole('button', { name: /Reject a blanket ban/ }).click()
  await page.getByRole('button', { name: /Generate blueprint/ }).click()
  await expect(page.getByText('Fair-use Guardrails', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /Boundary.*Required module/ })).toBeVisible()
  await page.getByRole('button', { name: /Enter build table|Begin clash|Begin building/ }).click()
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
  await expect(page.getByRole('heading', { name: '校準這場任務' })).toBeVisible()
  await expect(page.getByText('學生使用 AI，究竟在什麼情況下才算違規？')).toBeVisible()
  await expect(page.getByText('Students who use AI are cheating.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /前往下一關/ })).toBeDisabled()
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
  await page.reload()
  await expect(page.getByRole('heading', { name: /建造論證/ })).toBeVisible()
  await page.getByRole('button', { name: /開始任務/ }).click()
  await expect(page.getByRole('heading', { name: '校準這場任務' })).toBeVisible()
  await expect(page.getByText('Students who use AI are cheating.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /前往下一關/ })).toBeDisabled()
  await page.screenshot({ path: 'artifacts/architect-calibration-zh.png', fullPage: true })
  await calibrateMission(page, 'zh-TW')
  await expect(page.getByRole('heading', { name: '評量誠信藍圖', exact: true })).toBeVisible()
  await expectWebglArena(page)
  const previewOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(previewOverflow).toBe(false)
  await page.screenshot({ path: 'artifacts/architect-arena-preview-zh.png', fullPage: true })
  await page.getByRole('button', { name: /開始建造/ }).click()
  await expect(page.getByRole('heading', { name: '想法遊樂場' })).toBeVisible()
  await expectWebglArena(page)
  await page.screenshot({ path: 'artifacts/architect-arena-build-zh.png', fullPage: true })

  await place(page, /^守住評量效度, 2 專注力$/, /主張.*必要模組/)
  await place(page, /^作品必須反映能力, 1 專注力$/, /理由.*必要模組/)
  await deployAndContinue(page, false, undefined, 'zh-TW')
  await place(page, /^評量效度原則, 2 專注力$/, /證據.*必要模組/)
  await place(page, /^把作品連回能力, 1 專注力$/, /推論.*必要模組/)
  await deployAndContinue(page, false, undefined, 'zh-TW')
  await place(page, /^保留正當輔助, 1 專注力$/, /邊界.*三星抗壓加分/)
  await deployAndContinue(page, true, undefined, 'zh-TW')
  await expect(page.getByRole('heading', { name: '論證透視圖' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '藍圖完成' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW')
  await expect(page.getByText(/ARGUMENT ARCHITECT|X-ray| tag\b|MISSION|CORE|BONUS|COACH|BATTLE REPORT|REPAIR COMPLETE/)).toHaveCount(0)
  await page.screenshot({ path: 'artifacts/architect-complete-zh.png', fullPage: true })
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
