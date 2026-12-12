import { useLocalStorage } from '@vueuse/core'

export type LeftPanel = 'presentations' | 'songs'
export type RightPanel = 'presentation-settings' | 'song-settings' | 'song-details'

/**
 * Which side panels are open, and whether the preview is open (docs/tech/ui.md#screen-layout).
 * One panel at a time on each side. Songs starts open, settings start closed.
 * Only the preview choice is remembered between visits.
 */
export function useEditorLayout() {
  const left = useState<LeftPanel | null>('editor-left-panel', () => 'songs')
  const right = useState<RightPanel | null>('editor-right-panel', () => null)
  const previewOpen = useLocalStorage('rock-and-scroll:preview-open', true)
  return { left, right, previewOpen }
}
