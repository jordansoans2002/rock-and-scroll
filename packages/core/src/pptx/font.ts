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

/** Sum of a block's big-endian 32-bit words, as the font format checksums it. */
function checksum(bytes: Uint8Array): number {
  const padded = new Uint8Array(Math.ceil(bytes.length / 4) * 4)
  padded.set(bytes)
  const view = new DataView(padded.buffer)
  let sum = 0
  for (let i = 0; i < padded.length; i += 4) sum = (sum + view.getUint32(i)) >>> 0
  return sum
}

function replaceAll(text: string, from: string, to: string): string {
  return text.split(from).join(to)
}

/** Name IDs that hold the family name: unique ID, family, full name, typographic family, variations prefix. */
const FAMILY_NAME_IDS = new Set([1, 3, 4, 16, 21])
/** Name ID 6, the PostScript name, which spells the family without spaces. */
const POSTSCRIPT_NAME_ID = 6

/**
 * Copies a font under another family name, so a test can tell an embedded
 * copy from one already installed. Rewrites the `name` table, rebuilds the
 * file and recomputes its checksums; the glyphs are untouched.
 */
export function renameFont(font: Uint8Array, family: string): Uint8Array {
  const view = new DataView(font.buffer, font.byteOffset, font.byteLength)
  const oldFamily = readFontInfo(font).family
  const tables = [...readTables(view)].map(([tag, { offset, length }]) => ({
    tag,
    data: font.slice(offset, offset + length),
  }))

  // Rewrite the name table (format 0 only, which is what fonts use in practice).
  const nameEntry = tables.find((t) => t.tag === 'name')
  if (!nameEntry) throw new Error("Font has no 'name' table")
  const name = new DataView(nameEntry.data.buffer)
  if (name.getUint16(0) !== 0) throw new Error('Only name table format 0 is supported')
  const count = name.getUint16(2)
  const storage = name.getUint16(4)
  const strings: Uint8Array[] = []
  const records: number[][] = []
  for (let i = 0; i < count; i++) {
    const at = 6 + i * 12
    const [platform, encoding, language, nameId, length, offset] = [0, 2, 4, 6, 8, 10].map((d) =>
      name.getUint16(at + d),
    ) as [number, number, number, number, number, number]
    let bytes = nameEntry.data.slice(storage + offset, storage + offset + length)
    const wide = platform === 0 || platform === 3
    if (FAMILY_NAME_IDS.has(nameId) || nameId === POSTSCRIPT_NAME_ID) {
      let text = ''
      if (wide) {
        const s = new DataView(bytes.buffer)
        for (let j = 0; j + 1 < bytes.length; j += 2) text += String.fromCharCode(s.getUint16(j))
      } else {
        text = String.fromCharCode(...bytes)
      }
      // Spaced form ("Noto Sans Kannada") and PostScript form ("NotoSansKannada").
      text = replaceAll(text, oldFamily, family)
      text = replaceAll(text, oldFamily.replace(/ /g, ''), family.replace(/ /g, ''))
      bytes = new Uint8Array(wide ? text.length * 2 : text.length)
      const s = new DataView(bytes.buffer)
      for (let j = 0; j < text.length; j++) {
        if (wide) s.setUint16(j * 2, text.charCodeAt(j))
        else s.setUint8(j, text.charCodeAt(j) & 0xff)
      }
    }
    const offsetNow = strings.reduce((sum, b) => sum + b.length, 0)
    strings.push(bytes)
    records.push([platform, encoding, language, nameId, bytes.length, offsetNow])
  }
  const headerSize = 6 + count * 12
  const stringsSize = strings.reduce((sum, b) => sum + b.length, 0)
  const newName = new Uint8Array(headerSize + stringsSize)
  const out = new DataView(newName.buffer)
  out.setUint16(2, count)
  out.setUint16(4, headerSize)
  records.forEach((r, i) => r.forEach((v, j) => out.setUint16(6 + i * 12 + j * 2, v)))
  let at = headerSize
  for (const b of strings) {
    newName.set(b, at)
    at += b.length
  }
  nameEntry.data = newName

  // Zero head.checkSumAdjustment before checksumming; it is set last.
  const head = tables.find((t) => t.tag === 'head')
  if (!head) throw new Error("Font has no 'head' table")
  new DataView(head.data.buffer).setUint32(8, 0)

  // Lay the file out again: header, table directory (kept in tag order), tables padded to 4 bytes.
  const directorySize = 12 + tables.length * 16
  const size = tables.reduce((sum, t) => sum + Math.ceil(t.data.length / 4) * 4, directorySize)
  const result = new Uint8Array(size)
  const rv = new DataView(result.buffer)
  result.set(font.slice(0, 12)) // sfnt version, numTables, search fields: unchanged
  let dataAt = directorySize
  tables.forEach((t, i) => {
    const entry = 12 + i * 16
    for (let j = 0; j < 4; j++) rv.setUint8(entry + j, t.tag.charCodeAt(j))
    rv.setUint32(entry + 4, checksum(t.data))
    rv.setUint32(entry + 8, dataAt)
    rv.setUint32(entry + 12, t.data.length)
    result.set(t.data, dataAt)
    dataAt += Math.ceil(t.data.length / 4) * 4
  })
  const headOffset = rv.getUint32(12 + tables.indexOf(head) * 16 + 8)
  rv.setUint32(headOffset + 8, (0xb1b0afba - checksum(result)) >>> 0)
  return result
}
