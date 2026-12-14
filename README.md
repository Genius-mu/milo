# MILO — 3D concept site

An unofficial, scroll-driven 3D concept site for MILO, built as a pitch to Nestlé.
13 scenes, a language switch (English, Español, Bahasa Melayu) and a **country skin**
(Global ↔ Nigeria) that swaps the facts, packs and vitamin orbs.

> Unofficial concept by Mustapha Adegbite. Not affiliated with Nestlé.
> MILO is a registered trademark of Société des Produits Nestlé S.A.
> The site is set to `noindex` so it stays off search engines until Nestlé approves it.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start
```

Needs Node 20.9+. Pitch links can open straight into a skin and language:
`/?market=ng`, `/?lang=es`, `/?market=ng&lang=ms`.

## Stack

Next.js 16 (App Router, Turbopack) · Tailwind CSS 4 · React Three Fiber 9 + drei 10 · three.js · Lenis.
Fonts (Anton + Inter) are bundled through @fontsource, so the build needs no Google Fonts call.
No 3D model files: every object is built in code and every label is drawn on a canvas.

## How it works

- `components/ScrollEngine.tsx` is the heart of the site. One loop measures every scene each frame. It writes the progress into `lib/scrollState.ts` and sets CSS variables (`--p`, `--pin`) and `data-step` on each section. It also picks the background theme.
- `components/canvas/*` is one shared, fixed canvas behind the page. Each 3D piece reads `scrollState` inside `useFrame`, so scrolling never re-renders React.
  - `Tin.tsx` is the hero tin, shared by 6 scenes (it blends between poses, splits open for "What's inside" and turns vintage for "Since 1934").
  - `Pour`, `ActivGo`, `GrainLine`, `Gates`, `Globe`, `Ball`, `Packs`, `Mug`, `Tomorrow` are one per scene.
  - `helpers.ts`: `getAnchor()` puts the 3D on the right half on desktop and the top half on phones.
- `components/sections/*` holds the 13 scenes of text. Pinned scenes stay on screen while their animation plays (`pin={240}` = 240vh tall).
- Step lists light up through CSS (`.step`, `.swap`, `--on`, `--done`), with no React state.

## The dive (The Pour → What's inside → Activ-Go)

These three scenes are one continuous camera move instead of separate objects fading in and out:

1. **The Pour, 0–42%.** The Flow clip pours the powder. Without the clip, the 3D tin pours.
2. **The Pour, 42–80%.** The camera rises over the glass and you stir. The drink is a small fluid simulation on the GPU (`components/canvas/useStirSim.ts`). The cursor or a finger is the spoon, and an automatic spoon circles until someone takes over.
3. **The Pour, 80–100%.** The camera dives into the surface while a liquid "veil" (`Veil.tsx`) covers the screen.
4. **What's inside.** You're inside the drink (`InsideDrink.tsx`): GPU clouds of malt granules, milk droplets and cocoa flakes. The ingredient the copy is on glows forward.
5. **Activ-Go.** The atom (`ActivGo.tsx`) assembles in the drink:
   - the nucleus is PROTOMALT (ACTIV-GO on the Nigeria skin)
   - each vitamin and mineral is an electron with a trail and a name tag
   - scrolling walks through them one by one, and a beam ties the active one to the nucleus
   - at the end it collapses in a flash and the veil brings you back up

`lib/immersion.ts` holds the timings, and `CameraRig.tsx` moves the one camera.

The canvas now paints its own background (`Backdrop.tsx`, which mirrors the CSS themes), so `PostFX.tsx` can add bloom, a vignette and film grain. Weak devices skip the post-processing and get fewer particles.

## Globe, Champions and Build your Milo

- **Globe (`Globe.tsx`):** gold dot continents (`content/landDots.ts`, generated from Natural Earth land data by `tools/gen-land.mjs`), a glowing atmosphere, and a beacon on each country. As you scroll, an arc flies from Sydney (1934) to each country in turn, and earlier arcs stay lit.
- **Champions (`Hoop.tsx`):** a half court where scrolling shoots the ball through the net. The net ripples and sparks burst from the rim. Tap the ball to shoot again; the copy counts your swishes.
- **Build your Milo (`sections/Build.tsx` + `BuildCup.tsx`):** choose hot or cold, 1 to 6 spoons and the amount of crunch, and the 3D cup changes to match. "Save my card" downloads a 1080 × 1350 PNG card (`lib/card.ts`) in the current language. On phones that support it, "Share" opens the share sheet.

## Art direction, sound and details

- **Hero:** a giant ghosted MILO word (`HeroType.tsx`, 3D text in Anton from `public/fonts/anton.woff`) stands behind the tin and drifts away as you scroll.
- **Powder headlines:** add `powder` to a `<Heading>` and the headline starts as an outline that fills with malt powder as its pinned scene plays. Used on "From the grain up" and "Since 1934".
- **Since 1934:** halftone dots and a warm paper tint over the scene (`.vintage-print`), plus a "Sydney · 1934" stamp, to match the vintage tin.
- **Scroll lean:** scrolling fast leans the copy slightly (`--vel`, set by ScrollEngine from the Lenis velocity). It's off with "reduce motion".
- **Spoon cursor (`ui/SpoonCursor.tsx`):** replaces the arrow on mouse and trackpad. It grows over clickable things and dips into a stirring angle over the glass. Touch screens keep their normal behaviour.
- **Loader:** the MILO letters fill with powder while the 3D starts.
- **Sound (`lib/sound.ts`, `SoundDirector.tsx`):** off by default; the speaker button in the nav turns it on. Every sound is synthesised with Web Audio, so there are no audio files:
  - a lid pop and the pour
  - spoon clinks while you stir
  - a gloop at each dive
  - a chime per vitamin or mineral
  - a whoosh as the globe turns
  - the net swish
  - ice, crunch and spoon sounds in the builder
- **Haptics:** while sound is on, phones that support it give a short buzz on the dive, the swish and the crunch.

## Edit the words and facts

| What | Where |
| --- | --- |
| Global copy | `content/en.ts`, `content/es.ts`, `content/ms.ts` |
| Nigeria skin (only what differs) | `content/skins.ts` |
| The 8 globe countries | `content/countries.ts` |

Keep every fact in Nestlé's own wording. Don't add new nutrition claims.

**Add a language:** copy `content/en.ts` to a new file and translate it. Then add it to `LANGS` in `content/types.ts`, to `BASE` in `lib/i18n.tsx`, and add the same key in `skins.ts` and `countries.ts`. TypeScript will flag anything you missed.

**Add a country skin (e.g. Malaysia):** add a `my` entry in `skins.ts` and add `'my'` to the `Market` type. Then add a button for it in `components/ui/Nav.tsx`.

## Google Flow video slots

Two scenes can play a Flow clip instead of the 3D. The clip is scrubbed by scroll:

| File | Scene | Prompt idea for Flow |
| --- | --- | --- |
| `public/media/pour.mp4` | 2. The Pour | Slow-motion macro: chocolate malt powder pours from a tilted plain green tin into a clear glass of milk and swirls in, soft splash, cream background, studio light, square frame |
| `public/media/yourway.mp4` | 11. Your Way | A steaming mug of chocolate malt drink turns into a tall iced glass, then a heap of crunchy powder lands on top, dark cocoa background, square frame |

Ask for a "plain green tin" in the prompts so Flow doesn't invent a garbled logo. Keep each clip 4 to 6 seconds. Then encode it with a keyframe on every frame, so scrubbing is smooth:

```bash
ffmpeg -i flow-clip.mp4 -an -vf "scale=1080:-2" -c:v libx264 -preset veryfast -crf 24 -g 1 -pix_fmt yuv420p -movflags +faststart public/media/pour.mp4
```

Drop the file in, refresh, and the scene switches to the video. Delete it and the 3D comes back.

## Performance

- Runs one canvas with a pixel ratio of at most 1.5. Weak phones (4 cores or fewer, or 3 GB RAM or less) get fewer particles and a pixel ratio of 1. `PerformanceMonitor` drops quality further if the frame rate falls.
- The lighting is procedural (`Lightformer`), so there's no HDR download.
- If someone has turned on "reduce motion", smooth scroll is off and idle animations slow down.
- Without WebGL, the text site still works.

## Before you pitch

- [ ] Deploy to Vercel and add a **custom domain**. Some Airtel lines in Nigeria can't open `*.vercel.app` sites.
- [ ] Check the footer links for Malaysia and Colombia in `content/countries.ts` (the other six are verified).
- [ ] Recheck the Kenya fact and the Nigeria range on the live Nestlé sites.
- [ ] Confirm which global tagline Nestlé uses ("Energy to go further" varies by market).
- [ ] Record a 30–45 second walkthrough: hero → open the tin → globe → switch to Nigeria → switch to Español.

## Sources for the facts

Nestlé CWA MILO FAQs (nestle-cwa.com/en/milo-faqs) · milo.com.ng · milo.com.au (history) ·
Nestlé Australia press · Nestlé Singapore (MILO) · milo.com.ph (heritage) · ThisDay, 5 Dec 2026
(Ogun investment) · Wikipedia: Milo (drink), Milo dinosaur.
