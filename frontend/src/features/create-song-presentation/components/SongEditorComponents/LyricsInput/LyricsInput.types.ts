export interface LyricsInputProps {
    language?: string;
    onLanguageChange: (value: string) => void;
    languageSuggestions: string[];

    lyrics?: string;
    onLyricsChange: (value: string) => void;

    // Optional: buttons are only shown for the actions that are provided
    onSave?: () => void;
    onReset?: () => void;
    onUploadFile?: () => void;
}