import { expect, test } from '@playwright/test'

// Smoke tests for the editor frame on a desktop screen (docs/tech/ui.md#screen-layout).
/** Opens a closed group in a settings panel (its header starts with the title). */
async function openGroup(panel: import('@playwright/test').Locator, title: string) {
  await panel.getByRole('button', { name: new RegExp(`^${title}`), expanded: false }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/?sample')
  await expect(page.getByRole('textbox', { name: 'Song' })).toBeVisible()
})

test('fills the window without scrolling', async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})

test('picking a song in the Songs panel shows it in the editor', async ({ page }) => {
  const songs = page.locator('#panel-songs')
  await expect(songs).toBeVisible()
  await songs.getByRole('button', { name: /Amazing Grace/ }).click()
  await expect(page.getByRole('textbox', { name: 'Song' })).toHaveValue('Amazing Grace')
})

test('edge tabs open and close their panels', async ({ page }) => {
  const left = page.getByRole('navigation', { name: 'Left panels' })
  const right = page.getByRole('navigation', { name: 'Right panels' })

  await left.getByRole('button', { name: 'Songs' }).click()
  await expect(page.locator('#panel-songs')).toBeHidden()

  await left.getByRole('button', { name: 'Presentations' }).click()
  await expect(page.locator('#panel-presentations')).toBeVisible()

  await right.getByRole('button', { name: 'Song settings' }).click()
  await expect(page.locator('#panel-song-settings')).toBeVisible()
  await right.getByRole('button', { name: 'Presentation settings' }).click()
  await expect(page.locator('#panel-song-settings')).toBeHidden()
  await expect(page.locator('#panel-presentation-settings')).toBeVisible()
  await right.getByRole('button', { name: 'Presentation settings' }).click()
  await expect(page.locator('#panel-presentation-settings')).toBeHidden()
})

test('lyrics boxes switch to tabs when the lyrics area is narrow, never stack', async ({
  page,
}) => {
  const tabs = page.getByRole('tablist').filter({ has: page.getByRole('tab', { name: /1st/ }) })
  await expect(tabs).toBeHidden()

  await page.setViewportSize({ width: 1024, height: 768 })
  await page
    .getByRole('navigation', { name: 'Right panels' })
    .getByRole('button', { name: 'Song settings' })
    .click()
  await expect(tabs).toBeVisible()
  await tabs.getByRole('tab', { name: /2nd/ }).click()
  await expect(tabs.getByRole('tab', { name: /2nd/ })).toHaveAttribute('aria-selected', 'true')
})

test('the preview minimises and comes back', async ({ page }) => {
  const preview = page.getByRole('region', { name: 'Preview' })
  await expect(preview.locator('figure').first()).toBeVisible()

  await preview.getByRole('button', { name: 'Minimise preview' }).click()
  await expect(page.locator('figure')).toHaveCount(0)

  await page.getByRole('button', { name: 'Audience' }).click()
  await expect(
    page.getByRole('region', { name: 'Preview' }).locator('figure').first(),
  ).toBeVisible()
})

test('Detect sections labels numbered stanzas, and Undo in the notice puts them back', async ({
  page,
}) => {
  await page
    .locator('#panel-songs')
    .getByRole('button', { name: /Amazing Grace/ })
    .click()
  const lyrics = page.getByRole('textbox', { name: 'English lyrics' })
  await expect(lyrics).toContainText('1. Amazing grace!')

  const detect = page.getByRole('button', { name: 'Detect sections' }).first()
  await detect.click()
  await expect(page.getByText('Labelled 3 sections.', { exact: true })).toBeVisible()
  await expect(lyrics.locator('.cm-line').first()).toHaveText('[1]')
  await expect(detect).toBeDisabled()

  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(lyrics).toContainText('1. Amazing grace!')
})

