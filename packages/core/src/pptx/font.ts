// Reads what the PPT writer needs from a TrueType/OpenType font file, and wraps
// a font as Embedded OpenType (EOT) for one of the embedding variants.

export interface FontInfo {
  /** Family name, e.g. "Noto Sans Kannada". PowerPoint matches text to the embedded font by this. */
  family: string
  /** Style name, e.g. "Regular". */
  style: string
  fullName: string
  version: string
  /** OS/2 embedding permissions: 0 = installable (allowed), 2 = restricted (not allowed). */
  fsType: number
  weight: number
  italic: boolean
  /** OS/2 PANOSE classification, 10 bytes. */
  panose: Uint8Array
  /** OS/2 ulUnicodeRange1–4. */
  unicodeRange: [number, number, number, number]
  /** OS/2 ulCodePageRange1–2 (zero for OS/2 version 0). */
  codePageRange: [number, number]
  /** `head` table checkSumAdjustment. */
  checkSumAdjustment: number
}

interface Table {
  offset: number
  length: number
}

function readTables(view: DataView): Map<string, Table> {
  const sfnt = view.getUint32(0)
  if (sfnt !== 0x00010000 && sfnt !== 0x4f54544f /* 'OTTO' */) {
    throw new Error('Not a TrueType or OpenType font file')
  }
  const count = view.getUint16(4)
  const tables = new Map<string, Table>()
  for (let i = 0; i < count; i++) {
    const at = 12 + i * 16
    const tag = String.fromCharCode(
      view.getUint8(at),
      view.getUint8(at + 1),
      view.getUint8(at + 2),
      view.getUint8(at + 3),
    )
    tables.set(tag, { offset: view.getUint32(at + 8), length: view.getUint32(at + 12) })
  }
  return tables
}

function requireTable(tables: Map<string, Table>, tag: string): Table {
  const table = tables.get(tag)
  if (!table) throw new Error(`Font has no '${tag}' table`)
  return table
}

/** Reads one string from the `name` table, preferring Windows English (US). */
function readName(view: DataView, name: Table, nameId: number): string {
  const count = view.getUint16(name.offset + 2)
  const storage = name.offset + view.getUint16(name.offset + 4)
  let fallback: string | undefined
  for (let i = 0; i < count; i++) {
    const at = name.offset + 6 + i * 12
    const platform = view.getUint16(at)
    const encoding = view.getUint16(at + 2)
    const language = view.getUint16(at + 4)
    if (view.getUint16(at + 6) !== nameId) continue
    const length = view.getUint16(at + 8)
    const start = storage + view.getUint16(at + 10)
    if (platform === 3 && (encoding === 1 || encoding === 0)) {
      let text = ''
      for (let j = 0; j < length; j += 2) text += String.fromCharCode(view.getUint16(start + j))
      if (language === 0x0409) return text
      fallback ??= text
    } else if (platform === 1 && encoding === 0 && fallback === undefined) {
      let text = ''
      for (let j = 0; j < length; j++) text += String.fromCharCode(view.getUint8(start + j))
      fallback = text
    }
  }
  return fallback ?? ''
}

export function readFontInfo(font: Uint8Array): FontInfo {
  const view = new DataView(font.buffer, font.byteOffset, font.byteLength)
  const tables = readTables(view)
  const os2 = requireTable(tables, 'OS/2').offset
  const head = requireTable(tables, 'head').offset
  const name = requireTable(tables, 'name')
  const os2Version = view.getUint16(os2)

  return {
    family: readName(view, name, 1),
    style: readName(view, name, 2),
    fullName: readName(view, name, 4),
    version: readName(view, name, 5),
    fsType: view.getUint16(os2 + 8),
    weight: view.getUint16(os2 + 4),
    italic: (view.getUint16(os2 + 62) & 1) === 1,
    panose: font.slice(os2 + 32, os2 + 42),
    unicodeRange: [
      view.getUint32(os2 + 42),
      view.getUint32(os2 + 46),
      view.getUint32(os2 + 50),
      view.getUint32(os2 + 54),
    ],
    codePageRange: os2Version >= 1 ? [view.getUint32(os2 + 78), view.getUint32(os2 + 82)] : [0, 0],
    checkSumAdjustment: view.getUint32(head + 8),
  }
}

/** True when the font's licence bits allow embedding it in a document. */
export function canEmbed(info: FontInfo): boolean {
  // Bit 1 (value 2) alone means "restricted licence embedding": not allowed.
  return (info.fsType & 0x000f) !== 0x0002
}

function utf16le(text: string): Uint8Array {
  const bytes = new Uint8Array(text.length * 2)
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    bytes[i * 2] = code & 0xff
    bytes[i * 2 + 1] = code >> 8
  }
  return bytes
}

/** EOT header version 0x00020001, as written by common converters. */
export const EOT_VERSION = 0x00020001
const EOT_MAGIC = 0x504c
const DEFAULT_CHARSET = 1

/**
 * Wraps a font as an uncompressed Embedded OpenType file (no MicroType Express
 * compression, no XOR obfuscation). All header fields are little-endian.
 */
export function toEot(font: Uint8Array, info: FontInfo = readFontInfo(font)): Uint8Array {
  const names = [info.family, info.style, info.version, info.fullName].map(utf16le)
  const namesSize = names.reduce((sum, n) => sum + 2 + n.length, 0)
  // Fixed part (82) + 4 names with 3 paddings between them (6) + Padding5 and
  // RootStringSize (4) + font data.
  const headerSize = 82 + namesSize + 6 + 4
  const total = headerSize + font.length
  const out = new Uint8Array(total)
  const view = new DataView(out.buffer)
  let at = 0
  const u32 = (v: number) => {
    view.setUint32(at, v >>> 0, true)
    at += 4
  }
  const u16 = (v: number) => {
    view.setUint16(at, v, true)
    at += 2
  }
  const u8 = (v: number) => {
    view.setUint8(at, v)
    at += 1
  }

  u32(total) // EOTSize
  u32(font.length) // FontDataSize
  u32(EOT_VERSION)
  u32(0) // Flags: not compressed, not XOR-ed
  out.set(info.panose, at)
  at += 10
  u8(DEFAULT_CHARSET)
  u8(info.italic ? 1 : 0)
  u32(info.weight)
  u16(info.fsType)
  u16(EOT_MAGIC)
  info.unicodeRange.forEach(u32)
  info.codePageRange.forEach(u32)
  u32(info.checkSumAdjustment)
  for (let i = 0; i < 4; i++) u32(0) // Reserved1–4
  u16(0) // Padding1
  names.forEach((name, i) => {
    if (i > 0) u16(0) // Padding2–4
    u16(name.length)
    out.set(name, at)
    at += name.length
  })
  u16(0) // Padding5
  u16(0) // RootStringSize: no root string
  out.set(font, at)
  return out
}
