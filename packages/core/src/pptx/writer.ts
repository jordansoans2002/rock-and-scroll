// Our own small PPTX writer (docs/tech/ppt-generation.md). Returns the file's
// bytes; saving or downloading them is up to the platform.

import { strToU8, zipSync, type Zippable } from 'fflate'
import { canEmbed, readFontInfo, toEot, type FontInfo } from './font'
import {
  MASTER_ID,
  presPropsXml,
  slideLayoutXml,
  slideMasterXml,
  spTree,
  tableStylesXml,
  themeXml,
  viewPropsXml,
} from './parts'
import { centipoints, emu, esc, NS, PML_NAMESPACES, XML_HEADER } from './xml'

/** A colour as six hex digits, e.g. "FFFFFF". */
export type Colour = string

export interface PptxTextBox {
  /** Position and size in points, from the slide's top left. */
  x: number
  y: number
  width: number
  height: number
  /** One paragraph per lyric line; an empty string is an empty line. */
  paragraphs: string[]
  /** Font family, set in every font slot (Latin, East Asian, complex script). */
  font: string
  /** Font size in points. */
  size: number
  colour: Colour
  /** Language of the text, e.g. "kn-IN", "hi-IN", "en-US". */
  lang: string
  /** Fixed line spacing in points. */
  lineSpacing: number
  align?: 'left' | 'center' | 'right'
  anchor?: 'top' | 'middle' | 'bottom'
  bold?: boolean
}

/** A solid rectangle with no text, e.g. a band behind lyrics. */
export interface PptxShape {
  /** Position and size in points, from the slide's top left. */
  x: number
  y: number
  width: number
  height: number
  colour: Colour
}

export interface PptxSlide {
  background: Colour
  /** Drawn first, behind the text boxes. */
  shapes?: PptxShape[]
  boxes: PptxTextBox[]
}

export type FontStyle = 'regular' | 'bold' | 'italic' | 'boldItalic'

export interface PptxFont {
  /** The font file (TrueType or OpenType). */
  data: Uint8Array
  style?: FontStyle
}

/**
 * How font files are stored in the PPTX. Which one PowerPoint accepts is what
 * the PPT milestone tests: `plain` stores the font file as it is, `eot` wraps it
 * as uncompressed Embedded OpenType.
 */
export type FontEmbedding = 'plain' | 'eot'

export interface PptxDocument {
  /** Slide size in points; 16:9 is 960 x 540. */
  width: number
  height: number
  slides: PptxSlide[]
  title?: string
  fonts?: PptxFont[]
  fontEmbedding?: FontEmbedding
  /** Written as the file's created and modified time. Fixed in tests so output is repeatable. */
  created?: Date
}

const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const PML = 'application/vnd.openxmlformats-officedocument.presentationml'

const ALIGN = { left: 'l', center: 'ctr', right: 'r' } as const
const ANCHOR = { top: 't', middle: 'ctr', bottom: 'b' } as const
const FONT_SLOTS: FontStyle[] = ['regular', 'bold', 'italic', 'boldItalic']

function relsXml(rels: { id: string; type: string; target: string }[]): string {
  return (
    XML_HEADER +
    `<Relationships xmlns="${NS.rels}">` +
    rels.map((r) => `<Relationship Id="${r.id}" Type="${r.type}" Target="${r.target}"/>`).join('') +
    '</Relationships>'
  )
}

function runPropsXml(box: PptxTextBox, tag: 'rPr' | 'endParaRPr', withFill: boolean): string {
  const font = esc(box.font)
  const altLang = box.lang === 'en-US' ? '' : ' altLang="en-US"'
  const bold = box.bold ? ' b="1"' : ''
  return (
    `<a:${tag} lang="${esc(box.lang)}"${altLang} sz="${centipoints(box.size)}"${bold} dirty="0">` +
    (withFill ? `<a:solidFill><a:srgbClr val="${box.colour}"/></a:solidFill>` : '') +
    `<a:latin typeface="${font}"/><a:ea typeface="${font}"/><a:cs typeface="${font}"/>` +
    `</a:${tag}>`
  )
}

