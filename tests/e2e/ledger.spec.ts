import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

function trackErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  return errors
}

test('loads without errors, draws the chart and fits the screen', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('./')
  await expect(page.getByTestId('entry').first()).toBeVisible()
  await expect(page.locator('.recharts-bar-rectangle').first()).toBeVisible()
  const width = page.viewportSize()!.width
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  await page.screenshot({ path: `test-results/screens/${test.info().project.name}.png`, fullPage: true })
  expect(errors).toEqual([])
})

test('an entry persists in IndexedDB after reload', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'New entry' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByText('Income', { exact: true }).click()
  await dialog.getByLabel('Description').fill('Logo design')
  await dialog.getByLabel('Amount (CLP)').fill('90000')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('Logo design')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Logo design')).toBeVisible()
})

test('three-month view and CSV export', async ({ page }) => {
  await page.goto('./')
  await page.getByText('Last 3 months', { exact: true }).click()
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export CSV' }).click()])
  const text = await readFile(await download.path(), 'utf8')
  expect(text.charCodeAt(0)).toBe(0xfeff)
  const lines = text.slice(1).trim().split('\r\n')
  expect(lines[0]).toBe('Date,Description,Category,Type,Amount (CLP)')
  expect(lines.length - 1).toBe(await page.getByTestId('entry').count())
})

test('Spanish interface and CLP format', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'ES', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Nuevo movimiento' })).toBeVisible()
  await expect(page.getByText(/\$\d{1,3}(\.\d{3})+/).first()).toBeVisible()
})
