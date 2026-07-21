import { expect, test, type Page } from '@playwright/test'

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

async function calibrateMission(page: Page) {
  const choices = [
    /Submit a fully AI-generated answer/,
    /Formal assessments only/,
    /Show real learning/,
    /Build a clear guardrail/,
  ]
  for (const [index, choice] of choices.entries()) {
    await page.getByRole('button', { name: choice }).click()
    if (index < choices.length - 1) await page.getByRole('button', { name: /Next challenge/ }).click()
  }
  await page.getByRole('button', { name: /Generate blueprint/ }).click()
}

async function reachBuildTable(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: /Start mission/ }).click()
  await calibrateMission(page)
  await page.getByRole('button', { name: /Enter build table|Begin clash|Begin building/ }).click()
  await expect(page.getByRole('heading', { name: /Idea Playground/ })).toBeVisible()
}

test('keeps the learning game playable when WebGL cannot start', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (contextId: string, ...args: unknown[]) {
      if (contextId === 'webgl' || contextId === 'webgl2' || contextId === 'experimental-webgl') return null
      return original.call(this, contextId as never, ...args as never)
    } as typeof HTMLCanvasElement.prototype.getContext
  })
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')

  await expect(page.getByText('The 3D world is taking a break.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Retry 3D' })).toBeVisible()
  await page.screenshot({ path: 'artifacts/architect-webgl-rescue.png', fullPage: true })
  await page.getByRole('button', { name: /Start mission/ }).click()
  await expect(page.getByRole('heading', { name: 'Calibrate the mission' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false)
})

test('teaches the turn, traps and restores modal focus, and keeps phone commands tappable', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await reachBuildTable(page)

  const guide = page.getByRole('list', { name: 'Turn controls' })
  await expect(guide.getByText('Pick a card')).toBeVisible()
  await expect(guide.locator('[aria-current="step"]')).toContainText('Pick a card')

  const detailsTrigger = page.getByRole('button', { name: /Details for Work Must Reflect Ability/ })
  await detailsTrigger.click()
  await expect(page.getByRole('button', { name: 'Close' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Close' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(detailsTrigger).toBeFocused()

  await page.getByRole('button', { name: /Protect Assessment Integrity, 2 Focus/ }).click()
  await expect(guide.locator('[aria-current="step"]')).toContainText('Place it in a glowing slot')
  await page.getByRole('button', { name: /Claim.*Required module/ }).click()
  await page.getByRole('button', { name: /Work Must Reflect Ability, 1 Focus/ }).click()
  await page.getByRole('button', { name: /Reason.*Required module/ }).click()
  await expect(guide.locator('[aria-current="step"]')).toContainText('Deploy your turn')

  await page.setViewportSize({ width: 844, height: 390 })
  const undersized = await page.locator('.top-actions button, .turn-dock .queue-slots button, .turn-dock .deploy-button, .player-deck .card-select, .monument-controls .blueprint-slot').evaluateAll((elements) => elements
    .map((element) => {
      const rect = element.getBoundingClientRect()
      return { label: element.getAttribute('aria-label') ?? element.textContent?.trim(), width: rect.width, height: rect.height }
    })
    .filter(({ width, height }) => width < 44 || height < 44))
  expect(undersized).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false)
  await page.screenshot({ path: 'artifacts/architect-phone-guide.png', fullPage: true })

  await page.getByRole('button', { name: /Play this turn/ }).click()
  const continueButton = page.getByRole('button', { name: /Continue to next round/ })
  await expect(continueButton).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(continueButton).toBeFocused()
})
