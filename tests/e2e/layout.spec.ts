import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
test('mobile navigation, persistence and desktop reflow', async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 740 })
  await p.goto('/')
  await p.getByRole('link', { name: 'Settings' }).click()
  await p.getByLabel('Appearance').selectOption('dark')
  await p.getByLabel('Distance unit').selectOption('mi')
  await p.getByLabel('Language').selectOption('id')
  await expect(p.locator('html')).toHaveAttribute('lang', 'id')
  await p.reload()
  await expect(p.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(p.getByLabel('Satuan jarak')).toHaveValue('mi')
  await p.getByLabel('Tampilan').selectOption('light')
  await p.getByRole('button', { name: 'English' }).click()
  await p.getByLabel('Appearance').selectOption('system')
  await p.getByLabel('Distance unit').selectOption('km')
  await p.getByLabel('Start of week').selectOption('0')
  const issues: string[] = []
  for (const path of [
    '/',
    '/plans',
    '/progress',
    '/settings',
    '/tools',
    '/plans/new',
    '/tools/split-calculator',
    '/tools/pace-calculator',
    '/tools/race-predictor',
  ]) {
    await p.goto(path)
    await p.locator('h1').first().waitFor()
    for (const width of [320, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 800 })
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
        issues.push(path + ' ' + width)
    }
    const scan = await new AxeBuilder({ page: p })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    for (const v of scan.violations)
      issues.push(
        path +
          ' ' +
          v.id +
          ' ' +
          v.nodes
            .map((n) => n.target + ' ' + n.failureSummary)
            .join(' ')
            .slice(0, 200),
      )
  }
  expect(issues).toEqual([])
})
