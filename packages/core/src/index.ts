export { FORMAT_VERSION, formatVersion } from './version'
export type {
  Song,
  SongbookEntry,
  SongDetails,
  SongSettings,
  VersionTextSettings,
  SongVersion,
  VersionType,
} from './model/song'
export type {
  Presentation,
  PresentationItem,
  PresentationSettings,
  SongItem,
} from './model/presentation'
export {
  CONTINUE_WITHIN_MS,
  RECENT_KEPT,
  continueCandidate,
  copiesToDrop,
  isBlankPresentation,
  presentationTitles,
  readRecoveryCopy,
  type RecoveryCopy,
} from './model/recovery'
export {
  appDefaults,
  canSet,
  LEVELS,
  readSettings,
  SETTING_KEYS,
  SETTINGS,
  type Level,
  type PartialSettings,
  type ReadSettings,
  type SettingKey,
  type Settings,
} from './settings/definition'
export { presetFromFile, presetToFile, type Preset, type PresetFileResult } from './settings/preset'
export {
  levelBelow,
  resolveSettings,
  settingsForItem,
  songLayer,
  type Layers,
  type Resolved,
  type SettingsContext,
} from './settings/resolve'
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
  breakRulesFrom,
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
  fontSizeFor,
  layoutSlide,
  layoutTitleSlide,
  textBackgroundOf,
  type Align,
  type Anchor,
  type BoxRole,
  type TitleDetails,
  type LayoutWarning,
  type PositionStyle,
  type SlideBox,
  type SlideLayout,
  type SlideShape,
  type SlideStyle,
  type Stacking,
  type TextBackground,
  type TitleStyle,
  type VersionLayout,
  type VersionStyle,
} from './slides/layout'
export {
  DEFAULT_LINE_SPACING,
  DEFAULT_SLIDE_STYLE,
  DEFAULT_TITLE_STYLE,
  PT_PER_CM,
  fontForText,
  footerHeight,
  slideStyleFrom,
  titleStyleFrom,
  versionStyleOf,
} from './slides/style'
export {
  checkFit,
  WRAP_SAFETY,
  type FitResult,
  type FitWarning,
  type LineFit,
  type MeasureFont,
  type TextMeasurer,
} from './slides/fit'
export {
  layoutSong,
  type LaidOutSlide,
  type LaidOutSong,
  type SongLayoutOptions,
} from './slides/song'
export {
  writePptx,
  type Colour,
  type FontEmbedding,
  type FontStyle,
  type PptxDocument,
  type PptxFont,
  type PptxShape,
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
