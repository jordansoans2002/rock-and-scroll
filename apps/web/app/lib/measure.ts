// The browser's text measurer for core's fit checks (docs/tech/slide-rendering.md,
// rule 5): measures with the loaded fonts on a canvas, at one pixel per point,
// as slides are drawn. Measurements change once fonts finish loading, so
// `fontsVersion` changes then, and the checks run again.
import type { MeasureFont, TextMeasurer } from '@rock-and-scroll/core'

export const fontsVersion = ref(0)

let context: CanvasRenderingContext2D | null = null
const cache = new Map<string, number>()
const requested = new Set<string>()

if (typeof document !== 'undefined') {
  document.fonts.addEventListener('loadingdone', () => {
    cache.clear()
    fontsVersion.value++
  })
}

function cssFont(font: MeasureFont): string {
  const style = font.italic ? 'italic ' : ''
  const weight = font.bold ? '700 ' : '400 '
  // The same fallbacks as the slide view, so missing fonts measure as drawn.
  return `${style}${weight}${font.size}px '${font.family}', 'Noto Sans', 'Noto Sans Kannada', 'Noto Sans Devanagari', sans-serif`
}

export const browserMeasurer: TextMeasurer = {
  width(text, font) {
    const css = cssFont(font)
    const key = `${css}\n${text}`
    const cached = cache.get(key)
    if (cached !== undefined) return cached
    context ??= document.createElement('canvas').getContext('2d')
    if (!context) return 0
    // Ask the browser to load the font for this text, if it hasn't yet.
    if (!requested.has(css)) {
      requested.add(css)
      void document.fonts.load(css, text).catch(() => {})
    }
    context.font = css
    const width = context.measureText(text).width
    cache.set(key, width)
    return width
  },
}
