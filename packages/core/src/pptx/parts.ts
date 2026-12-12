// Fixed parts every generated presentation contains: one theme, one slide
// master and one blank layout. Slides draw everything themselves, so these
// hold only what PowerPoint requires.

import { esc, NS, PML_NAMESPACES, XML_HEADER } from './xml'

/** An empty shape tree: the group header every slide, layout and master starts with. */
export function spTree(shapes = ''): string {
  return (
    '<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>' +
    '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>' +
    '<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>' +
    shapes +
    '</p:spTree>'
  )
}

const COLOURS: [string, string][] = [
  ['dk1', '000000'],
  ['lt1', 'FFFFFF'],
  ['dk2', '1F2937'],
  ['lt2', 'E5E7EB'],
  ['accent1', '2563EB'],
  ['accent2', 'DC2626'],
  ['accent3', '16A34A'],
  ['accent4', 'CA8A04'],
  ['accent5', '9333EA'],
  ['accent6', '0891B2'],
  ['hlink', '2563EB'],
  ['folHlink', '7C3AED'],
]

export function themeXml(fontFace: string): string {
  const font = `<a:latin typeface="${esc(fontFace)}"/><a:ea typeface=""/><a:cs typeface=""/>`
  const fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'
  const line = `<a:ln w="6350">${fill}</a:ln>`
  const effect = '<a:effectStyle><a:effectLst/></a:effectStyle>'
  return (
    XML_HEADER +
    `<a:theme xmlns:a="${NS.a}" name="Rock and Scroll"><a:themeElements>` +
    '<a:clrScheme name="Rock and Scroll">' +
    COLOURS.map(([n, v]) => `<a:${n}><a:srgbClr val="${v}"/></a:${n}>`).join('') +
    '</a:clrScheme>' +
    `<a:fontScheme name="Rock and Scroll"><a:majorFont>${font}</a:majorFont><a:minorFont>${font}</a:minorFont></a:fontScheme>` +
    '<a:fmtScheme name="Rock and Scroll">' +
    `<a:fillStyleLst>${fill}${fill}${fill}</a:fillStyleLst>` +
    `<a:lnStyleLst>${line}${line}${line}</a:lnStyleLst>` +
    `<a:effectStyleLst>${effect}${effect}${effect}</a:effectStyleLst>` +
    `<a:bgFillStyleLst>${fill}${fill}${fill}</a:bgFillStyleLst>` +
    '</a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>'
  )
}

/** Slide master id; layout ids follow it. Both must be at least 2^31. */
export const MASTER_ID = 2147483648

export function slideMasterXml(): string {
  const clrMap =
    'bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" ' +
    'accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"'
  const level = (size: number) => `<a:lvl1pPr><a:defRPr sz="${size}"/></a:lvl1pPr>`
  return (
    XML_HEADER +
    `<p:sldMaster ${PML_NAMESPACES}>` +
    `<p:cSld>${spTree()}</p:cSld>` +
    `<p:clrMap ${clrMap}/>` +
    `<p:sldLayoutIdLst><p:sldLayoutId id="${MASTER_ID + 1}" r:id="rId1"/></p:sldLayoutIdLst>` +
    '<p:txStyles>' +
    `<p:titleStyle>${level(4400)}</p:titleStyle>` +
    `<p:bodyStyle>${level(2800)}</p:bodyStyle>` +
    `<p:otherStyle>${level(1800)}</p:otherStyle>` +
    '</p:txStyles></p:sldMaster>'
  )
}

export function slideLayoutXml(): string {
  return (
    XML_HEADER +
    `<p:sldLayout ${PML_NAMESPACES} type="blank" preserve="1">` +
    `<p:cSld name="Blank">${spTree()}</p:cSld>` +
    '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>'
  )
}

export function presPropsXml(): string {
  return XML_HEADER + `<p:presentationPr ${PML_NAMESPACES}/>`
}

export function viewPropsXml(): string {
  return XML_HEADER + `<p:viewPr ${PML_NAMESPACES}/>`
}

export function tableStylesXml(): string {
  // The default table style id PowerPoint itself writes ("Medium Style 2 - Accent 1").
  return (
    XML_HEADER + `<a:tblStyleLst xmlns:a="${NS.a}" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>`
  )
}
