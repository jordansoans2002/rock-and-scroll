import DropdownTextInput from "../../InputComponents/DropdownTextInput/DropdownTextInput";
import LyricsInput from "../LyricsInput/LyricsInput";

import styles from "./SongInput.module.css"
import type { SongInputProps } from "./SongInput.types";

const LANGUAGE_SUGGESTIONS = ["English", "Hindi"];

export default function SongInput({
    song,
    onTitleChange,
    onLanguage1Change,
    onLyrics1Change,
    onLanguage2Change,
    onLyrics2Change,
    onAddSong,
}: SongInputProps) {
    
    
    return (
        <div className={styles.songInputWrapper}>
            <div className={styles.titleInputWrapper}>
                <DropdownTextInput
                    placeholder="Song title"
                    suggestions={[]}
                    value={song.title}
                    onChange={onTitleChange}
                    className={styles.dropdownInput} />
                <button
                    onClick={onAddSong}
                    className={styles.addSongButton}>
                    Add song
                </button>
            </div>

            <div className={styles.lyricsContainer}>
                <LyricsInput 
                    language={song.lang1 || ""}
                    onLanguageChange={onLanguage1Change}
                    languageSuggestions={LANGUAGE_SUGGESTIONS}
                    lyrics={song.text1 || ""}
                    onLyricsChange={onLyrics1Change} />

                <LyricsInput 
                    language={song.lang2 || ""}
                    onLanguageChange={onLanguage2Change}
                    languageSuggestions={LANGUAGE_SUGGESTIONS}
                    lyrics={song.text2 || ""}
                    onLyricsChange={onLyrics2Change} />
            </div>
        </div>
    )
}