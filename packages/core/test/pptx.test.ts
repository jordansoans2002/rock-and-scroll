import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { XMLValidator } from 'fast-xml-parser'
import { strFromU8, unzipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import {
  buildFontTestFiles,
  canEmbed,
  FONT_TEST_FAMILY,
  readFontInfo,
  renameFont,
  toEot,
  writePptx,
  type PptxDocument,
} from '../src'

const FONT = new Uint8Array(
  readFileSync(
    fileURLToPath(
      new URL(
        '../../../apps/web/public/fonts/noto-sans-kannada/NotoSansKannada-Regular.ttf',
        import.meta.url,
      ),
    ),
  ),
)
const CREATED = new Date('2026-01-01T00:00:00Z')

function unzip(bytes: Uint8Array): Record<string, string> {
  const files = unzipSync(bytes)
  return Object.fromEntries(
    Object.entries(files).map(([name, data]) => [
      name,
      name.endsWith('.fntdata') ? `<${data.length} bytes>` : strFromU8(data),
    ]),
  )
}

function doc(overrides: Partial<PptxDocument> = {}): PptxDocument {
  return {
    width: 960,
    height: 540,
    created: CREATED,
    slides: [
      {
        background: '000000',
        boxes: [
          {
            x: 48,
            y: 48,
            width: 864,
            height: 444,
            paragraphs: ['ಯೇಸು ನನ್ನ ರಕ್ಷಕ', '', 'second'],
            font: 'Noto Sans Kannada',
            size: 54,
            lineSpacing: 84,
            colour: 'FFFFFF',
            lang: 'kn-IN',
          },
        ],
      },
    ],
    ...overrides,
  }
}

describe('readFontInfo', () => {
  it('reads names and OS/2 fields from Noto Sans Kannada', () => {
    const info = readFontInfo(FONT)
    expect(info.family).toBe('Noto Sans Kannada')
    expect(info.style).toBe('Regular')
    expect(info.fullName).toBe('Noto Sans Kannada Regular')
    expect(info.weight).toBe(400)
    expect(info.italic).toBe(false)
    expect(info.fsType).toBe(0)
    expect(info.panose).toHaveLength(10)
    expect(canEmbed(info)).toBe(true)
  })

  it('rejects files that are not fonts', () => {
    expect(() => readFontInfo(new Uint8Array(64))).toThrow('Not a TrueType or OpenType font')
  })
})

describe('renameFont', () => {
  const renamed = renameFont(FONT, 'RnS Test Kannada')

  /** Sum of big-endian 32-bit words over the bytes, zero-padded. */
  function sum(bytes: Uint8Array): number {
    const padded = new Uint8Array(Math.ceil(bytes.length / 4) * 4)
    padded.set(bytes)
    const view = new DataView(padded.buffer)
    let total = 0
    for (let i = 0; i < padded.length; i += 4) total = (total + view.getUint32(i)) >>> 0
    return total
  }

  it('changes the family, full and PostScript names and nothing else', () => {
    const before = readFontInfo(FONT)
    const after = readFontInfo(renamed)
    expect(after.family).toBe('RnS Test Kannada')
    expect(after.fullName).toBe(before.fullName.replace('Noto Sans Kannada', 'RnS Test Kannada'))
    expect(after.style).toBe(before.style)
    expect(after.fsType).toBe(before.fsType)
    expect(after.panose).toEqual(before.panose)
    expect(new TextDecoder('utf-16be').decode(renamed)).not.toContain('NotoSansKannada')
  })

  it('keeps every other table byte for byte', () => {
    const tables = (font: Uint8Array) => {
      const view = new DataView(font.buffer, font.byteOffset, font.byteLength)
      const out = new Map<string, Uint8Array>()
      for (let i = 0; i < view.getUint16(4); i++) {
        const at = 12 + i * 16
        const tag = String.fromCharCode(...font.slice(at, at + 4))
        const offset = view.getUint32(at + 8)
        out.set(tag, font.slice(offset, offset + view.getUint32(at + 12)))
      }
      return out
    }
    const before = tables(FONT)
    const after = tables(renamed)
    expect([...after.keys()]).toEqual([...before.keys()])
    for (const [tag, data] of before) {
      if (tag === 'name') continue
      if (tag === 'head') {
        // Only checkSumAdjustment (bytes 8–11) differs.
        expect(after.get(tag)!.slice(12)).toEqual(data.slice(12))
        expect(after.get(tag)!.slice(0, 8)).toEqual(data.slice(0, 8))
      } else {
        expect(after.get(tag), tag).toEqual(data)
      }
    }
  })

  it('writes correct table and whole-file checksums', () => {
    const view = new DataView(renamed.buffer, renamed.byteOffset, renamed.byteLength)
    for (let i = 0; i < view.getUint16(4); i++) {
      const at = 12 + i * 16
      const tag = String.fromCharCode(...renamed.slice(at, at + 4))
      const offset = view.getUint32(at + 8)
      const data = renamed.slice(offset, offset + view.getUint32(at + 12))
      if (tag === 'head') new DataView(data.buffer).setUint32(8, 0)
      expect(view.getUint32(at + 4), tag).toBe(sum(data))
    }
    expect(sum(renamed)).toBe(0xb1b0afba)
  })
})

describe('toEot', () => {
  it('writes an uncompressed EOT header followed by the font', () => {
    const eot = toEot(FONT)
    const view = new DataView(eot.buffer)
    expect(view.getUint32(0, true)).toBe(eot.length) // EOTSize
    expect(view.getUint32(4, true)).toBe(FONT.length) // FontDataSize
    expect(view.getUint32(8, true)).toBe(0x00020001) // Version
    expect(view.getUint32(12, true)).toBe(0) // Flags: no compression or XOR
    expect(view.getUint16(34, true)).toBe(0x504c) // MagicNumber
    expect(eot.slice(eot.length - FONT.length)).toEqual(FONT)
    // Family name comes first, as UTF-16LE.
    const familySize = view.getUint16(82, true)
    const family = String.fromCharCode(
      ...Array.from({ length: familySize / 2 }, (_, i) => view.getUint16(84 + i * 2, true)),
    )
    expect(family).toBe('Noto Sans Kannada')
  })
})

describe('writePptx', () => {
  it('writes every required part, with [Content_Types].xml first', () => {
    const names = Object.keys(unzipSync(writePptx(doc())))
    expect(names[0]).toBe('[Content_Types].xml')
    expect(names).toEqual(
      expect.arrayContaining([
        '_rels/.rels',
        'docProps/core.xml',
        'docProps/app.xml',
        'ppt/presentation.xml',
        'ppt/_rels/presentation.xml.rels',
        'ppt/slideMasters/slideMaster1.xml',
        'ppt/slideLayouts/slideLayout1.xml',
        'ppt/theme/theme1.xml',
        'ppt/slides/slide1.xml',
        'ppt/slides/_rels/slide1.xml.rels',
      ]),
    )
  })

  it('writes well-formed XML in every part', () => {
    const parts = unzip(writePptx(doc({ fonts: [{ data: FONT }] })))
    for (const [name, text] of Object.entries(parts)) {
      if (name.endsWith('.fntdata')) continue
      expect(XMLValidator.validate(text), name).toBe(true)
    }
  })

  it('sets the font in every slot, with the language', () => {
    const slide = unzip(writePptx(doc()))['ppt/slides/slide1.xml']!
    expect(slide).toContain('lang="kn-IN" altLang="en-US" sz="5400"')
    expect(slide).toContain(
      '<a:latin typeface="Noto Sans Kannada"/><a:ea typeface="Noto Sans Kannada"/><a:cs typeface="Noto Sans Kannada"/>',
    )
  })

  it('turns off padding and autofit and fixes line spacing', () => {
    const slide = unzip(writePptx(doc()))['ppt/slides/slide1.xml']!
    expect(slide).toContain('lIns="0" tIns="0" rIns="0" bIns="0"')
    expect(slide).toContain('<a:noAutofit/>')
    expect(slide).toContain('<a:lnSpc><a:spcPts val="8400"/></a:lnSpc>')
  })

  it('keeps empty lines as empty paragraphs', () => {
    const slide = unzip(writePptx(doc()))['ppt/slides/slide1.xml']!
    expect(slide.match(/<a:p>/g)).toHaveLength(3)
    expect(slide.match(/<a:r>/g)).toHaveLength(2)
  })

  it('embeds fonts as plain files or EOT', () => {
    const plain = unzipSync(writePptx(doc({ fonts: [{ data: FONT }] })))
    expect(plain['ppt/fonts/font1.fntdata']).toEqual(FONT)
    const eot = unzipSync(writePptx(doc({ fonts: [{ data: FONT }], fontEmbedding: 'eot' })))
    expect(eot['ppt/fonts/font1.fntdata']).toEqual(toEot(FONT))

    const parts = unzip(writePptx(doc({ fonts: [{ data: FONT }] })))
    expect(parts['ppt/presentation.xml']).toContain('embedTrueTypeFonts="1"')
    expect(parts['ppt/presentation.xml']).toMatch(
      /<p:embeddedFontLst><p:embeddedFont><p:font typeface="Noto Sans Kannada"[^>]*\/><p:regular r:id="(rId\d+)"\/><\/p:embeddedFont><\/p:embeddedFontLst>/,
    )
    const relId = /<p:regular r:id="(rId\d+)"/.exec(parts['ppt/presentation.xml']!)![1]
    expect(parts['ppt/_rels/presentation.xml.rels']).toContain(
      `Id="${relId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/font1.fntdata"`,
    )
    expect(parts['[Content_Types].xml']).toContain(
      '<Default Extension="fntdata" ContentType="application/x-fontdata"/>',
    )
  })

  it('leaves out font parts when no font is embedded', () => {
    const parts = unzip(writePptx(doc()))
    expect(parts['ppt/presentation.xml']).not.toContain('embeddedFontLst')
    expect(parts['ppt/presentation.xml']).not.toContain('embedTrueTypeFonts')
    expect(parts['[Content_Types].xml']).not.toContain('fntdata')
  })

  it('refuses fonts whose licence forbids embedding', () => {
    const restricted = FONT.slice()
    const view = new DataView(restricted.buffer)
    const tables = view.getUint16(4)
    for (let i = 0; i < tables; i++) {
      const at = 12 + i * 16
      if (String.fromCharCode(...restricted.slice(at, at + 4)) === 'OS/2') {
        view.setUint16(view.getUint32(at + 8) + 8, 2) // fsType = restricted
      }
    }
    expect(() => writePptx(doc({ fonts: [{ data: restricted }] }))).toThrow("doesn't allow")
  })

  it('escapes text and drops characters XML cannot hold', () => {
    const d = doc()
    d.slides[0]!.boxes[0]!.paragraphs = ['a & b < c > "d"\u0007']
    const slide = unzip(writePptx(d))['ppt/slides/slide1.xml']!
    expect(slide).toContain('<a:t>a &amp; b &lt; c &gt; &quot;d&quot;</a:t>')
  })

  it('rejects invalid colours and empty presentations', () => {
    expect(() => writePptx(doc({ slides: [] }))).toThrow('at least one slide')
    const d = doc()
    d.slides[0]!.background = 'black'
    expect(() => writePptx(d)).toThrow('Invalid colour')
  })

  it('gives the same bytes for the same input', () => {
    expect(writePptx(doc())).toEqual(writePptx(doc()))
  })

  it('matches the known-good slide XML', async () => {
    const [file] = buildFontTestFiles(FONT, CREATED)
    const slide = unzip(file!.bytes)['ppt/slides/slide1.xml']!
    // One tag per line, so a change shows up as a readable diff.
    await expect(slide.replace(/></g, '>\n<')).toMatchFileSnapshot('golden/font-test-slide1.xml')
  })
})

describe('buildFontTestFiles', () => {
  it('builds the EOT comparison files and the control', () => {
    const files = buildFontTestFiles(FONT, CREATED)
    expect(files.map((f) => f.fileName)).toEqual([
      'r3-1-eot-renamed.pptx',
      'r3-2-eot-real-name.pptx',
      'r3-3-no-font.pptx',
    ])
    const fonts = files.map((f) => unzipSync(f.bytes)['ppt/fonts/font1.fntdata'])
    expect(fonts[0]).toEqual(toEot(renameFont(FONT, FONT_TEST_FAMILY)))
    expect(fonts[1]).toEqual(toEot(FONT))
    expect(fonts[2]).toBeUndefined()
    const families = files.map(
      (f) => unzip(f.bytes)['ppt/slides/slide1.xml']!.match(/<a:cs typeface="([^"]+)"/)?.[1],
    )
    expect(families).toEqual([FONT_TEST_FAMILY, 'Noto Sans Kannada', 'Noto Sans Kannada'])
  })
})
