# Totem Tech: cinematic scroll site

A single-page site for Totem Tech (formerly Totem Interactive). A 32-second Higgsfield film is pinned behind the page and **driven by scroll**: it plays forwards or backwards to the next chapter as you scroll, and freezes on a chosen frame while you read. All content is real HTML on top of the film.

Next.js 15 (App Router, static export) · TypeScript · Tailwind CSS 4 · lucide-react · Archivo variable font (self-hosted). No animation library and no Three.js: one `requestAnimationFrame` loop drives the film, and the film provides the 3D.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static site in out/
```

**Git:** `node_modules`, `.next`, `out` and the video sources in `media-src/` are ignored (see `media-src/README.md`). The built media in `public/media/` is committed because the site plays it, and every file there is under 23 MB, so each one fits GitHub's 25 MB web upload: `npm run media` cuts the film into as many pieces as it takes. From the current 1080p film that is one forward file (about 20 MB) and one backward file (about 16 MB); from a 4K upscale it makes a 1440p desktop tier and a 1080p phone tier, each in two or more pieces per direction.

Deploy: import the repo in Vercel (framework preset **Next.js**, no settings needed). `output: 'export'` makes it plain files, so any static host works too. **The host must support HTTP range requests** (Vercel, Netlify and Cloudflare do) or desktop video seeking will stall.

## Swapping in the final video (1080p / 4K)

Nothing in the code depends on the video's resolution.

1. Put the new export at `media-src/master.mp4`. Use the **full, unedited** export.
2. Run `npm run media`. It needs `ffmpeg` and `ffprobe` on your PATH. It first applies `timeline.json → edit`, so the new export gets the same edit as this one.
3. Rebuild and deploy.

### The edit

`timeline.json → edit` builds the final film (32.4 s, 1920×1080, with sound) from segments in `media-src/`, each joined to the next with a short crossfade:

1. **`opening.mp4`** (6 s, your shot): from the clean tower to the bubble index.
2. **`transition-index-to-panels.mp4`** (6 s, your shot): from the index into the glowing T and out to the glass panels. Joined with a 0.3 s fade.
3. **`transition-panels-to-pedestal.mp4`** (6 s, your shot): the panels merge into one screen and the pedestal room forms around it. Joined with a 0.3 s fade.
4. **`transition-pedestal-to-white-room.mp4`** (6 s, your shot): green light pours off the pedestal and carries the camera into the white room. It starts on the exact frame the previous shot ends on, so the join is a 0.2 s fade.
5. **`master.mp4` from 9.5 s to 12.29 s**: the white room, the hologram table with the two people, and into the dark room with the globe. Joined with a 0.3 s fade. The master still has a hard cut from the white room to the hologram table inside this stretch.
6. **`transition-globe-room-to-portal.mp4`** (6 s, your shot): from the dark globe room down the corridor, through the light, to the portal with the two people. Joined with a 0.3 s fade.
7. **`master.mp4` from 13.58 s to the end**: the last walk towards the portal. Joined with a 0.3 s fade.

The 480p master stretches are resized to 1080p; this is a plain resize, not AI upscaling.

The result is saved as `media-src/final-edit.mp4`. **That is the file to upscale.** After upscaling, run:

```
npm run media -- --final path/to/upscaled.mp4
```

This skips the edit. As long as the upscale keeps the same timing (32.4 s, 24 fps), every chapter time and every bubble ring stays correct. To add or swap a shot, edit `edit.segments` / `edit.joins` and run `npm run media` again.

## How it moves (ported from the "More than one thing" portfolio)

**Smoothness.** The film is never scrubbed while moving: forward moves *play* the film, backward moves play a reversed copy of it (`src/lib/reel.ts`), each at the speed the move needs, with the playback rate easing in and out. Both directions are native video playback, so there is nothing to jitter. The landing frame and the way back are always waiting ready in the films that aren't playing, and only one `<video>` is ever visible, swapped only once it holds the right frame (no flashes). Long films are cut into pieces that hand over at keyframes. Desktop gets the sharpest tier (up to 1440p from a 4K source), phones a 1080p tier. Live blur is off while the camera moves; there is no background blur at all now (the dim keeps text readable), and the grain is static. Measured in headless Chrome: phones hold 60 fps with no frame over 34 ms in both directions; desktop shows each film frame in order (one to two film frames per screen refresh at the faster chapter moves).

The film is pinned behind the page and **every chapter is a fixed layer over it**. Nothing scrolls up the page.

- **Your two shots are paced for reading.** Tower → index runs at about 1.25× (about 4.5 s); index → into the tower → glass panels runs at about 2× (about 2.6 s). Every other move is capped at 2.4 s. The last scene moves quicker: globe room → portal takes about 1.5 s and portal → the end about 0.9 s, set with `moveIn` on those chapters in `timeline.json` (the most seconds the move between a chapter and the one before it may take, either way). Change the general caps in `CinemaStage.tsx → go()`.
- **One gesture, one chapter.** A wheel gesture (`src/lib/gesture.ts` counts a trackpad glide or a burst of notches once), a swipe of 40 px or more, or ↓ / ↑ / PageDown / PageUp / Space / Home / End moves exactly one chapter.
- **The film plays between chapters at a steady speed** (1.25× real time, 0.6–2.4 s per move), and the scroll position follows it. Only the chapter you're heading for appears, and only as the camera arrives: it fades in and rises 26 px. The chapter you leave fades out first.
- **Long panels scroll inside themselves** first. The page moves on only at their edge, and the glide that reaches the edge is ignored so it can't carry you past a chapter.
- **The tunnel.** Clicking a bubble in the index (or in the Chapters overlay) pushes the film into that bubble. Rings rush past, streaks fly out and the walls close in; the film is then on the new chapter, and its panel grows out of the light (`src/lib/tunnel.ts`, the portfolio's room entrance).
- **The wheel (What we build).** Services ride a tall wheel with a dial behind it, as in the portfolio's UI/UX room. One scroll gesture or one swipe over the cards turns it **exactly one card**: a trackpad glide and its momentum tail count once, and the next turn needs the hand to stop. Over the cards the wheel owns the gesture, even at its ends; scrolling anywhere else on the screen moves the page on. Arrow keys and clicks work too.
- **The stack (Our work).** The four case studies stand in an angled 3D row, as in the portfolio's film room. They deal in on arrival. Browse them **sideways**: swipe left or right, a two-finger trackpad swipe, Shift + wheel, the arrow buttons, or ← / →. Up/down still changes chapter, so the stack never traps you. The front card or "Read the case study" opens the full write-up with its sources.
- **Every box arrives its own way.** Who we are: ghost echoes. Problems: a spotlight opens. Who we work with: a wave. What we build: a skewed slide. Our work: a wipe. Velocity: a scan line prints it. How we work: steps land one by one. Why Totem: columns flip, chips pop. Two ways to start: an iris. Contact: fields rise with a glow. The index rings spring in one by one. Boxes sit left, centre or right (`align` in `timeline.json`), and type is sized by screen height so each chapter fits one screen down to about 1366×640 without inner scrolling.
- **Side index.** Chapter numbers on the right edge; the name slides out on hover and for the current chapter. Phones show the number in the header instead.

The timeline (`src/lib/timeline.ts`) lays each chapter out as a *hold* (100 vh, the film resting on its frame) and a *move* (the film playing to the next frame, 57.6 vh per second of film). The scroll position is only the state, so the scrollbar and deep links (`/#velocity`) still work. With reduced motion there is no film travel, tunnel or drift: chapters change instantly on their still frames.

