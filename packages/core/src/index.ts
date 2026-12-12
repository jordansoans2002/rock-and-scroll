export { FORMAT_VERSION, formatVersion } from './version'
export {
  DEFAULT_BREAK_MARKER,
  classifyLine,
  findChords,
  type ChordMatch,
  type LineInfo,
} from './lyrics/lines'
export {
  writePptx,
  type Colour,
  type FontEmbedding,
  type FontStyle,
  type PptxDocument,
  type PptxFont,
  type PptxSlide,
  type PptxTextBox,
} from './pptx/writer'
export { canEmbed, readFontInfo, renameFont, toEot, type FontInfo } from './pptx/font'
export {
  buildFontTestFiles,
  FONT_TEST_FAMILY,
  FONT_TEST_LINES,
  type FontTestFile,
} from './pptx/font-test-files'
