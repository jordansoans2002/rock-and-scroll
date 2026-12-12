import { useEventListener, useMediaQuery } from '@vueuse/core'

/**
 * Whether the on-screen keyboard is probably open: a text field has focus on a
 * touch screen. Browsers don't report the keyboard directly; this is the
 * reliable signal on both Android and iOS. Used to minimise the preview while
 * typing on a phone (docs/tech/ui.md#screen-layout).
 */
export function useKeyboardOpen() {
  const touch = useMediaQuery('(pointer: coarse)')
  const editing = ref(false)

  function update() {
    const el = document.activeElement as HTMLElement | null
    editing.value =
      !!el &&
      (el.isContentEditable ||
        el.tagName === 'TEXTAREA' ||
        (el.tagName === 'INPUT' &&
          !['checkbox', 'radio', 'button', 'submit'].includes((el as HTMLInputElement).type)))
  }

  useEventListener(document, 'focusin', update)
  // focusout fires before the next element is focused; check once focus has settled.
  useEventListener(document, 'focusout', () => setTimeout(update))

  return computed(() => touch.value && editing.value)
}
