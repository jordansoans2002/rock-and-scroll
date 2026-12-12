# Audio

**Status: To discuss** (ideas only, not reviewed yet)

Songs with their tune saved, and features where the app listens through the microphone and responds to what's being sung.

## Song tunes

- Mainly for **hymns**.
- A song can have its **tune saved as notes** (the melody written down, not a recording). Which file format, e.g. MIDI, is a tech decision.
- From the saved notes, the app can:
  - **play the tune** on an instrument sound (e.g. piano), so someone who doesn't know it can learn it, e.g. from the song page in the reader. Notes hold the melody only: not a singer's voice, words or style;
  - **show the notes** as written music for musicians;
  - **search by humming** (below).
- A song can also have **links to existing recordings**, e.g. on YouTube.
- Notes are small, so tunes can be included in the apps' offline songbooks without problems.

## Auto-follow

- While presenting, the app **listens to the singer** and **moves to the slide being sung**, then keeps moving with the song.
- If the singer sings a line from **another slide** (e.g. goes back to the chorus, or skips a stanza), the presentation **jumps to that slide**.
- Works at two levels:
  - **song level:** follows along within the current song;
  - **presentation level:** if the singer starts a different song in the presentation, the app moves to that song.

## Search by singing or humming

- The user **sings or hums** part of a song, and the app **finds the song** and opens it **at the matching slide**.

## Maybe later

- **Sung playback:** a computer-generated voice sings the lyrics to the saved tune. How good this sounds in Kannada and Hindi needs checking.

## Dropped

- **Uploaded recordings** of someone singing. Tunes are saved as notes, and links cover existing recordings.

## For the detailed discussion

**Tunes**
- **Entering the notes:** this is the hard part. Typing notes in takes someone who reads music. Options: a note editor, playing a keyboard connected to the computer, or **singing into the app and having it turn the singing into notes** for an editor to correct (the singing itself isn't kept).
- **How notes are shown:** staff notation, sargam (Sa Re Ga), or both. Which one do the church's musicians read?
- **Notes under the lyrics:** showing which syllable goes with which note. Script versions of the same song (Kannada script, English letters) share the syllables; translations usually don't fit the tune.
- **Key:** with the tune saved as notes, changing the song's key can also change the tune ([chords.md](chords.md)).
- **Several tunes per song:** some hymns are sung to more than one tune, and churches differ. Hymnals often give each tune a name and a metre, and any tune with the same metre fits. Can a song have several tunes, each with a name?
- **Shared tunes:** songs in different languages are separate songs even when they share a tune ([songs.md](songs.md)), e.g. "Na Daroonga" and "Bhayapadenu". Should one tune be linked to both?
- **Copyright:** most hymn tunes are old enough to be public domain, so they're free to save. A newer tune is copyrighted just as newer lyrics are. YouTube is different because it pays rights holders under licensing deals; this app has no such deals. The tune often has a different composer and age from the lyrics (e.g. an old tune with a newer translation), so a tune may need its own permission status ([libraries.md](libraries.md#copyright-and-moderation)).
- **Who can add tunes:** editors only, or anyone, with review.

**Listening**
- **Repeated lines:** the chorus, and lines repeated inside a song, appear on several slides. Which one should the app move to?
- **Operator control:** how the operator turns auto-follow on and off, overrides a wrong move, and stops it from moving during a sermon, prayer or announcement.
- **Live display rules:** presenting must never need the internet ([live-display.md](live-display.md#not-depending-on-the-internet)), and nothing on screen should change by accident ([live-display.md](live-display.md#avoiding-accidental-changes-on-screen)). Auto-follow has to fit both.
- **Church conditions:** loud band, congregation singing along, singing in Kannada and Hindi, and the singer changing words or singing out of order.
- **Humming only finds songs with a saved tune.** Singing the words can be matched against the lyrics of every song, so it works even without tunes.
- **Microphone permission and privacy:** what the app listens to, and when.
- **Where it's used:** live display only, or also the reader (follow along while reading) and the presentation builder (find a song to add).