test.describe('versions', () => {
  test.beforeEach(async ({ page }) => {
    await page
      .locator('#panel-songs')
      .getByRole('button', { name: /Amazing Grace/ })
      .click()
  })

  async function addVersion(page: import('@playwright/test').Page, kind: RegExp) {
    await page.getByRole('combobox', { name: 'Version shown 2nd' }).click()
    await page.getByRole('option', { name: kind }).click()
  }

  test('a new version is named from its lyrics', async ({ page }) => {
    await addVersion(page, /translation/)
    const select = page.getByRole('combobox', { name: 'Version shown 2nd' })
    await expect(select).toContainText('New version')

    await page.getByRole('textbox', { name: 'New version lyrics' }).click()
    await page.keyboard.insertText('Grace so amazing')
    await expect(select).toContainText('English (meaning)')
  })

  test('asks which language for Devanagari, and names the version', async ({ page }) => {
    await addVersion(page, /another script/)
    await page.getByRole('textbox', { name: 'New version lyrics' }).click()
    await page.keyboard.insertText('यीशु मेरा चरवाहा')
    await expect(page.getByText('Which language?')).toBeVisible()
    await page.getByRole('button', { name: 'Marathi' }).click()
    await expect(page.getByRole('combobox', { name: 'Version shown 2nd' })).toContainText('Marathi')
    await expect(page.getByText('Which language?')).toBeHidden()
  })

  test('Manage versions renames, refuses a taken name, and removes with Undo', async ({ page }) => {
    await addVersion(page, /another script/)
    await page.getByRole('combobox', { name: 'Version shown 2nd' }).click()
    await page.getByRole('option', { name: 'Manage versions…' }).click()

    const dialog = page.getByRole('dialog', { name: 'Versions' })
    const names = dialog.getByRole('textbox', { name: 'Version name' })
    await expect(names).toHaveCount(2)

    await names.nth(1).fill('english')
    await names.nth(1).press('Enter')
    await expect(dialog.getByText('Another version already has this name.')).toBeVisible()

    await names.nth(1).fill('Old hymnal')
    await names.nth(1).press('Enter')
    await expect(dialog.getByText('Another version already has this name.')).toBeHidden()

    await dialog.getByRole('button', { name: 'Remove Old hymnal' }).click()
    await expect(names).toHaveCount(1)
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(names).toHaveCount(2)
    await expect(names.nth(1)).toHaveValue('Old hymnal')
  })
})

test('break rules in Song settings change the slides', async ({ page }) => {
  // The first sample song: [1], [Chorus], [2] split by a break marker, [3], with
  // chorus repeat on: title, 1, Chorus, 2, 2 (cont.), Chorus, 3, Chorus.
  const slides = page.getByRole('region', { name: 'Preview' }).locator('figure')
  await expect(slides).toHaveCount(8)

  await page
    .getByRole('navigation', { name: 'Right panels' })
    .getByRole('button', { name: 'Song settings' })
    .click()
  const settings = page.locator('#panel-song-settings')

  await settings.getByRole('checkbox', { name: 'Break marker' }).click()
  await expect(slides).toHaveCount(7)

  await settings.getByRole('checkbox', { name: 'Break marker' }).click()
  await expect(slides).toHaveCount(8)
  await settings.getByRole('textbox', { name: 'Break marker' }).fill('***')
  await expect(slides).toHaveCount(7)

  // Left empty, the marker switches off and goes back to the default.
  const marker = settings.getByRole('textbox', { name: 'Break marker' })
  await marker.fill('')
  await marker.blur()
  await expect(settings.getByRole('checkbox', { name: 'Break marker' })).not.toBeChecked()
  await expect(marker).toBeDisabled()
  await settings.getByRole('checkbox', { name: 'Break marker' }).click()
  await expect(slides).toHaveCount(8)
})

