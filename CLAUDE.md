# Pocket apps

Four standalone web apps served by GitHub Pages from the `gh-pages` branch (kept identical to `main`):
https://claudekyoyzo1214.github.io/pocket-apps/

- `featherweight/` video shrinker, `paperclip/` PDF toolkit, `wax/` music player, `longlist/` media tracker.
- Each app is one self-contained `index.html` plus `manifest.webmanifest`, `sw.js` and icons, installed on iPhone with Safari > Share > Add to Home Screen.

## How to change an app

1. Edit the source in `src/apps/<app>/index.html` (Longlist: edit `src/apps/longlist/src/*` then run `node src/apps/longlist/build.js`).
2. Run `node src/build.js`. It writes the published folders at the repo root, adding the home-screen tags, a `window.claude` shim for saving files, and the service worker.
3. Commit, then push to both branches: `git push origin main && git push origin main:gh-pages`.

## Rules the owner asked for

- Everything stays on the user's own device. No accounts, no ads, no shared data between people. The one exception, asked for by the owner on 2026-12-08, is Wax's "Share between devices" (next rule).
- Wax "Share between devices" (Settings, off until turned on): the list of saved online songs, with each song's remembered video id, is kept in the owner's own free Firebase Realtime Database (Google project `nightjar-sync`, `https://nightjar-sync-default-rtdb.firebaseio.com`, plain REST, no sign-in). The first device makes a random 12-character code; every device given that code reads and writes `/lib/<code>`. The database rules allow reading and writing only at `/lib/<12-character code>` and nothing can be listed, so the code is the only key: never log it or put it in the repo. Each song carries its last-changed time `m` and the newest change wins; a removed song leaves `{x:1,m}`. Music files the person added themselves and the YouTube key are never uploaded; the key is pasted on each device by hand. It syncs on open, when the app comes back into view, 1.5 seconds after a change, and checks every 30 seconds.
- Wax's online features (`window.STANDALONE`) use the iTunes Search API over JSONP for the catalogue and 30-second previews, the Audius API for free full songs, and the Internet Archive (only its `netlabels` and `etree` collections) for free albums. Do not add sources that strip ads from or scrape other streaming services.
- Wax plays full-length catalogue songs only through the official YouTube embedded player, which must stay visible with its ads and branding untouched: full size on the Now Playing screen, and as a small live picture in the bottom bar everywhere else (the owner asked for a slim, Spotify-style bar). Never hide it or pull audio out of YouTube or any other service. Ads are never blocked or stripped. The owner has YouTube Premium: keep the player on the normal `youtube.com` host (not `youtube-nocookie.com`, which ignores sign-in), and keep the "Open in YouTube Music" button on Now Playing, which hands the exact song to their own app where Premium applies. Wax never asks for or stores a Google sign-in.
- A song's video is looked up in this order: the on-device memory (`wax.yt`), then Wikidata (free, no limit, knows many well-known songs; entries from it are stored with a `w:` prefix), then the YouTube Data API with the owner's own key (pasted in Settings, kept on the device as `wax.ytkey`; Google allows about 100 of these searches a day and that cap cannot be lifted). Without a match, or when a video cannot be embedded, it falls back to the 30-second preview.
- Search makes one iTunes call per search (the limit is about 20 a minute), runs while the person types, ranks the best matches first and drops repeats (`rank`). The Artists, Albums and Free tabs fetch their extras only when opened. Apple's catalogue sometimes fails for several seconds at a time (502 errors), so every catalogue request is retried by `jsonp` for up to about 25 seconds before the person sees an error.
- Wax keeps one entry per song (owner asked 2026-12-08). Two entries are the same song when they are the same kind (both catalogue songs, or both the person's own files) with the same artist and title, ignoring capitals, accents and punctuation; own files must also run within 2 seconds of each other. `twin` blocks a repeat when a song is liked or a file is added, and `dedupe` folds existing repeats into one on start and after a sync. In `dedupe` the smallest id always wins so shared devices agree. A catalogue song and an own file of the same song are both kept, because files do not travel between devices.
- When the service worker logic changes, bump the cache name `C` in `src/build.js`.

## Wax (the music player; replaced Nightjar on 2026-12-14)

- The owner asked for Nightjar to be removed and replaced. `nightjar/` is now only a redirect to `wax/` written by `src/build.js`; do not put an app back there. On first open Wax carries over the old player's saved songs, files and settings from the same browser (`moveIn`) and clears the old copy.
- Three sources, and only these: the owner's own files; free music (Audius streams, and Internet Archive albums from the `netlabels` and `etree` collections); and catalogue songs through the official YouTube player (rules above).
- Downloads (`download`, `canKeep`): only free songs whose source allows it are stored on the device (every Internet Archive track from those two collections; an Audius track only when its artist marked it downloadable). A song that plays through YouTube is never downloaded. The owner asked on 2026-12-14 for every song in existence to be downloaded into the app; that was refused. Do not add a way to bulk-download or bundle other people's music.
- Playlists live on the device only (`wax.lists`) and are not shared between devices. Adding a song to a playlist also saves it to the library.
- Look: deep petrol with one butter-yellow accent; Fraunces for headings, Figtree for everything else. The turntable on the Now Playing screen is the one showpiece. "Live colours" tints the accent from the playing song's cover. Keep it calm and compact; the owner dislikes flashy.
- The sharing database is still the Google project `nightjar-sync` (the name cannot be changed); Wax uses the same `/lib/<code>` list, so a code made in the old player still works.