function textBoxXml(box: PptxTextBox, id: number): string {
  const pPr =
    `<a:pPr algn="${ALIGN[box.align ?? 'center']}">` +
    `<a:lnSpc><a:spcPts val="${centipoints(box.lineSpacing)}"/></a:lnSpc>` +
    '<a:spcBef><a:spcPts val="0"/></a:spcBef><a:spcAft><a:spcPts val="0"/></a:spcAft></a:pPr>'
  const paragraphs = (box.paragraphs.length > 0 ? box.paragraphs : [''])
    .map(
      (text) =>
        '<a:p>' +
        pPr +
        (text === '' ? '' : `<a:r>${runPropsXml(box, 'rPr', true)}<a:t>${esc(text)}</a:t></a:r>`) +
        runPropsXml(box, 'endParaRPr', true) +
        '</a:p>',
    )
    .join('')
  return (
    '<p:sp>' +
    `<p:nvSpPr><p:cNvPr id="${id}" name="Text ${id - 1}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>` +
    `<p:spPr><a:xfrm><a:off x="${emu(box.x)}" y="${emu(box.y)}"/>` +
    `<a:ext cx="${emu(box.width)}" cy="${emu(box.height)}"/></a:xfrm>` +
    '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr>' +
    // No inner padding (margins come from the layout), wrapping on, no autofit.
    '<p:txBody>' +
    `<a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${ANCHOR[box.anchor ?? 'middle']}" rtlCol="0"><a:noAutofit/></a:bodyPr>` +
    '<a:lstStyle/>' +
    paragraphs +
    '</p:txBody></p:sp>'
  )
}

function shapeXml(shape: PptxShape, id: number): string {
  return (
    '<p:sp>' +
    `<p:nvSpPr><p:cNvPr id="${id}" name="Background ${id - 1}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +
    `<p:spPr><a:xfrm><a:off x="${emu(shape.x)}" y="${emu(shape.y)}"/>` +
    `<a:ext cx="${emu(shape.width)}" cy="${emu(shape.height)}"/></a:xfrm>` +
    '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>' +
    `<a:solidFill><a:srgbClr val="${shape.colour}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr>` +
    '<p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US" dirty="0"/></a:p></p:txBody></p:sp>'
  )
}

function slideXml(slide: PptxSlide): string {
  const shapes = slide.shapes ?? []
  return (
    XML_HEADER +
    `<p:sld ${PML_NAMESPACES}><p:cSld>` +
    `<p:bg><p:bgPr><a:solidFill><a:srgbClr val="${slide.background}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>` +
    spTree(
      shapes.map((shape, i) => shapeXml(shape, i + 2)).join('') +
        slide.boxes.map((box, i) => textBoxXml(box, shapes.length + i + 2)).join(''),
    ) +
    '</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>'
  )
}

function hex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
}

/** Windows pitch-and-family byte: variable pitch, plus Swiss (sans) or Roman (serif) from PANOSE. */
function pitchFamily(info: FontInfo): number {
  const serifStyle = info.panose[1] ?? 0
  const sans = serifStyle >= 11 && serifStyle <= 13
  return (sans ? 0x20 : 0x10) | 0x02
}

interface EmbeddedFace {
  info: FontInfo
  style: FontStyle
  part: string
  relId: string
}

function checkColour(colour: Colour) {
  if (!/^[0-9A-Fa-f]{6}$/.test(colour)) throw new Error(`Invalid colour "${colour}"`)
}