test('stanza selection orders the slides and warns about missing stanzas', async ({ page }) => {
  const captions = page.getByRole('region', { name: 'Preview' }).locator('figcaption')
  await page
    .getByRole('navigation', { name: 'Right panels' })
    .getByRole('button', { name: 'Song settings' })
    .click()
  const stanzas = page
    .locator('#panel-song-settings')
    .getByRole('textbox', { name: 'Stanzas shown' })

  await stanzas.fill('3, 1')
  await expect(captions).toHaveText(['Title', '3', 'Chorus', '1', 'Chorus'])

  await stanzas.fill('1, 9')
  await expect(page.getByText('No stanza 9 in this song.')).toBeVisible()
  await expect(captions).toHaveText(['Title', '1', 'Chorus'])
})

test('layout and text settings are kept on the song, with reset', async ({ page }) => {
  await page
    .getByRole('navigation', { name: 'Right panels' })
    .getByRole('button', { name: 'Song settings' })
    .click()
  const settings = page.locator('#panel-song-settings')

  await settings.getByRole('radio', { name: 'Side by side' }).click()
  await expect(settings.getByRole('radio', { name: 'Side by side' })).toHaveAttribute(
    'aria-checked',
    'true',
  )

  // Kannada starts at the first position's size, with nothing to reset.
  const size = settings.getByRole('spinbutton', { name: 'Kannada: Size' })
  const reset = settings.getByRole('button', { name: 'Reset: Size' })
  await expect(size).toHaveValue('40')
  await expect(reset).toHaveCount(0)
  await size.fill('44')
  await size.blur()
  await expect(reset).toHaveCount(1)
  await reset.click()
  await expect(size).toHaveValue('40')
  await expect(reset).toHaveCount(0)

  // Settings stay with the song when switching away and back.
  await page
    .locator('#panel-songs')
    .getByRole('button', { name: /Amazing Grace/ })
    .click()
  await page.locator('#panel-songs').getByRole('button', { name: /ಯೇಸು/ }).click()
  await expect(settings.getByRole('radio', { name: 'Side by side' })).toHaveAttribute(
    'aria-checked',
    'true',
  )
})

test('lines too wide for the slide are flagged on the slide and in the lyrics', async ({
  page,
}) => {
  const preview = page.getByRole('region', { name: 'Preview' })
  await expect(preview.getByText('Line wraps')).toHaveCount(0)

  await page
    .getByRole('navigation', { name: 'Right panels' })
    .getByRole('button', { name: 'Song settings' })
    .click()
  await page.locator('#panel-song-settings').getByRole('radio', { name: 'Side by side' }).click()

  // "Showing the way in darkness" doesn't fit a half-width column at 36 pt.
  await expect(preview.getByText('Line wraps').first()).toBeVisible()
  await page.getByRole('tab', { name: /2nd/ }).click()
  const english = page.getByRole('textbox', { name: 'English (meaning) lyrics' })
  await expect(english.locator('.cm-lyrics-warning', { hasText: 'Showing the way' })).toBeVisible()
})

test('presentation settings change every song; Style for this song changes one', async ({
  page,
}) => {
  const right = page.getByRole('navigation', { name: 'Right panels' })
  const firstSlide = page.getByRole('region', { name: 'Preview' }).locator('.slide').nth(1)
  const black = 'rgb(0, 0, 0)'
  await expect(firstSlide).toHaveCSS('background-color', black)

  // 4:3 for all songs: the slide is narrower.
  await right.getByRole('button', { name: 'Presentation settings' }).click()
  const panel = page.locator('#panel-presentation-settings')
  await panel
    .getByRole('radiogroup', { name: 'Aspect ratio' })
    .getByRole('radio', { name: '4:3' })
    .click()
  await expect(firstSlide).toHaveCSS('width', '720px')
  await expect(panel.getByRole('button', { name: 'Reset: Aspect ratio' })).toBeVisible()

  // Style for this song: a margin for this song only.
  await right.getByRole('button', { name: 'Song settings' }).click()
  const song = page.locator('#panel-song-settings')
  await song.getByRole('button', { name: /Style for this song/ }).click()
  await expect(song.getByRole('button', { name: 'Reset: Margins' })).toHaveCount(0)
  const margin = song.getByRole('spinbutton', { name: 'Margins' })
  await margin.fill('3')
  await margin.blur()
  await expect(song.getByRole('button', { name: 'Reset: Margins' })).toBeVisible()

  // Another song keeps 4:3 but not the margin.
  await page
    .locator('#panel-songs')
    .getByRole('button', { name: /Amazing Grace/ })
    .click()
  await expect(firstSlide).toHaveCSS('width', '720px')
  await expect(song.getByRole('button', { name: 'Reset: Margins' })).toHaveCount(0)
})