```
chapter:   01 hero  02 journey  03 who  04 problems  05 serve  06 build  07 work  08 velocity  09 process  10 why  11 funnel  12 connect
freeze at: 0.0      5.65        11.2    12.6         13.96     17.25     19.83    22.04        24.54       26.25   30.25      32.29
```

## Scene map

| # | Chapter | Freeze | Film at that moment | Why |
|---|---|---|---|---|
| 01 | Hero | 0.0 s | Monolith, two figures, mountains | Empty left side for the headline |
| 02 | Journey index | 5.65 s | The film's own bubble index, fully formed | Its bubbles are made clickable (see Navigation) |
| 03 | Who we are | 11.2 s | Floating glass panels | Blurred and dimmed behind the panel (fake text in the render) |
| 04 | Problems we solve | 12.6 s | Floating glass panels | As above |
| 05 | Who we serve | 13.96 s | Panels turning into the lab | As above |
| 06 | What we build | 17.25 s | Pedestal with a holographic wave | Services on display |
| 07 | Our work | 19.83 s | Green light streams pouring off the pedestal | The case-study stack |
| 08 | Velocity | 22.04 s | The only bright, white room | Velocity gets its own light look |
| 09 | How we work | 24.54 s | Two people at a holo-table | Working together, step by step |
| 10 | Why Totem | 26.25 s | Dark room with the holographic globe | Strengths |
| 11 | Two ways to start | 30.25 s | The portal opens on the monolith, two figures walking in | Two paths, one door |
| 12 | Let's connect | 32.29 s | At the portal, facing the monolith | The ending, and the form |

