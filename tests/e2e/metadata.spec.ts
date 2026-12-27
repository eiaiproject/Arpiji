import { expect, test } from '@playwright/test'
import sharp from 'sharp'

test('social previews work without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto('/')
  const canonical = 'https://arpiji.pages.dev/'
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', canonical)
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical)
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  )
  for (const selector of ['property="og:image"', 'name="twitter:image"']) {
    await expect(page.locator(`meta[${selector}]`)).toHaveAttribute(
      'content',
      canonical + 'og-image.png',
    )
  }
  const response = await page.request.get('/og-image.png')
  expect(await sharp(await response.body()).metadata()).toMatchObject({
    format: 'png',
    width: 1200,
    height: 630,
  })
  await page.close()
})