test.describe('My presets', () => {
  test.beforeEach(async ({ page }) => {
    await page
      .getByRole('navigation', { name: 'Right panels' })
      .getByRole('button', { name: 'Presentation settings' })
      .click()
  })

  const picker = (page: import('@playwright/test').Page) =>
    page.locator('#panel-presentation-settings').getByRole('combobox', { name: 'Preset' })

  async function pick(page: import('@playwright/test').Page, option: string | RegExp) {
    await picker(page).click()
    await page.getByRole('option', { name: option }).click()
  }

  test('save as new, reopen with it, switch back, and drop changes with Undo', async ({ page }) => {
    const panel = page.locator('#panel-presentation-settings')
    const firstSlide = page.getByRole('region', { name: 'Preview' }).locator('.slide').nth(1)

    await panel
      .getByRole('radiogroup', { name: 'Aspect ratio' })
      .getByRole('radio', { name: '4:3' })
      .click()
    await pick(page, 'Save as new preset…')
    await page.getByRole('textbox', { name: 'Preset name' }).fill('Square')
    await page.getByRole('button', { name: 'Save', exact: true }).click()

    await expect(picker(page)).toContainText('Square')
    await expect(panel.getByRole('button', { name: 'Reset: Aspect ratio' })).toHaveCount(0)
    await expect(firstSlide).toHaveCSS('width', '720px')

    // The last used settings come back after a reload.
    await page.reload()
    await page
      .getByRole('navigation', { name: 'Right panels' })
      .getByRole('button', { name: 'Presentation settings' })
      .click()
    await expect(picker(page)).toContainText('Square')
    await expect(firstSlide).toHaveCSS('width', '720px')

    // A change, then another preset: the change is dropped, and Undo brings it back.
    const smallest = panel.getByRole('spinbutton', { name: /^First version.*Smallest size/ })
    await smallest.fill('20')
    await smallest.blur()
    await expect(panel.getByRole('button', { name: 'Reset: Smallest size' })).toBeVisible()
    await pick(page, 'App defaults')
    await expect(firstSlide).toHaveCSS('width', '960px')
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(picker(page)).toContainText('Square')
    await expect(smallest).toHaveValue('20')
  })

  test('manage: rename, delete with Undo, export and import', async ({ page }) => {
    await pick(page, 'Save as new preset…')
    await page.getByRole('textbox', { name: 'Preset name' }).fill('Dark')
    await page.getByRole('button', { name: 'Save', exact: true }).click()

    await pick(page, 'Manage presets…')
    const dialog = page.getByRole('dialog', { name: 'My presets' })
    const name = dialog.getByRole('textbox', { name: 'Preset name' })
    await name.fill('Sunday')
    await name.press('Enter')

    const download = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Export Sunday' }).click()
    const file = await download
    expect(file.suggestedFilename()).toBe('Sunday.json')

    await dialog.getByRole('button', { name: 'Delete Sunday' }).click()
    await expect(dialog.getByText('Deleted Sunday')).toBeVisible()
    await dialog.getByRole('button', { name: 'Undo' }).click()
    await expect(name).toHaveValue('Sunday')

    await dialog.locator('input[type=file]').setInputFiles({
      name: 'youth.json',
      mimeType: 'application/json',
      buffer: Buffer.from(
        JSON.stringify({
          kind: 'wallwriting-preset',
          formatVersion: 1,
          name: 'Youth',
          settings: { background: 'FFFFFF', layout: 'stacked' },
        }),
      ),
    })
    await expect(
      dialog.getByText(/Imported “Youth”. Left out settings it couldn't use: layout/),
    ).toBeVisible()
    await expect(dialog.getByRole('textbox', { name: 'Preset name' })).toHaveCount(2)
  })
})

test('title slide, footer and section label options change the slides', async ({ page }) => {
  await page
    .getByRole('navigation', { name: 'Right panels' })
    .getByRole('button', { name: 'Presentation settings' })
    .click()
  const panel = page.locator('#panel-presentation-settings')
  const slides = page.getByRole('region', { name: 'Preview' }).locator('.slide')

  // The title slide shows the songbook number under the title.
  await expect(slides.first()).toContainText('KH 112')
  await expect(slides).toHaveCount(8)
  await openGroup(panel, 'Title slide')
  await openGroup(panel, 'Footer')
  await openGroup(panel, 'More')
  await panel.getByRole('switch', { name: 'Show a title slide' }).click()
  await expect(slides).toHaveCount(7)
  // Switched off, its options stay in view, greyed out.
  await expect(
    panel.getByRole('switch', { name: 'Title slide: Songbook and number' }),
  ).toBeDisabled()

  await panel.getByRole('switch', { name: 'Show a footer' }).click()
  await panel.getByRole('switch', { name: 'Footer: Slide number (3 / 8)' }).click()
  await expect(slides.first()).toContainText('KH 112 · 1 / 7')

  await panel.getByRole('switch', { name: 'Section label on slides' }).click()
  await expect(slides.nth(1)).toContainText('Chorus')
})

test('lower thirds: lines per slide, stacked together and a band', async ({ page }) => {
  const right = page.getByRole('navigation', { name: 'Right panels' })
  const preview = page.getByRole('region', { name: 'Preview' })
  const slides = preview.locator('.slide')
  const before = await slides.count()

  await right.getByRole('button', { name: 'Presentation settings' }).click()
  const panel = page.locator('#panel-presentation-settings')
  await openGroup(panel, 'Lines')
  await openGroup(panel, 'Two versions')
  await openGroup(panel, 'Text background')
  const lines = panel.getByRole('spinbutton', { name: 'Lines per slide' })
  await lines.fill('1')
  await lines.blur()
  await expect.poll(() => slides.count()).toBeGreaterThan(before)

  // − at 1 turns it off; + turns it back on at 1.
  await lines.locator('xpath=..').getByRole('button', { name: 'Decrement' }).click()
  await expect(lines).toHaveValue('')
  await expect.poll(() => slides.count()).toBe(before)
  await lines.fill('1')
  await lines.blur()
  await expect.poll(() => slides.count()).toBeGreaterThan(before)

  // Most lines on a slide works the same way: − at 1 means no limit.
  const most = panel.getByRole('spinbutton', { name: 'Most lines on a slide' })
  await most.fill('1')
  await most.blur()
  await most.locator('xpath=..').getByRole('button', { name: 'Decrement' }).click()
  await expect(most).toHaveValue('')

  // Band and Box need Together.
  const band = panel.getByRole('radio', { name: 'Band' })
  await expect(band).toBeDisabled()
  await panel.getByRole('radio', { name: 'Together' }).click()
  await band.click()
  await expect(band).toHaveAttribute('aria-checked', 'true')
  await expect(panel.getByRole('button', { name: 'Text background: Colour' })).toBeVisible()

  // Back to equal halves: the background goes back to Area, with Undo.
  await panel.getByRole('radio', { name: 'Equal halves' }).click()
  await expect(panel.getByRole('radio', { name: 'Area' })).toHaveAttribute('aria-checked', 'true')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(band).toHaveAttribute('aria-checked', 'true')

  // Song settings show the rule, and can turn it off for this song.
  await right.getByRole('button', { name: 'Song settings' }).click()
  const song = page.locator('#panel-song-settings')
  const every = song.getByRole('checkbox', { name: 'Every' })
  await expect(every).toBeChecked()
  await every.click()
  await expect(song.getByRole('button', { name: 'Reset: Lines per slide' })).toBeVisible()
})
