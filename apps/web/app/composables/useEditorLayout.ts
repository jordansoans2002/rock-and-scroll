import { useLocalStorage, useMediaQuery } from '@vueuse/core'

/**
 * Desktop widths in px. Opening side panels narrows the lyrics area; when it
 * gets too narrow for two boxes side by side, the 1st / 2nd tabs appear instead
 * (see SongArea). The lyrics area always keeps room for one box.
 */
export const EDITOR_WIDTHS = {
  edgeTabs: 40,
  resizeHandle: 4,
  leftPanel: 260,
  leftPanelMin: 200,
  leftPanelMax: 440,
  rightPanel: 352,
  /** One lyrics box of at least 360 px, plus padding. */
  centreMin: 360 + 2 * 16,
}

export type LeftPanel = 'presentations' | 'songs'
export type RightPanel = 'presentation-settings' | 'song-settings' | 'song-details'

/**
 * Which side panels are open, and whether the preview is open (docs/tech/ui.md#screen-layout).
 * One panel at a time on each side. Songs starts open, settings start closed.
 * Only the preview choice is remembered between visits.
 *
 * On phones the same panels open in drawers instead (☰ left, ⚙ right); `left` and
 * `right` then say which tab each drawer shows.
 */
export function useEditorLayout() {
  const left = useState<LeftPanel | null>('editor-left-panel', () => 'songs')
  const right = useState<RightPanel | null>('editor-right-panel', () => null)
  const drawer = useState<'left' | 'right' | null>('editor-drawer', () => null)
  const previewOpen = useLocalStorage('rock-and-scroll:preview-open', true)

  // Phone layout (drawers): screens under 1024 px, where edge panels would leave
  // too little room even for one lyrics box, and phones turned sideways.
  const isPhone = useMediaQuery('(max-width: 1023px), (max-height: 500px)')

  function openDrawer(side: 'left' | 'right') {
    if (side === 'left') left.value ??= 'songs'
    else right.value ??= 'song-settings'
    drawer.value = side
  }

  return { left, right, drawer, previewOpen, isPhone, openDrawer }
}
