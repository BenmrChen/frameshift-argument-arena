import { expect, test } from '@playwright/test'

test('completes framing, three battle turns, X-ray, and retry', async ({ page }) => {
  const browserErrors: string[] = []
  page.on('console', (message) => { if (message.type() === 'error') browserErrors.push(message.text()) })
  page.on('pageerror', (error) => browserErrors.push(error.message))
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Rewrite the debate. Outsmart the AI.' })).toBeVisible()
  await page.getByRole('button', { name: 'Change language' }).click()
  await expect(page.getByRole('heading', { name: '改寫辯題，破解 AI。' })).toBeVisible()
  await page.getByRole('button', { name: 'Change language' }).click()
  await page.getByRole('button', { name: /Enter the arena/ }).click()

  await expect(page.getByRole('heading', { name: 'Framing workshop' })).toBeVisible()
  await page.getByRole('button', { name: 'Fully generated answers' }).click()
  await page.getByRole('button', { name: 'Formal assessments' }).click()
  await page.getByRole('button', { name: 'Fairness' }).click()
  await page.getByRole('button', { name: /Analyze battlefield/ }).click()

  await expect(page.getByRole('heading', { name: 'Battle preview' })).toBeVisible()
  await expect(page.getByText('Precision Protocol')).toBeVisible()
  await page.getByRole('button', { name: /Challenge The Examiner/ }).click()

  await expect(page.getByRole('heading', { name: 'Argument arena' })).toBeVisible()
  await page.getByRole('button', { name: /Protect the Learning/ }).click()
  await page.getByRole('button', { name: 'Commit argument' }).click()

  await page.getByRole('button', { name: /Support Is Uneven/ }).click()
  await page.getByRole('button', { name: /Guidance Changes Outcomes/ }).click()
  await page.getByRole('button', { name: 'Commit argument' }).click()

  await page.getByRole('button', { name: /Assessment Needs Integrity/ }).click()
  await page.getByRole('button', { name: /Connect Work to Ability/ }).click()
  await page.getByRole('button', { name: 'Commit argument' }).click()
  await page.screenshot({ path: 'artifacts/battle-complete.png', fullPage: true })

  await page.getByRole('button', { name: /Open Argument X-ray/ }).click()
  await expect(page.getByRole('heading', { name: 'Argument X-ray' })).toBeVisible()
  await expect(page.getByText(/Argument defended|Argument breached|Unresolved/)).toBeVisible()
  await page.getByRole('button', { name: 'Retry key turn' }).click()

  await expect(page.getByRole('heading', { name: 'Retry comparison' })).toBeVisible()
  await page.getByRole('button', { name: /Draw the Boundary/ }).click()
  await page.getByRole('button', { name: /Protect the Learning/ }).click()
  await page.getByRole('button', { name: 'Test revision' }).click()
  await expect(page.getByText('What changed')).toBeVisible()
  await expect(page.getByText(/strengthened the structure/)).toBeVisible()
  await page.screenshot({ path: 'artifacts/retry-comparison.png', fullPage: true })
  expect(browserErrors).toEqual([])
})

test('renders the framing flow on a landscape phone without horizontal overflow', async ({ page }) => {
  const browserErrors: string[] = []
  page.on('console', (message) => { if (message.type() === 'error') browserErrors.push(message.text()) })
  page.on('pageerror', (error) => browserErrors.push(error.message))
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/')
  await page.getByRole('button', { name: /Enter the arena/ }).click()
  await expect(page.getByRole('heading', { name: 'Framing workshop' })).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(overflow).toBe(false)
  await page.screenshot({ path: 'artifacts/phone-landscape.png', fullPage: true })
  expect(browserErrors).toEqual([])
})
