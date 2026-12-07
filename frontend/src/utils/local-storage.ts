
export const STORAGE_KEYS = {
    PRESENTATION_SETTINGS: "createSongPresentation_presentationSettings",
    DEFAULT_SONG_SETTINGS: "createSongPresentation_defaultSongSettings",
    SONGS: "createSongPresentation_songs",
    VERSION: "createSongPresentation_version"
} as const;

const CURRENT_VERSION = "1.0"

export function loadFromStorage<T>(key: string, defaultValue: T): T {
    try {
        const stored = localStorage.getItem(key);

        if(stored === null)
            return defaultValue;

        const parsed = JSON.parse(stored) as T;

        // Validate that parsed data has the expected shape
        // You could add more sophisticated validation here
        if(parsed && typeof parsed === "object"){
            return parsed
        }

        console.warn(`Invalid data format in localStorage for key: ${key}`);
        return defaultValue;
    } catch (error) {
        if (error instanceof SyntaxError) {
            console.error(`Failed to parse JSON from localStorage key: ${key}`, error);
        } else if(error instanceof Error && error.name === 'SecurityError') {
            console.warn("local storage is not accessible (private browsing?)", error);
        } else {
            console.error("Unexpected error loading from localStorage", error);
        }

        return defaultValue;
    }
}


export function saveToStorage<T>(key: string, value: T): boolean {
    try {
        const serialized = JSON.stringify(value);
        localStorage.setItem(key, serialized);

        localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_VERSION);

        return true;
    } catch (error) {
        if (error instanceof Error) {
            if (error.name === "QuotaExceededError") {
                console.error("localStorage quota exceeded", error);
            } else if (error.name === "SecurityError") {
                console.warn("localStorage not accessible (private browsing?)", error);
            } else {
                console.error("Failed to save to localStorage", error);
            }
        }

        return false;
    }
}


export function isStorageAvailable(): boolean {
    try {
        const testKey = '__storage_test__';
        localStorage.setItem(testKey, 'test');
        localStorage.removeItem(testKey);
        return true
    } catch {
        return false;
    }
}


const isPlainObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Fill stored data into the shape of `defaults`: keys missing from storage get the default,
 * keys with the wrong type (e.g. an old string where an array is expected) are replaced by the default,
 * and keys that no longer exist are dropped. Keeps saved settings working after the shape changes.
 */
export function mergeWithDefaults<T>(defaults: T, stored: unknown): T {
    if (isPlainObject(defaults)) {
        const source = isPlainObject(stored) ? stored : {};
        const result: Record<string, unknown> = {};
        for (const key of Object.keys(defaults)) {
            result[key] = mergeWithDefaults(defaults[key], source[key]);
        }
        return result as T;
    }
    if (Array.isArray(defaults)) {
        return (Array.isArray(stored) ? stored : defaults) as T;
    }
    // Optional fields default to null; accept any primitive stored for them
    if (defaults === null || defaults === undefined) {
        return (stored === undefined || isPlainObject(stored) || Array.isArray(stored) ? defaults : stored) as T;
    }
    return (typeof stored === typeof defaults ? stored : defaults) as T;
}
