// The PPT milestone's test files (docs/roadmap.md, Phase 1): the same Kannada
// slide with the font embedded in different ways, to open in PowerPoint on
// Windows. Used by the /dev/ppt-test page and `make test-ppts`.

import { writePptx, type FontEmbedding, type PptxSlide } from './writer'

export const FONT_TEST_LINES = ['ಯೇಸು ನನ್ನ ರಕ್ಷಕ', 'ಸ್ತೋತ್ರ ಹಾಡುವೆನು', 'ಕ್ಷ ತ್ರ ಜ್ಞ ಶ್ರೀ ರ್ಯ ಕೃ']

export interface FontTestFile {
  fileName: string
  /** What's inside, also written on the slide. */
  label: string
  bytes: Uint8Array
}

const VARIANTS: { fileName: string; label: string; embedding: FontEmbedding | 'none' }[] = [
  {
    fileName: '1-plain-font.pptx',
    label: 'Test 1: font embedded as a plain font file',
    embedding: 'plain',
  },
  { fileName: '2-eot.pptx', label: 'Test 2: font embedded as EOT', embedding: 'eot' },
  { fileName: '3-no-font.pptx', label: 'Test 3: no font embedded (control)', embedding: 'none' },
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

/** Builds the three test files from a font file (Noto Sans Kannada Regular). */
export function buildFontTestFiles(
  font: Uint8Array,
  fontFamily = 'Noto Sans Kannada',
  created?: Date,
): FontTestFile[] {
  return VARIANTS.map(({ fileName, label, embedding }) => ({
    fileName,
    label,
    bytes: writePptx({
      width: 960,
      height: 540,
      title: `Rock and Scroll font test – ${label}`,
      slides: [slide(fontFamily, label)],
      ...(embedding === 'none' ? {} : { fonts: [{ data: font }], fontEmbedding: embedding }),
      ...(created ? { created } : {}),
    }),
  }))
}
