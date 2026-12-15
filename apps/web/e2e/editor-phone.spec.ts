import { expect, test } from '@playwright/test'

// Smoke tests for the editor on a phone: the side panels live in drawers
// (docs/tech/ui.md#phone-and-small-tablet).
test.beforeEach(async ({ page }) => {
  await page.goto('/?sample')
  await expect(page.getByRole('textbox', { name: 'Song' })).toBeVisible()
})

test('fills the screen without scrolling', async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})

test('lyrics show one version at a time with tabs', async ({ page }) => {
  const second = page.getByRole('tab', { name: /2nd/ })
  await expect(page.getByRole('tab', { name: /1st/ })).toHaveAttribute('aria-selected', 'true')
  await second.tap()
  await expect(second).toHaveAttribute('aria-selected', 'true')
})

test('the songs drawer picks a song and closes', async ({ page }) => {
  await page.getByRole('button', { name: 'Presentations and songs' }).tap()
  const drawer = page.getByRole('dialog')
  await expect(drawer.getByRole('tab', { name: 'Songs' })).toHaveAttribute('aria-selected', 'true')

  await drawer.getByRole('button', { name: /Amazing Grace/ }).tap()
  await expect(drawer).toBeHidden()
  await expect(page.getByRole('textbox', { name: 'Song' })).toHaveValue('Amazing Grace')
})

test('the settings drawer opens on song settings and switches tabs', async ({ page }) => {
  await page.getByRole('button', { name: 'Settings and details' }).tap()
  const drawer = page.getByRole('dialog')
  await expect(drawer.getByRole('tab', { name: 'Song' })).toHaveAttribute('aria-selected', 'true')

  await drawer.getByRole('tab', { name: 'Presentation' }).tap()
  await expect(drawer.getByRole('tab', { name: 'Presentation' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await drawer.getByRole('button', { name: 'Close' }).tap()
  await expect(drawer).toBeHidden()
})

test('the preview minimises and comes back', async ({ page }) => {
  const preview = page.getByRole('region', { name: 'Preview' })
  await expect(preview.locator('figure').first()).toBeVisible()
  await preview.getByRole('button', { name: 'Minimise preview' }).tap()
  await expect(page.locator('figure')).toHaveCount(0)
  await preview.getByRole('button', { name: 'Audience' }).tap()
  await expect(preview.locator('figure').first()).toBeVisible()
})

test('the top bar shows the presentation name; Library is in the ☰ drawer', async ({ page }) => {
  const name = page.getByRole('textbox', { name: 'Presentation name' })
  await expect(name).toHaveAttribute('placeholder', /ಯೇಸು ನನ್ನ ಬೆಳಕು/)
  await name.fill('Youth night')
  await expect(page).toHaveTitle(/^Youth night/)

  await page.getByRole('button', { name: 'Presentations and songs' }).tap()
  const drawer = page.getByRole('dialog')
  await expect(drawer.getByRole('button', { name: /App library/ })).toBeVisible()
  await drawer.getByRole('tab', { name: 'Presentations' }).tap()
  await expect(drawer.getByText('Youth night')).toBeVisible()
})
