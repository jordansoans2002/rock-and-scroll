import React, { useEffect, useRef, useState } from "react";
import { loadFromStorage, saveToStorage } from "../../../utils/local-storage";


/**
 * useState that is loaded from localStorage and saved back (debounced).
 * `normalize` repairs whatever was stored (old shapes, missing fields) before it is used.
 */
export function usePersistentState<T>(
    storageKey: string,
    defaultValue: T,
    debounceMs: number = 500,
    normalize?: (stored: T) => T,
): [T, React.Dispatch<React.SetStateAction<T>>] {

    const [state, setState] = useState<T>(
        () => {
            const stored = loadFromStorage(storageKey, defaultValue);
            return normalize ? normalize(stored) : stored;
        }
    );

    const latestStateRef = useRef(state);
    latestStateRef.current = state;

    // Debounced save on change
    useEffect(() => {
        const timer = setTimeout(() => {
            const success = saveToStorage(storageKey, state);

            if(!success) {
                console.warn(`Failed to save ${storageKey} to localStorage`);
            }
        }, debounceMs);

        return () => clearTimeout(timer);
    }, [state, storageKey, debounceMs]);

    // Flush the latest value on unmount and when the tab is closed, so a pending debounce isn't lost
    useEffect(() => {
        const flush = () => saveToStorage(storageKey, latestStateRef.current);
        window.addEventListener("beforeunload", flush);
        return () => {
            window.removeEventListener("beforeunload", flush);
            flush();
        };
    }, [storageKey]);

    return [state, setState];
}
