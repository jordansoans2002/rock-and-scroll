import { v4 as uuidv4 } from "uuid"

import { DEFAULT_SONG_SETTINGS } from "@rock-and-scroll/shared/defaults/defaultSettings";
import { Song, SongSettings } from "@rock-and-scroll/shared/types/settings";
import { mergeWithDefaults } from "../../../utils/local-storage";

export type SongOverview = {
    id: string,
    title: string;
    languages: string[];
    orientation: SongSettings["orientation"];
}

export const getSongOverview = (song: Song): SongOverview => {
    const languages = [];
    if(song.lang1)
        languages.push(song.lang1);
    if(song.lang2) 
        languages.push(song.lang2);

    return {
        id: song.id,
        title: song.title || "Untitled",
        languages,
        orientation: song.settings.orientation,
    }
}

export const getBlankSong = (settings?: SongSettings): Song => {    
    return {
        id: `song_${uuidv4()}`,
        title: "",
        lang1: null,
        text1: null,
        lang2: null,
        text2: null,
        settings: settings ?? DEFAULT_SONG_SETTINGS
    }
}

const stringOrNull = (value: unknown): string | null =>
    typeof value === "string" ? value : null;

/**
 * Turn whatever was saved in localStorage into a valid, non-empty song list.
 * Broken entries are dropped and settings are filled in from the defaults.
 */
export const normalizeSongs = (stored: unknown, defaultSettings: SongSettings): Song[] => {
    const songs: Song[] = [];
    if (Array.isArray(stored)) {
        for (const item of stored) {
            if (typeof item !== "object" || item === null) continue;
            const raw = item as Record<string, unknown>;
            songs.push({
                id: typeof raw.id === "string" && raw.id ? raw.id : `song_${uuidv4()}`,
                title: typeof raw.title === "string" ? raw.title : "",
                lang1: stringOrNull(raw.lang1),
                text1: stringOrNull(raw.text1),
                lang2: stringOrNull(raw.lang2),
                text2: stringOrNull(raw.text2),
                settings: mergeWithDefaults(defaultSettings, raw.settings),
            });
        }
    }
    return songs.length > 0 ? songs : [getBlankSong(defaultSettings)];
}
