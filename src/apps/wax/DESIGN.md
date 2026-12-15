# Wax: how it looks

Read this before changing anything a person sees in Wax.

## The feeling

A late-night record bar. Near-black, and the colour comes from the music: the cover of whatever is playing
glows, blurred, behind the whole app and tints the accent. The owner called the first version boring and asked
for it to "pop", but dislikes flashy pink-and-white. So: bold shapes and big type, rich colour from covers,
nothing blinking.

## Colour (tokens in the `<style>` block; never write a colour in the script)

| Token | Value | Used for |
|---|---|---|
| `--bg`, `--side` | `#0b0d12`, `#080a0e` | the page, the bar's base |
| `--surface`, `--raise` | `#141821`, `#1d2330` | cards and boxes, the dock |
| `--ink`, `--muted`, `--faint` | `#f3f1ea`, `#a3a9b8`, `#6a7184` | words |
| `--accent` | `#ffd23f` sunny yellow, replaced by the cover's colour when "Live colours" is on | play, what is on, the current tab |
| `--c1`, `--c2`, `--c3` | coral `#ff7a66`, teal `#39d5c1`, iris `#9d8cff` | the shelf tiles only (Liked, Downloads, playlists) |

Four more colour sets (Clay, Moss, Dusk, Paper) swap the same tokens. Check Paper (light) when adding anything.

## Type

- **Syne**, weight 700 to 800, tight tracking, for headings and the song title: big and heavy on purpose.
- **Figtree** for everything else. Sentence case. No all-capitals labels.

## The showpieces (do not add more)

1. **The turntable** on the player screen: spinning record, cover on the label, tonearm that swings in.
2. **The record sliding out of its sleeve** on the home screen spotlight.
3. **The glow**: `#amb` behind the app and `.npamb` behind the player, both the blurred cover.
4. **Dancing bars** on the row of the song that is playing.

## The bottom bar

On a phone the player and the five places (Home, Search, Free, Library, Settings) sit in one floating rounded
bar. The player row has previous, play and next. On a wide screen the places go down the left and the player
floats at the bottom. Settings is a place in the bar, not a gear in the corner.

## Phones are compact (owner asked 2026-12-15)

The owner compared Wax with Spotify and ZYX on an iPhone and called Wax "very big and very clustered". Under 600px wide
(the last `@media (max-width:599px)` block) everything is denser: page heading 21px, section headings 16px, shortcut tiles
46px tall in two columns, three covers across (104px) with one-line titles, 40px song rows (about twelve on a screen),
a 46px tab bar and a slim player row. A new person sees four shortcut tiles on Home, not an explainer box.
Keep tap targets at 36px or more. Big heavy type stays for the player screen and wide screens only.

## Two formats, one app (owner asked 2026-12-15)

The owner compared the computer page with Spotify and called Wax "so bland"; they want two formats that share content:
a **computer format** (900px and wider) and a **phone format** (everything narrower, any phone). New content goes into
both, each in its own shape; never ship a phone layout to computers or the other way round.

Computer home (`viewHome`, the `min-width:900px` block): a wide page (1280px). Top row is the greeting and an
"What do you want to play?" search pill. Then **the shop window**: one big banner for the featured record (playing, else
last played, else number one on the chart) with its cover blurred behind it, the record sliding out, a 46px title and a
Play pill. Then shortcut tiles, then two columns: covers in a six-across grid on the left; on the right "Pick a mood"
(eight coloured tiles, each mood has its own hue from `HUES`) and "The chart" (top ten, numbered because it is a real
ranking). The left bar also lists the library and playlists. When nothing plays, the glow uses the featured cover.

Phone home: same pieces, compact. Small banner, two-across tiles, moods as a row of chips, covers in a sideways strip;
the numbered chart and the search pill are left out because the strip and the Search tab already do those jobs.

## Words

Plain and short. A button says what happens ("Download album", "Make playlist"). Empty places say what to do next.

## Do not

- Do not bring back "Share between devices" or the "Where the music comes from" box; the owner asked for both to go.
- Do not hide or restyle the YouTube player (see the repo's CLAUDE.md).
- Do not add gradients on text, neon outlines or a second accent on the same screen.

## Settings (rebuilt 2026-12-15)

Thirteen sections, in this order: Explicit content, Language, Autoplay, Audio quality, Library, Display, Video
canvas, Zoom level, Profile, Playback, Equalizer, Shuffle, Storage. The list lives in one place (`SETS`).

- Computer (900px and wider): every section is on one long page, each in its own rounded box, with a sticky
  jump list on the left of the page. A choice of a few things is a row of pill buttons.
- Phone: Settings opens as a menu (icon, name, current value, chevron). Each section opens on its own page with a
  back arrow. A choice of a few things is a list with a round mark, and the equalizer sliders lie flat.
- A row is a bold name, one line of plain words under it, and one control on the right. Notes sit at the bottom
  of the box in the quiet text colour.
- Honesty rule: no switch that does nothing. If something only works for some songs, the box says which. If it
  cannot work at all (Automix, what others can see), the row says so in words and has no switch.
- Zoom level changes spacing and sizes through `data-zoom` on the page (dense / spacious); other looks use
  `data-calm`, `data-still`, `data-noglow`.

## Very long playlists (2026-12-15)

An imported playlist can hold thousands of songs. Its page uses the normal song rows, with the search-bar style filter box on top, a small muted count line, and a centred "Show more" button every 200 rows. No new colours or shapes.
