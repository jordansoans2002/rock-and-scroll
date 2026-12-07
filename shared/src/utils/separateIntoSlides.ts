import { limits } from "../config";
import { UserInputError } from "../errors";
import { SEPARATION_MODES, Song } from "../types/settings";

type SlideText = { text1: string | null; text2: string | null };

export function splitLyrics(song: Song): SlideText[] {
    const { separation } = song.settings;
    const mode = separation.separationMode;
    const stanzas = splitByStanzas(song.text1, song.text2, song.settings.stanzas)
    const slides: SlideText[] = []

    for (const stanza of stanzas) {
        // Step 1: split into sections by blank lines or by symbol (if the mode asks for it)
        let parts: SlideText[] = [stanza];
        if (mode.includes(SEPARATION_MODES.blankLines)) {
            parts = splitByBlankLines(stanza.text1, stanza.text2, separation.blankLines ?? 2);
        } else if (mode.includes(SEPARATION_MODES.symbol)) {
            parts = splitBySymbol(stanza.text1, stanza.text2, separation.symbol ?? ";");
        }

        // Step 2: further split each section into chunks of N lines (combined modes chain here)
        if (mode.includes(SEPARATION_MODES.linesPerSlide)) {
            parts = parts.flatMap((part) =>
                splitByLinesPerSlide(part.text1, part.text2, separation.lines ?? 1)
            );
        }

        slides.push(...parts.filter((part) => !isEmptySlide(part)));
    }

    if (slides.length > limits.maxSlidesPerSong) {
        throw new UserInputError(`Song "${song.title || "Untitled"}" splits into ${slides.length} slides. The maximum is ${limits.maxSlidesPerSong} per song; adjust its separation settings.`);
    }

    return slides;
}

function isEmptySlide(slide: SlideText): boolean {
    return !slide.text1?.trim() && !slide.text2?.trim();
}

export function splitByStanzas(text1: string | null, text2: string | null, stanzas: Array<Number>) {
    if (stanzas.length == 0) {
      return [{ text1, text2 }]
    }
    return [{ text1, text2 }]
  }

// helper: split by N consecutive blank lines (tolerant of spaces/tabs)
export function splitByBlankLines(
    text1: string | null, text2: string | null, n: number
): { text1: string|null; text2: string|null }[] {
    // build a regex that matches n or more blank lines (blank lines may contain spaces/tabs)
    // we split on the boundary between groups, so use lookahead to preserve behavior
    const re = new RegExp(`(?:\\r?\\n[ \\t]*){${n+1},}`, "g");
    return split({text1, text2}, re);
}

// helper: split by symbol
export function splitBySymbol(
    text1: string|null, text2: string|null, symbolStr: string
): { text1: string|null; text2: string|null }[] {
    const escaped = symbolStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(escaped, "g");
    return split({text1, text2}, re);
}

// helper: chunk by linesPerSlide (preserve original line breaks inside chunks)
export function splitByLinesPerSlide(
    text1: string|null, text2: string|null, linesCount: number
): { text1: string|null; text2: string|null }[] {

    const re = /\r?\n/;

    const lines1 = text1 ? text1.split(re) : [];
    const lines2 = text2 ? text2.split(re) : [];

    const out: { text1: string|null; text2: string|null }[] = [];
    const maxChunks = Math.ceil(Math.max(lines1.length, lines2.length) / linesCount);

    for (let i=0; i < maxChunks; i++) {
        const start = i * linesCount;
        const end = start + linesCount;

        const chunk1 = lines1.slice(start, end).join("\n");
        const chunk2 = lines2.slice(start, end).join("\n");
        out.push({
            text1: chunk1.length > 0 ? chunk1 : null,
            text2: chunk2.length > 0 ? chunk2 : null,
        });
    }
    return out;
}

function split(text: {text1: string|null; text2: string|null}, regex: RegExp) {
    const parts1 = text.text1 != null ? trimEmptyEnds(text.text1.split(regex)) : null;
    const parts2 = text.text2 != null ? trimEmptyEnds(text.text2.split(regex)) : null;
    const maxParts = Math.max(parts1?.length ?? 0, parts2?.length ?? 0);

    const out: { text1: string|null; text2: string|null }[] = [];
    for (let i=0; i < maxParts; i++) {
        out.push({
            text1: parts1 ? (parts1[i] ?? "").trim() : null,
            text2: parts2 ? (parts2[i] ?? "").trim() : null,
        })
    }

    return out;
}

// Drop empty pieces at the start and end only (caused by a leading/trailing separator).
// Empty pieces in the middle are kept so the two languages stay aligned by index.
function trimEmptyEnds(parts: string[]): string[] {
    let start = 0;
    let end = parts.length;
    while (start < end && parts[start].trim() === "") start++;
    while (end > start && parts[end - 1].trim() === "") end--;
    return parts.slice(start, end);
}
