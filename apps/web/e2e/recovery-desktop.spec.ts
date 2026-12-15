import { expect, test, type Page } from '@playwright/test'

// Presentations kept on this device (docs/features/presentations.md#kept-on-this-device).
const name = (page: Page) => page.getByRole('textbox', { name: 'Presentation name' })
const songTitle = (page: Page) => page.getByRole('textbox', { name: 'Song' })
const recentList = (page: Page) =>
  page.locator('#panel-presentations').getByRole('list', { name: 'Recent on this device' })

async function openPresentations(page: Page) {
  await page
    .getByRole('navigation', { name: 'Left panels' })
    .getByRole('button', { name: 'Presentations' })
    .click()
}

test('opens blank, and a refresh brings back what was typed', async ({ page }) => {
  await page.goto('/')
  await expect(songTitle(page)).toHaveValue('')
  await songTitle(page).fill('Amazing Grace')
  await expect(name(page)).toHaveAttribute('placeholder', 'Amazing Grace')
  await name(page).fill('Sunday morning')
  await expect(page).toHaveTitle(/^Sunday morning/)

  await page.waitForTimeout(800)
  await page.reload()
  await expect(name(page)).toHaveValue('Sunday morning')
  await expect(songTitle(page)).toHaveValue('Amazing Grace')
})

test('a new tab starts blank and offers to continue', async ({ page, context }) => {
  await page.goto('/')
  await songTitle(page).fill('Amazing Grace')
  await page.waitForTimeout(800)
  await page.close()

  const next = await context.newPage()
  await next.goto('/')
  await expect(songTitle(next)).toHaveValue('')
  await next.getByRole('button', { name: /Continue Amazing Grace/ }).click()
  await expect(songTitle(next)).toHaveValue('Amazing Grace')
})

test('a presentation open in another tab is marked and not opened twice', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await songTitle(page).fill('Holy, Holy, Holy')
  await page.waitForTimeout(800)

  const other = await context.newPage()
  await other.goto('/')
  await openPresentations(other)
  const item = recentList(other).getByRole('listitem').filter({ hasText: 'Holy, Holy, Holy' })
  await expect(item).toContainText('open in another tab')
  await expect(item.getByRole('button', { name: /Holy/ }).first()).toBeDisabled()
})

test('new, open, clear songs and delete with Undo', async ({ page }) => {
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
  page.on('console', (m) => console.log('CONSOLE', m.text()))
  await page.goto('/')
  await songTitle(page).fill('First song')
  await openPresentations(page)
  const panel = page.locator('#panel-presentations')

  // New: the first one moves into the list.
  await panel.getByRole('button', { name: 'New presentation' }).click()
  await expect(songTitle(page)).toHaveValue('')
  await expect(recentList(page)).toContainText('First song')
  await songTitle(page).fill('Second song')

  // Open the first again; the second stays in the list.
  await recentList(page)
    .getByRole('button', { name: /^First song/ })
    .click()
  await expect(songTitle(page)).toHaveValue('First song')
  await expect(recentList(page)).toContainText('Second song')

  // Clear songs, with Undo.
  await panel.getByRole('button', { name: 'More actions for First song' }).click()
  await page.getByRole('menuitem', { name: 'Clear songs' }).click()
  await expect(songTitle(page)).toHaveValue('')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(songTitle(page)).toHaveValue('First song')

  // Deleting the open one gives a blank presentation; Undo reopens it.
  await panel.getByRole('button', { name: 'More actions for First song' }).click()
  await page.getByRole('menuitem', { name: 'Delete' }).click()
  await expect(songTitle(page)).toHaveValue('')
  await expect(recentList(page)).not.toContainText('First song')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(songTitle(page)).toHaveValue('First song')
})

test('keeps 5, dropping the one changed longest ago', async ({ page }) => {
  await page.goto('/')
  await openPresentations(page)
  for (const n of [1, 2, 3, 4, 5, 6]) {
    await songTitle(page).fill(`Song ${n}`)
    await page
      .locator('#panel-presentations')
      .getByRole('button', { name: 'New presentation' })
      .click()
    await expect(songTitle(page)).toHaveValue('')
  }
  // 5 kept, plus the open one, which is blank and so not kept yet.
  await expect(recentList(page).getByRole('listitem')).toHaveCount(6)
  await expect(recentList(page)).not.toContainText('Song 1')
  await expect(recentList(page)).toContainText('Song 2')

  // Typing in the open one keeps it, and the next oldest drops off.
  await songTitle(page).fill('Song 7')
  await expect(recentList(page)).not.toContainText('Song 2')
  await expect(recentList(page).getByRole('listitem')).toHaveCount(5)
})

test('Rename puts the cursor in the name', async ({ page }) => {
  await page.goto('/')
  await songTitle(page).fill('Amazing Grace')
  await openPresentations(page)
  await page
    .locator('#panel-presentations')
    .getByRole('button', { name: 'More actions for Amazing Grace' })
    .click()
  await page.getByRole('menuitem', { name: 'Rename' }).click()
  await expect(name(page)).toBeFocused()
  await page.keyboard.type('Youth night')
  await page.keyboard.press('Enter')
  await expect(recentList(page)).toContainText('Youth night')
})
