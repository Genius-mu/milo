<div align="center">

<img src="docs/screenshots/hero.jpg" alt="The MILO concept site: a green tin floating in front of a giant MILO word, with malt dust in the light" width="100%" />

# MILO · Energy to go further

**An unofficial, scroll-driven 3D concept site for MILO, built as a pitch to Nestlé.**

You stir a glass of Milo, dive inside the drink, watch Activ-Go assemble as an atom, follow Milo around the world from Sydney in 1934, shoot a basketball, then build your own cup and share it.

<br />

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-r187-000000?logo=threedotjs&logoColor=white)
![React Three Fiber](https://img.shields.io/badge/React_Three_Fiber-9-0b7a3d)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Languages](https://img.shields.io/badge/languages-EN_·_ES_·_MS-f2b632)

</div>

> [!IMPORTANT]
> **Unofficial concept by Mustapha Adegbite. Not affiliated with Nestlé.**
> MILO is a registered trademark of Société des Produits Nestlé S.A. The label art is drawn in code with a plain font, not Nestlé's artwork, and the site is set to `noindex` so it stays off search engines until Nestlé approves it.

---

## Contents

- [Highlights](#highlights)
- [The story in 14 scenes](#the-story-in-14-scenes)
- [Getting started](#getting-started)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Content, languages and country skins](#content-languages-and-country-skins)
- [Google Flow video slots](#google-flow-video-slots)
- [Sound, accessibility and performance](#sound-accessibility-and-performance)
- [On phones](#on-phones)
- [Deploying](#deploying)
- [Before you pitch](#before-you-pitch)
- [Facts and sources](#facts-and-sources)
- [Credits](#credits)

---

## Highlights

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/stir.jpg" alt="Looking down into a glass of milk marbled with chocolate, a spoon stirring it" /></td>
    <td width="50%"><img src="docs/screenshots/inside.jpg" alt="Inside the drink: malt granules, milk droplets and cocoa flakes floating in brown light" /></td>
  </tr>
  <tr>
    <td><b>Stir your Milo.</b> The camera rises over the glass and your cursor or finger becomes the spoon. A small fluid simulation on the GPU swirls the chocolate through the milk.</td>
    <td><b>Dive inside the drink.</b> A liquid wipe covers the screen and you're in it, among thousands of malt granules, milk droplets and cocoa flakes. The ingredient being described glows forward.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/activgo.jpg" alt="Activ-Go shown as an atom: a gold nucleus labelled PROTOMALT with vitamins orbiting as glowing electrons" /></td>
    <td><img src="docs/screenshots/globe.jpg" alt="A green globe with gold dot continents and glowing arcs flying out from Sydney 1934" /></td>
  </tr>
  <tr>
    <td><b>Activ-Go as an atom.</b> PROTOMALT is the nucleus. Every vitamin and mineral is an electron with a trail and a name tag. As you scroll, each one lights up in turn, with a chime if sound is on.</td>
    <td><b>One drink, every way.</b> Gold dot continents and a beacon on every country. Arcs fly out from Sydney in 1934, one country at a time.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/champions.jpg" alt="A half court and hoop on a gold background, the ball just through the net" /></td>
    <td><img src="docs/screenshots/build.jpg" alt="Build your Milo: controls for hot or cold, spoons and crunch, next to a steaming 3D mug" /></td>
  </tr>
  <tr>
    <td><b>Fuel for champions.</b> Scrolling shoots the ball through the net, which ripples as sparks fly. Tap the ball to shoot again, and the copy keeps count.</td>
    <td><b>Build your Milo.</b> Pick hot or cold, the spoons and the crunch, and the 3D cup follows. Then save or share a card of your Milo.</td>
  </tr>
</table>

**Also inside:**

- a lathe-turned tin with a lacquered label and sports pictograms
- a ghosted MILO word behind the hero
- headlines that fill with malt powder
- a 1934 halftone print look
- a spoon cursor
- bloom and film grain
- sound made live in the browser, with no audio files
- English, Español and Bahasa Melayu
- a **Nigeria country skin** that swaps in local facts, packs and all nine vitamins and minerals

<p align="center">
  <img src="docs/screenshots/activgo-nigeria.jpg" alt="The Nigeria skin: the atom has nine orbs and an ACTIV-GO nucleus" width="80%" />
  <br /><sub>The Nigeria skin: an ACTIV-GO nucleus with 6 vitamins and 3 minerals.</sub>
</p>

---

## The story in 14 scenes

| # | Scene | What happens |
| :-: | --- | --- |
| 1 | **Hero** | The tin floats in front of a giant MILO word. Drag it to spin it. |
| 2 | **The Pour** | Real footage from Google Flow pours the powder, then hands over to 3D. You stir the drink, then dive into it. |
| 3 | **What's inside** | Inside the drink: malt, milk and cocoa, each lighting up in turn. |
| 4 | **Activ-Go** | The atom assembles, walks through each vitamin and mineral, then collapses in a flash as you surface. |
| 5 | **Grain to cup** | A factory line from grain to sealed tin. The headline fills with powder. |
| 6 | **Quality** | The tin passes through three gates that light up. |
| 7 | **Since 1934** | A vintage tin in a halftone print, with a Sydney 1934 stamp. |
| 8 | **Around the world** | The globe and the arcs. Tap a pin to jump to that country. |
| 9 | **Champions** | The basketball shot and the swish counter. |
| 10 | **The range** | A carousel of every pack. Tap a pack to jump to it. |
| 11 | **Your way** | Hot, cold or crunchy (a second Flow clip, or 3D). |
| 12 | **Tomorrow** | A cocoa pod, a paper straw and a recycling loop. |
| 13 | **Build your Milo** | Your cup and your share card. |
| 14 | **Footer** | Links to each country's Milo site, and the concept credit. |

---

## Getting started

**Requirements:** Node.js 20.9 or newer, and npm.

```bash
git clone https://github.com/Genius-mu/milo.git
cd milo
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serves the production build |
| `npm run lint` | ESLint (see [known lint notes](#known-lint-notes)) |

**Pitch links** can open straight into a skin and language:

```text
/?market=ng            Nigeria skin
/?lang=es              Español
/?market=ng&lang=ms    Nigeria skin in Bahasa Melayu
```

> [!TIP]
> If the dev server shows an old page or a CSS loader error after you pull, delete the `.next` folder and run `npm run dev` again. If the error mentions `@tailwindcss/turbopack`, delete `node_modules` too and run `npm install` again.

---

## How it works

One scroll loop drives everything. It writes numbers into a plain object, and both the DOM and the 3D read from it, so scrolling never triggers a React re-render.

```mermaid
flowchart LR
    subgraph Browser
      L[Lenis smooth scroll] --> SE[ScrollEngine<br/>one rAF loop]
    end
    SE -- "progress, pin, step,<br/>visibility per scene" --> SS[(scrollState)]
    SE -- "CSS vars: --p --pin --vel<br/>data-step, theme" --> DOM[Scene copy<br/>components/sections]
    SS --> IM[immersion<br/>dive timings]
    IM --> CR[CameraRig]
    SS --> R3F[3D scenes<br/>components/canvas]
    CR --> R3F
    R3F --> PFX[PostFX<br/>bloom · vignette · grain]
    SS --> SD[SoundDirector]
```

- **`components/ScrollEngine.tsx`** measures every scene once per frame. For each one it works out how far through it you are, whether it's pinned, which step it's on, and how visible it is. It also picks the page theme, and sets how far the text leans when you scroll fast.
- **`lib/scrollState.ts`** is the shared object. The 3D reads it inside `useFrame`, and CSS reads it through custom properties. Step lists light up with pure CSS (`.step`, `.swap`, `--on`, `--done`).
- **One fixed canvas** (`components/canvas/Stage.tsx`) sits behind the page and paints its own background (`Backdrop.tsx`, which mirrors the CSS themes). That's what lets bloom and film grain glow over everything.
- **`helpers.ts → getAnchor()`** places the 3D in the right half on desktop and the top half on phones.

### The dive

The Pour, What's inside and Activ-Go are one continuous camera move. `lib/immersion.ts` holds the timings and `CameraRig.tsx` moves the one camera.

| Scroll | What you see |
| --- | --- |
| Pour 0–42% | The Flow clip pours the powder (or the 3D tin pours, if there's no clip) |
| Pour 42–80% | The camera rises over the glass and you stir (`useStirSim.ts`, a GPU fluid simulation) |
| Pour 80–100% | The camera dives in and the liquid veil (`Veil.tsx`) closes over the lens |
| What's inside | `InsideDrink.tsx`: GPU particle clouds of malt, milk, cocoa, bubbles and bokeh |
| Activ-Go | `ActivGo.tsx`: the atom assembles, steps through each orb, then collapses in a flash |
| Activ-Go end | The veil rises again and you surface onto the factory line |

### The 3D pieces

| File | Scene |
| --- | --- |
| `Tin.tsx` | The hero tin. It blends between poses across six scenes, pours, and turns vintage. |
| `HeroType.tsx`, `HeroDust.tsx` | The ghosted MILO word, malt dust and bokeh |
| `Pour.tsx`, `useStirSim.ts`, `Veil.tsx` | The glass, the powder stream, the stirrable surface, the dive |
| `InsideDrink.tsx`, `ActivGo.tsx` | Inside the drink, and the atom |
| `GrainLine.tsx`, `Gates.tsx` | Grain to cup, Quality |
| `Globe.tsx` | Dot continents (`content/landDots.ts`), atmosphere, beacons, arcs |
| `Hoop.tsx` | Court, hoop, net, ball and sparks |
| `Packs.tsx`, `Mug.tsx`, `Tomorrow.tsx`, `BuildCup.tsx` | The range, Your way, Tomorrow, Build your Milo |
| `lib/particles.ts` | Shared GPU point shaders: granules, droplets, flakes, bubbles, bokeh |
| `lib/textures.ts` | All the label art, drawn on canvas: tin, packs, pictograms, name tags |

There are **no 3D model files and no images to download for the 3D.** Every object is built in code and every label is painted on a canvas.

---

## Project structure

```text
milo/
├── app/                    layout, page, global CSS, icons and share image
├── components/
│   ├── ScrollEngine.tsx    the one scroll loop
│   ├── SoundDirector.tsx   plays sounds at the right story beats
│   ├── canvas/             every 3D scene, the camera, backdrop, veil, post FX
│   ├── sections/           the 14 scenes of copy (one file each)
│   └── ui/                 nav, intro, scene wrapper, Flow video slot, spoon cursor
├── content/                copy in EN/ES/MS, Nigeria skin, countries, land dots
├── lib/                    scroll state, dive timings, i18n, particles, textures, sound, share card
├── public/
│   ├── fonts/anton.woff    for the 3D hero word
│   └── media/              the two Google Flow clips
├── tools/gen-land.mjs      regenerates content/landDots.ts from Natural Earth
└── docs/screenshots/       the images in this README
```

---

## Content, languages and country skins

| What | Where |
| --- | --- |
| Global copy | `content/en.ts`, `content/es.ts`, `content/ms.ts` |
| Nigeria skin (only what differs from global) | `content/skins.ts` |
| The 8 globe countries and their footer links | `content/countries.ts` |
| Copy types (TypeScript checks every language) | `content/types.ts` |

> [!NOTE]
> Keep every fact in Nestlé's own wording, and never add new nutrition claims.

<details>
<summary><b>Add a language</b></summary>

1. Copy `content/en.ts` to a new file, such as `content/fr.ts`, and translate it.
2. Add it to `LANGS` in `content/types.ts`, and to `BASE` in `lib/i18n.tsx`.
3. Add the same language key in `content/skins.ts` and `content/countries.ts`.

TypeScript flags anything you missed.

</details>

<details>
<summary><b>Add a country skin (for example Malaysia)</b></summary>

1. Add a `my` entry in `content/skins.ts`, with only the copy that differs from global.
2. Add `'my'` to the `Market` type in `content/types.ts`.
3. Add a button for it in `components/ui/Nav.tsx`.

</details>

---

## Google Flow video slots

Two scenes can play a Google Flow clip, scrubbed by scroll. Both clips are already in `public/media/`.

| File | Scene | How it's used |
| --- | --- | --- |
| `public/media/pour.mp4` | The Pour | Plays over the first 42% of the scene, then hands over to the 3D stir |
| `public/media/yourway.mp4` | Your way | Replaces the 3D for the whole scene |

The frame is **16:9**. Ask Flow for a centred subject and a "plain green tin", so it doesn't invent a garbled logo. To replace a clip, encode it with a keyframe on every frame so scrubbing stays smooth:

```bash
ffmpeg -i flow-clip.mp4 -an -vf "scale=1280:720" -c:v libx264 -preset veryfast -crf 26 \
  -g 1 -keyint_min 1 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart public/media/pour.mp4
```

If you delete a clip, that scene falls back to the 3D. Each clip only downloads when you scroll near its scene.

---

## Sound, accessibility and performance

**Sound**
- It's off by default. The speaker button in the nav turns it on.
- Every sound is synthesised with Web Audio (`lib/sound.ts`), so there's nothing to download:
  - a lid pop and the pour
  - spoon clinks while you stir
  - a gloop at each dive
  - a pentatonic chime per vitamin
  - a whoosh on the globe
  - the net swish
  - ice and crunch in the builder
- While sound is on, phones that support it also give a short vibration on the dive, the swish and the crunch.

**Accessibility**
- A "skip to content" link, visible focus rings, `aria-pressed` toggles and live regions for the country card and swish counter.
- With "reduce motion" turned on, smooth scroll is off, idle animation slows down, the text doesn't lean and the spoon cursor is off.
- Touch screens keep their normal behaviour; the spoon cursor is for mouse and trackpad only.
- Without WebGL, the text site still works.

**Performance**
- One canvas, with a pixel ratio of at most 1.5.
- Weak devices (4 or fewer cores, or 3 GB RAM or less) get fewer particles, a pixel ratio of 1, and no post-processing. `PerformanceMonitor` lowers quality further if the frame rate drops.
- The lighting is procedural (`Lightformer`), so there's no HDR download. The fonts are bundled through `@fontsource`.
- Particles run entirely on the GPU, and the Flow clips only load when you get near them.

---

## On phones

<p align="center">
  <img src="docs/screenshots/mobile.jpg" alt="Four phone screenshots: the hero tin, stirring from above, inside the drink, and the globe" width="100%" />
</p>

On phones, the 3D sits in the top half and the copy at the bottom, over a soft fade. You stir with your finger, and every interaction works with a tap.

---

## Deploying

The site is a standard Next.js app, so on Vercel you can import the repo and it deploys from `main`.

> [!WARNING]
> Add a **custom domain** before sending the pitch link. Some Airtel lines in Nigeria can't open `*.vercel.app` addresses.

---

## Before you pitch

- [ ] Deploy and add a custom domain
- [ ] Check the Malaysia and Colombia footer links in `content/countries.ts` (the other six are verified)
- [ ] Recheck the Kenya fact and the Nigeria range on the live Nestlé sites
- [ ] Confirm which global tagline Nestlé uses ("Energy to go further" varies by market)
- [ ] Test the stir, the dive and the frame rate on a real mid-range Android phone
- [ ] Record a 30–45 second walkthrough: hero → stir → dive → atom → globe → switch to Nigeria → Español

---

## Facts and sources

Every fact on the site comes from these sources:

- Nestlé CWA MILO FAQs (nestle-cwa.com/en/milo-faqs)
- milo.com.ng
- milo.com.au (history)
- Nestlé Australia press releases
- Nestlé Singapore (MILO)
- milo.com.ph (heritage)
- ThisDay, 5 December 2026 (the investment in Ogun)
- Wikipedia: *Milo (drink)* and *Milo dinosaur*

Facts specific to one country only appear in that country's globe card or skin.

### Known lint notes

`npm run lint` reports `react-hooks/immutability` errors in the 3D components. They come from the usual React Three Fiber pattern of changing a `useMemo` material's uniforms inside `useFrame`. They don't affect the build or the runtime.

---

## Credits

<table>
  <tr>
    <td><img src="docs/screenshots/share-card.jpg" alt="An example share card: MY MILO, a cold glass with extra crunch, 6 spoons" width="220" /></td>
    <td>
      <b>Concept, design and build:</b> Mustapha Adegbite<br /><br />
      <b>Map data:</b> Natural Earth (public domain), through <code>world-atlas</code><br />
      <b>Fonts:</b> Anton and Inter (SIL Open Font Licence), through @fontsource<br />
      <b>Video:</b> generated with Google Flow<br /><br />
      MILO and Nestlé are trademarks of Société des Produits Nestlé S.A.
      This is an independent concept and isn't affiliated with or endorsed by Nestlé.
    </td>
  </tr>
</table>