export function writePptx(doc: PptxDocument): Uint8Array {
  if (doc.slides.length === 0) throw new Error('A presentation needs at least one slide')
  for (const slide of doc.slides) {
    checkColour(slide.background)
    slide.shapes?.forEach((s) => checkColour(s.colour))
    slide.boxes.forEach((b) => checkColour(b.colour))
  }
  const created = (doc.created ?? new Date()).toISOString().replace(/\.\d{3}Z$/, 'Z')
  const files: Zippable = {}
  const put = (path: string, xml: string) => (files[path] = strToU8(xml))

  // presentation.xml relationships: master, slides, theme, props, then fonts.
  const slideCount = doc.slides.length
  const presRels = [
    { id: 'rId1', type: `${REL}/slideMaster`, target: 'slideMasters/slideMaster1.xml' },
    ...doc.slides.map((_, i) => ({
      id: `rId${i + 2}`,
      type: `${REL}/slide`,
      target: `slides/slide${i + 1}.xml`,
    })),
  ]
  const next = () => `rId${presRels.length + 1}`
  presRels.push({ id: next(), type: `${REL}/theme`, target: 'theme/theme1.xml' })
  presRels.push({ id: next(), type: `${REL}/presProps`, target: 'presProps.xml' })
  presRels.push({ id: next(), type: `${REL}/viewProps`, target: 'viewProps.xml' })
  presRels.push({ id: next(), type: `${REL}/tableStyles`, target: 'tableStyles.xml' })

  const faces: EmbeddedFace[] = []
  // Added to the zip last, so [Content_Types].xml stays the first entry.
  const fontFiles: Zippable = {}
  for (const [i, font] of (doc.fonts ?? []).entries()) {
    const info = readFontInfo(font.data)
    if (!canEmbed(info))
      throw new Error(`The licence of "${info.fullName}" doesn't allow embedding`)
    const part = `fonts/font${i + 1}.fntdata`
    const relId = next()
    presRels.push({ id: relId, type: `${REL}/font`, target: part })
    const data = doc.fontEmbedding === 'eot' ? toEot(font.data, info) : font.data
    fontFiles[`ppt/${part}`] = [data, { level: 0 }]
    faces.push({ info, style: font.style ?? 'regular', part, relId })
  }

  // Group faces by family: one <p:embeddedFont> per family, a slot per style.
  const families = new Map<string, EmbeddedFace[]>()
  for (const face of faces) {
    const list = families.get(face.info.family) ?? []
    if (list.some((f) => f.style === face.style)) {
      throw new Error(`Two "${face.style}" fonts given for "${face.info.family}"`)
    }
    families.set(face.info.family, [...list, face])
  }
  const embeddedFontLst =
    families.size === 0
      ? ''
      : '<p:embeddedFontLst>' +
        [...families]
          .map(([family, list]) => {
            const first = list[0]!.info
            return (
              '<p:embeddedFont>' +
              `<p:font typeface="${esc(family)}" panose="${hex(first.panose)}" pitchFamily="${pitchFamily(first)}" charset="0"/>` +
              FONT_SLOTS.map((style) => list.find((f) => f.style === style))
                .filter((f) => f !== undefined)
                .map((f) => `<p:${f.style} r:id="${f.relId}"/>`)
                .join('') +
              '</p:embeddedFont>'
            )
          })
          .join('') +
        '</p:embeddedFontLst>'

  // Content types and package relationships.
  put(
    '[Content_Types].xml',
    XML_HEADER +
      `<Types xmlns="${NS.types}">` +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      (faces.length > 0
        ? '<Default Extension="fntdata" ContentType="application/x-fontdata"/>'
        : '') +
      `<Override PartName="/ppt/presentation.xml" ContentType="${PML}.presentation.main+xml"/>` +
      `<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${PML}.slideMaster+xml"/>` +
      `<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="${PML}.slideLayout+xml"/>` +
      doc.slides
        .map(
          (_, i) =>
            `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="${PML}.slide+xml"/>`,
        )
        .join('') +
      '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' +
      `<Override PartName="/ppt/presProps.xml" ContentType="${PML}.presProps+xml"/>` +
      `<Override PartName="/ppt/viewProps.xml" ContentType="${PML}.viewProps+xml"/>` +
      `<Override PartName="/ppt/tableStyles.xml" ContentType="${PML}.tableStyles+xml"/>` +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
      '</Types>',
  )
  put(
    '_rels/.rels',
    relsXml([
      { id: 'rId1', type: `${REL}/officeDocument`, target: 'ppt/presentation.xml' },
      {
        id: 'rId2',
        type: 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties',
        target: 'docProps/core.xml',
      },
      { id: 'rId3', type: `${REL}/extended-properties`, target: 'docProps/app.xml' },
    ]),
  )

  // Document properties.
  put(
    'docProps/core.xml',
    XML_HEADER +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
      'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ' +
      'xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      `<dc:title>${esc(doc.title ?? '')}</dc:title><dc:creator>Wall Writing</dc:creator>` +
      `<dcterms:created xsi:type="dcterms:W3CDTF">${created}</dcterms:created>` +
      `<dcterms:modified xsi:type="dcterms:W3CDTF">${created}</dcterms:modified>` +
      '</cp:coreProperties>',
  )
  put(
    'docProps/app.xml',
    XML_HEADER +
      '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">' +
      `<Application>Wall Writing</Application><Slides>${slideCount}</Slides>` +
      '</Properties>',
  )

  // The presentation.
  put(
    'ppt/presentation.xml',
    XML_HEADER +
      `<p:presentation ${PML_NAMESPACES} saveSubsetFonts="0"${faces.length > 0 ? ' embedTrueTypeFonts="1"' : ''}>` +
      `<p:sldMasterIdLst><p:sldMasterId id="${MASTER_ID}" r:id="rId1"/></p:sldMasterIdLst>` +
      '<p:sldIdLst>' +
      doc.slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join('') +
      '</p:sldIdLst>' +
      `<p:sldSz cx="${emu(doc.width)}" cy="${emu(doc.height)}"/>` +
      '<p:notesSz cx="6858000" cy="9144000"/>' +
      embeddedFontLst +
      '</p:presentation>',
  )
  put('ppt/_rels/presentation.xml.rels', relsXml(presRels))

  // Master, layout, theme and properties.
  put('ppt/slideMasters/slideMaster1.xml', slideMasterXml())
  put(
    'ppt/slideMasters/_rels/slideMaster1.xml.rels',
    relsXml([
      { id: 'rId1', type: `${REL}/slideLayout`, target: '../slideLayouts/slideLayout1.xml' },
      { id: 'rId2', type: `${REL}/theme`, target: '../theme/theme1.xml' },
    ]),
  )
  put('ppt/slideLayouts/slideLayout1.xml', slideLayoutXml())
  put(
    'ppt/slideLayouts/_rels/slideLayout1.xml.rels',
    relsXml([
      { id: 'rId1', type: `${REL}/slideMaster`, target: '../slideMasters/slideMaster1.xml' },
    ]),
  )
  put('ppt/theme/theme1.xml', themeXml(doc.slides[0]?.boxes[0]?.font ?? 'Arial'))
  put('ppt/presProps.xml', presPropsXml())
  put('ppt/viewProps.xml', viewPropsXml())
  put('ppt/tableStyles.xml', tableStylesXml())

  // Slides.
  doc.slides.forEach((slide, i) => {
    put(`ppt/slides/slide${i + 1}.xml`, slideXml(slide))
    put(
      `ppt/slides/_rels/slide${i + 1}.xml.rels`,
      relsXml([
        { id: 'rId1', type: `${REL}/slideLayout`, target: '../slideLayouts/slideLayout1.xml' },
      ]),
    )
  })

  Object.assign(files, fontFiles)

  // Fixed timestamps in the zip too, so the same input gives the same bytes.
  return zipSync(files, { level: 6, mtime: doc.created ?? new Date() })
}
