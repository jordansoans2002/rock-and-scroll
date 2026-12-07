# Libraries, accounts and access

**Status: Decided**

## Library types

| Library | Who reads it | Who edits it | Sign-in |
|---|---|---|---|
| **App library** | Everyone | The app's team (editors) | Only to edit |
| **Church library** | Members, or everyone if public | Its editors | Only to edit, or to read a private one |
| **Device library** | Whoever has the folder | The user, in supported browsers | Never |

- Every library works the same way. The app library is just a public library run by the app's team.
- Any signed-in user can create a church library.

## Sign-in

- **Google sign-in** and **email code** (a one-time code sent by email; no passwords).
- Access is given by **adding a person's email address** to a library. Signing in with that address gives access.

## Roles (per library)

| Role | Can |
|---|---|
| **Owner** | Everything an editor can. Is the person who created the library, and can't be removed by others. |
| **Editor** | Edit songs, songbooks, tags and presets; add or remove members; everything a presenter can |
| **Presenter** | Create, edit and save the library's **presentations** ([presentations.md](presentations.md#saved-presentations)); can't edit songs. E.g. a worship leader or operator. |
| **Viewer** | Read a private library |

**Platform admins** (the app's own admins) can remove any library or song, which is needed for takedowns.

## Visibility, discovery and search

- Each library is **private** (members only) or **public** (anyone with the link, no sign-in).
- There's **no public directory** of libraries. A public library is reached by its **link**, which churches can share, e.g. as a QR code.
- Signed-in users see the libraries they belong to.
- **Search covers the app library by default.** When the user selects a library, search covers that library.

## Songbooks

- A songbook is a named group of songs inside a library, like a printed hymnal, e.g. "Kannada Hymns", "English Hymns", "Hindi Songs".
- **Editors create songbooks** in their library, with:
  - a **name**;
  - an optional **short code**, e.g. "KH".
- In the song editor, a song is **added to one or more songbooks**, with an optional **number** in each. A song can have different numbers in different songbooks.
- **Numbers can include letters**, e.g. "112a".

**Searching by number**

```
Search: 112
  KH 112  Bhayapadenu          (Kannada Hymns)
  EH 112  Amazing Grace        (English Hymns)
  …then songs with "112" in their titles or lyrics

Search: KH 112
  KH 112  Bhayapadenu          (Kannada Hymns)

Browsing "Kannada Hymns":
  [Go to number: 112]
  110  …
  111  …
  112  Bhayapadenu
```

- A **number alone** lists the song with that number in **every songbook**, first.
- **Code + number** ("KH 112") goes straight to that song.
- **Inside a songbook**, songs are sorted by number, with a "go to number" box.

## Device library

- The user picks a **folder** on their device (e.g. in Downloads) as their library.
- Each song is a **human-readable file**, so it can be read or fixed in a text editor without the app.
- The folder also holds the library's **presets** ([settings.md](settings.md)).
- The user can **download** songs, or whole songbooks, from the app library or a church library into the folder.
- With the device library selected, the user sees and edits **only their own copies**.
- **No syncing.** Nothing is uploaded or merged.
- **Editing** works on computers in Chrome and Edge. Other browsers and phones can **view** a device library but not save changes to it. The desktop app has no such limit ([desktop-and-phone.md](desktop-and-phone.md)).
- Anyone can create one, with no sign-in.

## Offline use

- The web app can be **installed** (added to the computer or home screen), so it opens without internet after the first visit.
- Offline songs come from the **device library**.
- The latest presentation is kept on the device temporarily ([presentations.md](presentations.md)).
- No offline editing of shared libraries, and no syncing.

## Copying songs

- Copying a song into another library creates an **independent copy**.
- The copy records where it came from. This is information only: there are no "original was updated" notifications.

## Song history

- Each save in a shared library **keeps the previous copy**. Editors can see earlier copies (who saved, when) and **restore** one.
- **Deleted songs** can be recovered for a period (e.g. 30 days).
- Deliberately simple: no comparison, no merging. A limited number of copies is kept per song (e.g. the last 20).
- Not needed for device libraries.

## Copyright and moderation

- **Permission status** on each song: *public domain*, *permission obtained*, *unknown* ([songs.md](songs.md#details)). Visible to editors only.
- **Takedown email** published in the app. Songs with valid requests are **removed**, not hidden. Takedowns go to platform admins.
- **"Report this song"** link on every song. Reports go to the library's editors.
- **"Needs review"** status when a song is reported or an editor requests a review. Editors see a list of songs needing review.
- Songs show lyricist, composer and copyright when known.
- The terms of use say each library's owners are responsible for what they publish.
- Background on the legal routes (not legal advice):
  - public-domain hymns are free to publish;
  - written permission from the writer or publisher is usually enough;
  - licensing companies (LyricFind, Musixmatch) suit large platforms;
  - a church's CCLI licence covers projecting in its own services, not public display.

## Who can do what without signing in

They can:
- read the app library, and any public library they have a link to;
- build, display and export presentations, including editing lyrics for that presentation;
- create and edit a device library.

They can't:
- save to the app library or a church library;
- read private libraries.

## The app team

- The app owner gives trusted people **editor** access to the app library, to add and edit songs.

## Later

- Church library users can **suggest a song** to the app library, for an editor to approve.
- Shared presets per church are already covered by library presets ([settings.md](settings.md)).

## Dropped

- Google Drive as library storage. Libraries use the app's own storage, and Google is used only for sign-in.
- Draft status for songs (replaced by "needs review").
- A public directory or search across all libraries.