Times are on the final film. 0–6 s: your opening shot. 5.7–11.66 s: your shot from the index to the glass panels. 11.36–17.32 s: your shot from the panels to the pedestal room. 17.12–23.08 s: your shot from the pedestal to the white room. 22.78–25.57 s: the master (white room, a hard cut at 23.74 s to the hologram table, then the globe room). 25.27–31.23 s: your shot from the globe room to the portal. 30.93 s to the end: the master's last walk to the portal.

## The journey index

- **The index is the film's own** (5.65 s, the end of the opening shot). The words written inside the film's bubbles are the labels. Every bubble gets a lime outline, so the frame reads as a directory, and an exactly-placed button (`timeline.json → journeyIndex.spots`: x, y = centre, d = diameter, as fractions of the frame). **If a new render moves the bubbles, re-measure these.**
- The film has no "Problems" bubble, so that one is drawn in matching glass with its label inside (`"draw": true`).
- While the film holds on the index, framing eases to show the whole frame width so no bubble is cut off.
- **Phones** crop the frame's edges, so the index shows chapter chips instead.
- **Chapters** in the header opens the same index as a still from anywhere, with the current chapter ringed.

## Conversion funnels and tracking

**Services:** problem (04) → matching service (06) → proof (07) → enquiry (12, pre-filled) → consultation. Clicking a problem selects the service that fixes it. A service's button pre-fills the form with that service.

**Velocity:** AI workflow problem → product value → demonstration (08) → Try Velocity (thinkvelocity.ai / Chrome Web Store) → team / Enterprise enquiry (form pre-set to Velocity).

Every step fires an event through `src/lib/track.ts`, which forwards to GTM `dataLayer`, Plausible or PostHog if present and logs to the console in development:

`navigate`, `bubble_click`, `index_open`, `problem_select`, `segment_select`, `service_view`, `velocity_explore`, `velocity_try`, `velocity_install`, `funnel_view`, `funnel_step`, `enquiry_start`, `form_start`, `form_invalid`, `form_submit`, `form_error`.

## Enquiry form

Name, work email, company, problem, interest (Services / Velocity) and an optional timeline, with inline validation. Set one of these in `.env.local` or in Vercel:

- `NEXT_PUBLIC_FORM_ENDPOINT`: any URL accepting a JSON POST (Formspree, Getform, your own API).
- `NEXT_PUBLIC_CONTACT_EMAIL`: fallback that opens the visitor's email app with the enquiry written out.

With neither set, the form falls back to Totem's public support address, support@toteminteractive.in (from the CoThinker Google Play listing).

## Content to confirm before launch

Everything on the page is in `src/content/site.ts`. Claims marked `verify: true` came from the project brief and have no public source:

- Nearly 200,000 downloads; work with three of the world's top publishers. (Publicly, founder Aakash Puri cites 300K+ installs across multiple apps; confirm which figure Totem wants.)
- The three customer segments are proposed and should be checked against real customer data.
- Still a stand-in: the T mark in `Chrome.tsx` (swap in the real logo).

