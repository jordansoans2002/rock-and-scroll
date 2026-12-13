export { FORMAT_VERSION, formatVersion } from './version'
export type {
  Song,
  SongbookEntry,
  SongDetails,
  SongSettings,
  SongVersion,
  VersionType,
} from './model/song'
export type { Presentation, PresentationItem, SongItem } from './model/presentation'
export {
  DEFAULT_BREAK_MARKER,
  classifyLine,
  findChords,
  removeChords,
  type ChordMatch,
  type LineInfo,
} from './lyrics/lines'
export { detectSections, type DetectResult } from './lyrics/detect'
export {
  breakRulesOf,
  DEFAULT_BREAK_RULES,
  splitLyrics,
  type BreakRules,
  type LyricsSection,
  type LyricsSlide,
} from './lyrics/slides'
export {
  parseStanzas,
  songSlides,
  songSlidesOf,
  type SongSlide,
  type SongSlides,
  type SongSlidesInput,
  type SongSlideWarning,
  type SongWarning,
  type StanzaSelection,
} from './lyrics/sequence'
export {
  detectScript,
  isVersionNameTaken,
  languagesOf,
  nameForType,
  suggestVersionName,
  uniqueVersionName,
  versionNameFor,
  type Script,
  type VersionNameOptions,
  type VersionNameSuggestion,
} from './lyrics/version-name'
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
