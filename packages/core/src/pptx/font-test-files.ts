// The PPT milestone's test files (docs/roadmap.md, Phase 1): the same Kannada
// slide with the font embedded in different ways, to open in PowerPoint on
// Windows. Used by the /dev/ppt-test page and `make test-ppts`.
//
// Round 3: EOT works (docs/tech/fonts.md). This round compares the font
// embedded under its real name with a copy renamed to a family no PC or Office
// font service has, plus a control with no font.

import { readFontInfo, renameFont } from './font'
import { writePptx, type FontEmbedding, type PptxSlide } from './writer'

/** The test copy's family name. Noto's licence (OFL) has no reserved names, so renaming is allowed. */
export const FONT_TEST_FAMILY = 'RnS Test Kannada'

export const FONT_TEST_LINES = ['ಯೇಸು ನನ್ನ ರಕ್ಷಕ', 'ಸ್ತೋತ್ರ ಹಾಡುವೆನು', 'ಕ್ಷ ತ್ರ ಜ್ಞ ಶ್ರೀ ರ್ಯ ಕೃ']

export interface FontTestFile {
  fileName: string
  /** What's inside, also written on the slide. */
  label: string
  bytes: Uint8Array
}

interface Variant {
  fileName: string
  label: string
  embedding: FontEmbedding | 'none'
  /** Embed and use the font under the test name instead of its real one. */
  renamed: boolean
}

const VARIANTS: Variant[] = [
  {
    fileName: 'r3-1-eot-renamed.pptx',
    label: `Round 3, test 1: EOT, renamed to ${FONT_TEST_FAMILY}`,
    embedding: 'eot',
    renamed: true,
  },
  {
    fileName: 'r3-2-eot-real-name.pptx',
    label: 'Round 3, test 2: EOT, real name',
    embedding: 'eot',
    renamed: false,
  },
  {
    fileName: 'r3-3-no-font.pptx',
    label: 'Round 3, test 3: no font embedded (control)',
    embedding: 'none',
    renamed: false,
  },
]

function slide(fontFamily: string, label: string): PptxSlide {
  return {
    background: '000000',
    boxes: [
      {
        x: 48,
        y: 48,
        width: 864,
        height: 380,
        paragraphs: FONT_TEST_LINES,
        font: fontFamily,
        size: 54,
        lineSpacing: 84,
        colour: 'FFFFFF',
        lang: 'kn-IN',
      },
      {
        x: 48,
        y: 456,
        width: 864,
        height: 36,
        paragraphs: [label],
        font: 'Arial',
        size: 16,
        lineSpacing: 24,
        colour: 'A3A3A3',
        lang: 'en-US',
      },
    ],
  }
}

/** Builds the test files from a font file (Noto Sans Kannada Regular). */
export function buildFontTestFiles(font: Uint8Array, created?: Date): FontTestFile[] {
  const realFamily = readFontInfo(font).family
  const renamedFont = renameFont(font, FONT_TEST_FAMILY)
  return VARIANTS.map(({ fileName, label, embedding, renamed }) => ({
    fileName,
    label,
    bytes: writePptx({
      width: 960,
      height: 540,
      title: `Rock and Scroll font test – ${label}`,
      slides: [slide(renamed ? FONT_TEST_FAMILY : realFamily, label)],
      ...(embedding === 'none'
        ? {}
        : { fonts: [{ data: renamed ? renamedFont : font }], fontEmbedding: embedding }),
      ...(created ? { created } : {}),
    }),
  }))
}