## Where the facts come from

Every case study and figure is from a public page, linked in the case study's "Sources" list. Re-checked 1 Dec 2026 (full audit); anything that could not be re-confirmed that day was removed.

- **Crakk: The Run**: Google Play (inspired by the film, you play Vidyut Jammwal's character; 100K+ downloads, 3.9 from about 270 reviews; hand-painted art, soundtrack, power-ups and skins) and the App Store (AR mode in 2.0.3). The listings don't call the soundtrack "Bollywood-style", so the site doesn't either. Free Press Journal reported Vidyut Jammwal launching "a game which is themed across Crakk" at the trailer launch; it doesn't name the game, and the site quotes it as such.
- **Velocity**: thinkvelocity.ai (nearly 10,000 professionals, 50,000+ prompts enhanced, 10,000+ hours saved, "ChatGPT, Claude, Gemini, and 40+ AI tools", plans, modes, Enterprise features), thinkvelocity.ai/enterprise (model-agnostic, guardrails, audit logs), the Chrome Web Store listing (5.0 rating, version 4.0.4) and Product Hunt (#8 on the daily leaderboard on 30 Jan 2025, not a "Product of the Day" badge). The brief's "32+ companies" has no public source and was dropped. Named tools beyond ChatGPT, Claude and Gemini, and "on desktop or phone" for Prompt Studio, were removed because thinkvelocity.ai doesn't state them. Note: the Chrome Web Store counts about 1,000 extension users; the 10,000 is Velocity's own total.
- **CoThinker: AI Keyboard**: its Google Play listing (features, privacy statement, updated October 2026). It is new, so no usage figures are shown.
- **The games**: Totem Interactive's App Store developer page lists Crakk: The Run, Number Cakes 3D and Gunsmith; their own App Store listings give the descriptions used. The Google Play developer page lists Crakk: The Run and CoThinker. Founded 2022: Totem Interactive's company profile (Village / LinkedIn data). Earlier drafts also named Layer Match Puzzle, Knife Hole, Balloon Popper and Battle Car and quoted Instagram's "a dozen other games"; none of these could be re-confirmed on 1 Dec 2026 (they are not on today's store pages and Instagram blocks reading), so they were removed.
- **Contact**: address from thinkvelocity.ai's footer (the Chrome Web Store listing gives the same Veera Desai Rd, 400053 address); email support@toteminteractive.in from the CoThinker Google Play listing (info@ was replaced because no public page shows it); LinkedIn, Instagram and YouTube are Totem Interactive's own profiles (the LinkedIn link is the one thinkvelocity.ai uses).
- The card drawings are original line art. No film, game or brand artwork is reproduced.

## Accessibility and performance

- Real headings, landmarks and a skip link. Visible lime focus rings. The bubbles, service tabs and funnel switch work with the keyboard (arrow keys where they're tab sets). The Chapters overlay is a native `<dialog>` (Esc closes it, focus is contained). Moving to a chapter puts focus on its heading.
- Text sits on blurred glass panels with the film dimmed per chapter, so body text keeps strong contrast whatever frame is behind it. Minimum text size is 14 px.
- First load: about 120 kB of JS, the hero poster (preloaded) and the forward film's opening bytes, starting at the chapter you land on. The reversed film loads a second later in the background. Media is versioned (`?v=` from the manifest), so it can be cached hard.

## Project map

```
src/config/timeline.json   chapters, freeze times, framing, temporary masks
src/config/media.ts        media location and the manifest's shape
src/lib/reel.ts            the two-way player: forward and reversed films, pieces, hand-over
src/config/site.ts         form endpoint / email, Velocity links
src/content/site.ts        every word on the page
src/lib/timeline.ts        scroll → video-time map
src/lib/cover.ts           fit any frame to any screen
src/components/CinemaStage.tsx   the pinned film (video / canvas / stills)
src/components/JourneyIndex.tsx  bubble orbit and Chapters overlay
src/components/Sections.tsx      the 12 chapters
src/components/ContactForm.tsx   enquiry form
scripts/prepare-media.mjs        video → site media
```
