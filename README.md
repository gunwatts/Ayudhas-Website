# Ayudhas website

The brand website at **https://ayudhas.com**: what Ayudhas means, its tools (the Ayudhas app on Google Play, formerly Life Tracker; Ayudhas Pro, the paid Android edition on Google Play; Ayudhas Finance on the web), privacy policies for both Android apps, and a contact form. The finance app itself lives in the separate repo `Ayudhas-Frontend` at
https://finance.ayudhas.com.

## Stack
- Next.js 16 static export (`out/`) on GitHub Pages, published by `.github/workflows/deploy.yml` on every push to `main`.
- The Pro-first homepage uses layered SVG terrain, a short sunrise animation and a five-tab interactive phone preview with fictional data. Reduced motion uses the final static artwork.
- **Solar Vision** (`/solar-vision/`, linked from the menu): the real Sun, Moon and Earth for the visitor's place
  and moment, in two live 3D views on one canvas (`src/components/solar/`):
  - *Rooftop sky*: Preetham daylight scattering (three.js `Sky`) lit by the true Sun, with added twilight, airglow
    and moonlit sky, drawn as a clear sky; 2,851 naked-eye stars and 89 constellation figures
    turned for the place and time; the Moon at its true topocentric position, size, phase, tilt and libration,
    shaded with NASA LRO colour and relief (Lommel–Seeliger regolith reflectance). Drag to look, scroll or pinch to
    zoom, "Point my phone" on phones uses the compass and gyroscope.
  - *From space*: the Earth at its true rotation and tilt with yesterday's NASA GIBS satellite image (real clouds),
    city lights on the night side, the Moon at its true direction (distance shortened, or true with a toggle), the
    Sun, and the visitor's place with lines to the Moon and the Sun.
  - Live numbers: Moon phase, % lit, age, direction and height, magnitude, moonlight (lux), distance, size,
    rise and set; Sun direction and height, estimated clear-sky sunlight (W/m² and lux),
    sunrise, sunset, solar noon, day length; the next four Moon phases.
  - Time: live by default; pause, play in real time, rewind ◀◀ or fast-forward ▶▶ at 10 min/s, 1 h/s or 1 day/s;
    a ±24 h timeline slider around wherever you are; and a date-and-time picker (1900–2100) in the chosen place's
    own time zone, which jumps there and holds.
  - Layout: the controls stack in normal flow (top bar, then the tool row; the data sheet sits on the measured time
    bar), so nothing can slide under anything at any screen or text size. On phones the top bar is one row and the
    time bar three short rows (one speed button, the date box behind a calendar button).
  - Full screen (⛶): hides every control and label and asks the browser for real full screen (Android hides its
    status and navigation bars; iPhones do not allow it for web pages, so there the sky fills the browser window).
    The page is edge to edge (`viewport-fit=cover`); a fading "✕ Controls" button brings everything back.
  - App mode (`#app&lat=..&lon=..&name=..&tz=..`, `src/components/solar/app-link.ts`): how the Ayudhas Pro app opens
    Solar Vision full screen. The city comes from the app in the link's fragment, which is never sent to the server;
    the page never asks for the device location, never looks up place names or searches, hides the ceiling builder,
    and hands its back and place buttons to the app (`window.ReactNativeWebView` messages `hello`, `close`, `place`).
  - Ceiling view (`?ceiling`, built from Rooftop sky → Ceiling): the sky straight overhead for projecting onto a
    ceiling, north up and east on the left as seen lying down, with constellation figures and names (English or
    Hindi), the planets and the Moon; no controls; set entirely by the link (place, rotation, mirror, field of view,
    brightness, red night light, dark by day, clock, lighter rendering). `src/components/solar/ceiling.ts` documents
    every option; `deploy/ceiling-pi/` has the Raspberry Pi setup script and guide.
  - All positions are computed in the browser with Astronomy Engine (no server, no API key);
    `src/__tests__/astro.test.ts` checks them against USNO almanac times. Every online service is free, keyless and
    allows commercial use: browser geolocation (asks permission), BigDataCloud client-side reverse geocoding (only
    for the visitor's own device location, as its terms require), OpenStreetMap Nominatim place search (on submit,
    credited on the page) and NASA GIBS imagery. Searched places get their time zone from an offline map
    (`@photostructure/tz-lookup`, CC0), so no call is made for it. Each fails soft. There is no live weather: the
    free weather APIs we found either forbid commercial use or cannot identify a browser app as required.
  - Assets in `public/solar/`: Earth day, night, clouds, normal and specular maps and the Sun by Solar System Scope
    (CC BY 4.0, credited on the page); Moon colour and elevation from NASA's CGI Moon Kit (LRO, public domain);
    star and constellation data from d3-celestial (BSD-3-Clause).

## Where things are
- `src/app/page.tsx` and `src/app/home.css` contain the homepage sections and responsive layout.
- `src/components/day-preview.tsx` and `dawn.tsx` contain the interactive preview and artwork.
- `src/content/site.ts` contains the Play URLs, site metadata, privacy policy routes and contact topics.
- `src/components/solar/` contains Solar Vision, separate from the homepage.
- `e2e/site.spec.ts` checks the homepage, mobile layout, contact, Solar Vision and policy pages.

## Commands
| Task | Command |
|---|---|
| Install | `npm ci` |
| Develop | `npm run dev` (http://localhost:3001) |
| Check | `npm run typecheck && npm run lint && npm test` |
| Production build | `npm run build` (writes `out/`) |
| Browser tests | build, serve `out/` on :3001 (`python -m http.server 3001 -d out`), then `npm run test:e2e` |
| Deploy | push to `main` (or Actions → Deploy to GitHub Pages → Run workflow) |
