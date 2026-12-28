import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import sharp from 'sharp'
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
async function download(p: Page, name: string) {
  const [d] = await Promise.all([
    p.waitForEvent('download', { timeout: 15000 }),
    button(p, name).click(),
  ])
  return readFile(await d.path())
}
test('installs worker, creates a race plan offline and exports files', async ({
  page: p,
  context,
}) => {
  const errors: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await p.goto('/')
  const manifest = await p.request.get('/manifest.webmanifest')
  expect((await manifest.json()).name).toBe('Arpiji')
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await p.reload()
  await p.waitForFunction(() => !!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await p.reload()
  await p.getByText('Race planner', { exact: true }).click()
  await p.getByLabel('Start date').fill('2026-01-05')
  await p.getByLabel('Race date').fill('2026-03-29')
  await p.getByLabel('Race distance').selectOption('5000')
  await button(p, 'Next').click()
  await p.getByLabel('Current weekly distance').fill('15')
  await p.getByLabel('Current runs per week').fill('3')
  await button(p, 'Next').click()
  await p.getByRole('combobox', { name: 'Thursday', exact: true }).selectOption('rest')
  await button(p, 'Next').click()
  await button(p, 'Next').click()
  await p.getByLabel('Plan name').fill('Offline 5K')
  await button(p, 'Generate plan').click()
  await expect(p.getByRole('heading', { name: 'Offline 5K' })).toBeVisible()
  await p.reload()
  await expect(p.locator('.entry').first()).toBeVisible()
  await p.getByText('Export and share').click()
  await p.getByRole('combobox', { name: 'Include' }).selectOption('whole')
  const ics = await download(p, 'Download calendar (.ics)')
  expect(ics.toString()).toContain('DTSTART;VALUE=DATE:20260329')
  await p.getByRole('combobox', { name: 'Include' }).selectOption('session')
  await p.getByLabel('Start time').fill('07:30')
  expect(
    (await download(p, 'Download calendar (.ics)')).toString().split('BEGIN:VEVENT'),
  ).toHaveLength(2)
  for (const [size, width, height] of [
    ['square', 1080, 1080],
    ['landscape', 1920, 1080],
    ['story', 1080, 1920],
  ] as const) {
    await p.getByLabel('Image size').selectOption(size)
    const img = await download(p, 'Download image (.png)')
    expect(await sharp(img).metadata()).toMatchObject({ format: 'png', width, height })
    expect((await sharp(img).stats()).channels[0].stdev).toBeGreaterThan(10)
  }
  const url = await p.getByLabel('Share settings', { exact: true }).inputValue()
  await p.goto(url)
  await button(p, 'Review shared plan').click()
  await expect(p.getByText('Review your plan')).toBeVisible()
  await p.getByRole('link', { name: 'Settings' }).click()
  const backup = await download(p, 'Download backup')
  p.once('dialog', (d) => d.accept())
  await button(p, 'Clear all data').click()
  await expect(p.getByText('Race planner', { exact: true })).toBeVisible()
  await p.getByRole('link', { name: 'Settings' }).click()
  await p
    .getByLabel('Import JSON')
    .setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: backup })
  p.once('dialog', (d) => d.accept())
  await button(p, 'Replace all').click()
  await expect(p.getByText('Offline 5K')).toBeVisible()
  await p.getByText('Running tools', { exact: true }).click()
  await p.getByText('Pace calculator').click()
  await p.getByLabel('Distance (km)').fill('5')
  await p.getByRole('textbox', { name: 'Duration (h:mm:ss)' }).fill('0:25:00')
  await expect(p.locator('output.stat')).toHaveText('5:00 /km')
  expect(errors).toEqual([])
})
