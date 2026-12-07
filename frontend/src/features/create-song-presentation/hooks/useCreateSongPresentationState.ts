import { useCallback, useMemo, useState } from "react"
import { getSongOverview, normalizeSongs } from "../types/song"
import { PresentationSettings, Song, SongSettings } from "@rock-and-scroll/shared/types/settings";
import { useResizablePanels } from "./useResizablePanels";
import { DEFAULT_PRESENTATION_SETTINGS, DEFAULT_SONG_SETTINGS } from "@rock-and-scroll/shared/defaults/defaultSettings";
import { usePresentationSettings } from "./usePresentationSettings";
import { mergeWithDefaults, STORAGE_KEYS } from "../../../utils/local-storage";
import { usePersistentState } from "./usePersistantState";
import { useCreatePresentation } from "./useCreatePresentation";
import { usePreviewTrayUI } from "./usePreviewTrayUI";
import { useSettingPanelUI } from "./useSettingPanelUI";
import { useSongEditor } from "./useSongEditor";
import { useSongList } from "./useSongList";
import { useSongSettings } from "./useSongSettings";

const normalizePresentationSettings = (stored: PresentationSettings) =>
    mergeWithDefaults(DEFAULT_PRESENTATION_SETTINGS, stored);
const normalizeSongSettings = (stored: SongSettings) =>
    mergeWithDefaults(DEFAULT_SONG_SETTINGS, stored);

export const useSongPresentationState = () => {
    const [presentationSettings, setPresentationSettings] = usePersistentState<PresentationSettings>(
        STORAGE_KEYS.PRESENTATION_SETTINGS,
        DEFAULT_PRESENTATION_SETTINGS,
        500, //ms
        normalizePresentationSettings,
    );

    const [defaultSongSettings, setDefaultSongSettings] = usePersistentState<SongSettings>(
        STORAGE_KEYS.DEFAULT_SONG_SETTINGS,
        DEFAULT_SONG_SETTINGS,
        500, //ms
        normalizeSongSettings,
    );

    // Songs are saved too, so a refresh doesn't lose typed or pasted lyrics
    const [songs, setSongs] = usePersistentState<Song[]>(
        STORAGE_KEYS.SONGS,
        [],
        500, //ms
        (stored) => normalizeSongs(stored, defaultSongSettings),
    );

    const [selectedSongId, setSelectedSongId] = useState<string>(() => songs[0].id);

    // The song list is never empty (normalizeSongs and handleDeleteSong guarantee it),
    // so fall back to the last song if the selected id is gone
    const selectedSong = useMemo<Song>(
        () => songs.find(s => s.id === selectedSongId) ?? songs[songs.length - 1],
        [songs, selectedSongId]
    );

    const songOverviews = useMemo(() => 
        songs.map(getSongOverview),
        [songs]
    );

    const editSongHandlers = useSongEditor({
        selectedSong,
        setSongs
    });

    const songListHandlers = useSongList({
        songs,
        selectedSong,
        setSongs,
        setSelectedSongId,
        defaultSongSettings,
    });

    const presentationSettingsHandlers = usePresentationSettings({
        setPresentationSettings,
        setDefaultSongSettings,
    });

    const songSettingsHandlers = useSongSettings({
        selectedSong,
        setSongs,
    })

    const {
        createPresentation,
        isCreating,
        error: creationError,
        clearError: clearCreationError,
    } = useCreatePresentation();

    const handleCreatePresentation = useCallback(
        () => createPresentation(songs, presentationSettings),
        [songs, presentationSettings, createPresentation]
    );

    const settingsPanelUI = useSettingPanelUI();
    const panelResizeHandlers = useResizablePanels();

    const previewTrayUI = usePreviewTrayUI();

    

    return {
        songs,
        selectedSongId,
        selectedSong,
        songOverviews,

        presentationSettings,
        defaultSongSettings,

        ...editSongHandlers,
        ...songListHandlers,
        ...presentationSettingsHandlers,
        ...songSettingsHandlers,

        handleCreatePresentation,
        isCreating,
        creationError,
        clearCreationError,

        ...settingsPanelUI,
        ...panelResizeHandlers,

        ...previewTrayUI,
    }
}