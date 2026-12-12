export const XML_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'

export const NS = {
  a: 'http://schemas.openxmlformats.org/drawingml/2006/main',
  r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
  p: 'http://schemas.openxmlformats.org/presentationml/2006/main',
  rels: 'http://schemas.openxmlformats.org/package/2006/relationships',
  types: 'http://schemas.openxmlformats.org/package/2006/content-types',
} as const

/** The a, r and p namespace declarations used on PresentationML root elements. */
export const PML_NAMESPACES = `xmlns:a="${NS.a}" xmlns:r="${NS.r}" xmlns:p="${NS.p}"`

// Characters XML 1.0 doesn't allow at all (control characters other than tab,
// newline and carriage return, lone surrogates, U+FFFE and U+FFFF).
/* eslint-disable no-control-regex */
const INVALID =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g
/* eslint-enable no-control-regex */

/** Escapes text for element content and attribute values, dropping characters XML can't hold. */
export function esc(text: string): string {
  return text
    .replace(INVALID, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Points to EMUs (English Metric Units): 12,700 per point. */
export function emu(points: number): number {
  return Math.round(points * 12700)
}

/** Points to hundredths of a point, used for font sizes and spacing. */
export function centipoints(points: number): number {
  return Math.round(points * 100)
}
