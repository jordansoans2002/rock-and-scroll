import { PresentationSettings, Song } from "@rock-and-scroll/shared/types/settings";
import ButtonBar, { ButtonConfig } from "../../ButtonBar/ButtonBar"
import styles from "./PreviewTray.module.css"
import { splitLyrics } from "@rock-and-scroll/shared/utils/separateIntoSlides";
import SlidePreview from "../SlidePreview/SlidePreview";
import { arrangeLyricsSlide, arrangeTitleSlide } from "@rock-and-scroll/shared/utils/arrangeInSlide";

interface PreviewTrayProps {
    presentationSettings: PresentationSettings;
    song: Song;
    minimizePreview: () => void;
}

export default function PreviewTray({
    presentationSettings,
    song,
    minimizePreview,
}: PreviewTrayProps) {
    const minimize: ButtonConfig = {
        icon: <svg
            width={16}
            height={16}
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true">
            <line x1="3" y1="13" x2="13" y2="13" stroke={"currentColor"} strokeWidth={2} strokeLinecap="round" />
        </svg>,
        onClick: minimizePreview,
        className: styles.minimizeButton
    }

    // Same rules as the generated PPTX: a title slide, then one slide per chunk,
    // with the layout worked out per slide (a slide with only one language uses the full width)
    let slideText: { text1: string | null; text2: string | null }[] = [];
    let splitError: string | null = null;
    try {
        slideText = splitLyrics(song);
    } catch (error) {
        splitError = error instanceof Error ? error.message : "Could not split the lyrics into slides";
    }
    const background = song.settings.background.color;
    const titleTextbox = arrangeTitleSlide(presentationSettings.titleStyle);

    return (
        <div className={styles.tray}>
            <div className={styles.titleBar}>
                <span className={styles.title}>{"Song Preview"}</span>
                <div className={styles.titleBarActions}>
                    <ButtonBar orientation="horizontal" endGroup={[minimize]} />
                </div>
            </div>

            <div className={styles.previewSlides}>
                {splitError ? (
                    <p className={styles.error} role="alert">{splitError}</p>
                ) : (<>
                    <SlidePreview
                        presentationSettings={presentationSettings}
                        background={background}
                        text1={song.title || "Untitled"}
                        textbox1={titleTextbox}
                        text2={null}
                        textbox2={null} />

                    {slideText.map((text, index) => {
                        const textboxes = arrangeLyricsSlide(
                            presentationSettings.slideRatio,
                            song.settings.orientation,
                            song.settings.padding,
                            presentationSettings.unit,
                            !!text.text1,
                            song.settings.text1Style,
                            !!text.text2,
                            song.settings.text2Style,
                        );
                        return (
                            <SlidePreview
                                key={index}
                                presentationSettings={presentationSettings}
                                background={background}
                                text1={text.text1}
                                textbox1={textboxes.textbox1}
                                text2={text.text2}
                                textbox2={textboxes.textbox2} />
                        );
                    })}
                </>)}
            </div>
        </div>
    )
}