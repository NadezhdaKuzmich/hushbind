# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Threat model (`docs/threat-model.md`).
- Crypto core for stage 1 (`src/lib/crypto`): ECDH P-256 pairing with hash commitment and
  6-digit SAS, directional per-pair code keys (HKDF), verifier with attempt limit,
  AES-GCM vault sealing.
- Encrypted on-device store (`src/lib/store`): IndexedDB via idb, non-extractable vault key,
  pairs kept only inside the sealed vault.
- Tests fail on any `console.error`/`console.warn`.
- Hash routing (`src/router`): typed routes, `#/app` contacts screen (placeholder), not-found
  page, focus and scroll handling on navigation, app screens lazy-loaded.
- Contacts screen: list from the encrypted vault, inline rename and remove with focus
  management, error state with retry, dev-only test contacts.
- `ErrorBoundary` component; `Button` accepts `ref`.
- “Your code” screen (`#/app/c/<id>/prove`): live prove code per contact, keeps the screen on
  (Wake Lock), states the “only on a call you started” rule (threat model T3).
- Lint rule `switch-exhaustiveness-check`.
- “Check a caller” screen (`#/app/c/<id>/check`): type the code you hear, 3 tries, then a
  5-minute lock with “hang up and call back”; never shows a code (threat model T1, T2, T5).
- Verifier: timed lock (`lockSeconds`) and `lockedUntil()`; one verifier per pair per session.
- “Try pairing” (`#/app/pair`): the pairing protocol step by step on one device, with an optional
  simulated man in the middle; saves two linked demo contacts. Replaces the dev-only test contacts.
- Pairing two phones by text (`#/app/pair/start`, `/join`): versioned `HB1.…` messages with strict
  parsing, invites expire after 10 minutes (T10), clear errors for wrong or broken messages.
- Frame guard: the app does not render inside another page’s frame (T17).
- Pairing messages also shown as QR codes (`QrCode` component on lean-qr, drawn as one SVG path,
  always dark on light); the screen stays on while a message is shown.
- Scan pairing QR codes with the camera (`QrScanner`): native `BarcodeDetector` where available,
  otherwise jsQR loaded on demand; only `HB1.…` codes are accepted; the camera always turns off.
- CI checks the translation catalog is up to date (`npm run i18n:check`); catalog without line
  numbers.
- “Open the app” in the header and the final call to action.
- Installable app (web app manifest, icons) that works offline after one visit: a service worker
  precaches every screen; a Home Screen tip on the contacts screen (T26).
- “Something went wrong → Reload” screen instead of a blank page when a screen fails to load.
- Two tabs stay in sync: vault writes take a Web Lock shared by all tabs, and other tabs
  refresh through a BroadcastChannel.
- Trusted Types enforced in the CSP with a single `hushbind` policy (only our own `sw.js`);
  e2e checks every screen for CSP violations and that a raw `innerHTML` is refused.
- Clock check (T7): once per visit, online only, a `HEAD` to our own site compares its `Date`
  with this device’s clock; 30 s or more off shows “turn on automatic date and time”.
- Unit tests can’t reach the network: `fetch` is stubbed to fail unless a test passes its own.
- The three rules (T5): shown above the contacts on the first visit, then a link to their own
  screen (`#/app/rules`); “seen” is kept in `localStorage`, and blocked storage just shows them
  again.
- Ukrainian, picked from the device language (`navigator.languages`); its catalog downloads only
  for Ukrainian visitors, and `<html lang>` follows. A message without a translation fails the
  build (`failOnMissing`). E2E checks the 320px layout in both languages.

- Stage 0 project: Vite 8, React 19 with React Compiler, TypeScript strict, Lingui, CSS Modules
  with dark and light design tokens.
- Landing page: hero with live codes, call-scenario demo (tabs), “How it works” carousel,
  “Why it works” cards, privacy section, honest status call to action.
- RFC 6238 TOTP on Web Crypto, verified against the RFC test vectors.
- Reusable components: Button, Card, Badge, CodeDisplay, Tabs, Carousel, Section,
  SectionHeading, Reveal, Icon.
- Tests: Vitest + Testing Library + axe (52 tests), Playwright E2E on desktop and mobile with
  WCAG checks in both themes.
- GitHub Actions: lint, type-check, coverage, audit, E2E, GitHub Pages deploy. Renovate config.
- Light and dark theme switch: a button in the header, a switch in the phone menu. The first visit
  follows the device (live, until a pick), the pick is saved. The new theme spreads as a circle
  from the button (View Transitions; at once with reduced motion or in older browsers).
  `theme-init.js` puts a saved theme on the page before the first paint: no flash.
- Language menu: English and Ukrainian by their own names, the current one on top and checked
  (a menu in the header, a radio group in the phone menu). The device language is the default,
  a pick is saved and applies at once, `<html lang>` included.
- Menu for phones and tablets (below 1200px): the page sections, the language and the theme.
  Phones had no way to jump to a section before.
- E2E: no text ends with a lone word on its last line at 320px, in English and Ukrainian.
- Tests: the pairing page (three ways in, Back for each mode); E2E: the footer sits at the bottom of
  a short screen.
- CI: E2E in Safari’s engine (WebKit, iPhone 15 profile) as its own job. It doesn’t block the
  deploy until its first runs are green; locally it runs with `WEBKIT=1`.
- “Open-source licenses” in the footer: the build writes `licenses.txt` with the licence of every
  bundled package (fonts under OFL, jsQR under Apache-2.0, the rest MIT/ISC).
- `npm run icons` regenerates the app icons from the logo.

### Changed

- The full header (sections, language, theme, app button) shows from 1200px, where it fits in
  every language; below, the menu. Below 420px the logo is the shield alone.

- Landing and README describe the real status: the web app works on this device today.
- Threat model reviewed for stage 1 (T7, T8, T9, T13 updated; T13 marked partial honestly).
- App screens: the way back is a link above the title (“← Back to contacts”, “← Other ways to
  pair”); the bottom of a screen keeps only its own actions.
- App screens start closer to the header on phones.
- “Pair with someone” on wide screens: one row per way in, the button on the right (no more
  buttons wrapping onto two lines).
- Landing: no fade-in on scroll. Motion stays only where something changes (the carousel, the
  live codes).
- Design pass for every width and height. One grid that starts at the logo; a wider desktop
  layout (1240px); app screens in one left-aligned 880px column, text lines at most 64
  characters.
- Landing sections fill the screen on desktop. Section links and the logo stop right under the
  header (`scroll-padding-top` instead of margins), so the first screen is no longer cut.
- Header: “My contacts” inside the app (marked as the current page there), “Open the app”
  elsewhere. On short landscape screens the header doesn’t stick; below 360px only the logo mark
  shows.
- “← Back” links: on hover the text gets brighter and the arrow nudges left, no underline.
- Contacts: one main button per screen (“My code” in a row is secondary); the Home Screen tip
  shows once there is a contact to keep.
- “Your code” and “Check a caller”: the code box and the field fit six digits instead of
  stretching across the column.
- Pairing by text on wide screens: the QR code on the left, the text and actions on the right.
- Headings wrap in balanced lines and text avoids a lone word on the last line. Ukrainian: short
  words stay with the next word and the last two words of a text stay together (no-break spaces
  in the catalog); two long headings shortened.
- `SECURITY.md` describes stage 1 (the on-device app), not the stage 0 landing page.
- CI: checkout doesn’t keep the token in `.git/config`, every job has a time limit.
- Dependencies updated: everything within its range, plus Testing Library jest-dom 8 and
  Fontsource 6; `npm audit` finds nothing, dev tooling included. TypeScript 7 and ESLint 10 wait
  until typescript-eslint and jsx-a11y support them.

### Fixed

- Parallel vault changes could overwrite each other; writes now run one at a time.
- `useTotpCode` could briefly show the previous key’s code after the key changed.
- Flaky accessibility test on live screens: axe now runs inside `act`.
- Opening a brand-new vault in two tabs at once could create two keys and make the first tab’s
  data unreadable; the key is now created with an atomic `add`.
- On 320–347px phones the landing page scrolled sideways: the code display sized its digits
  from the screen and pushed a `1fr` grid column wider than the screen. The digits now fit their
  own box (container query); E2E checks every screen at 320px and that the code stays inside its
  box at 320px and 1280px.
- A line across the page after moving to another screen with the keyboard: it was the focus ring
  of the whole `<main>`.
- Pairing messages to copy show in full instead of cutting the last line in half (where the
  browser supports `field-sizing`).
- A checked code is accepted only once (RFC 6238 §5.2): the same code typed again asks for the
  next one and doesn’t spend a try.
- The caller check keeps its tries, lock and last accepted code over a reload (saved per pair,
  no secrets), so “restart the app” doesn’t give a scammer three fresh guesses (threat model T1).
- Landing: “Overheard? Useless within a minute” instead of “in 30 s”. With the ±1 window a code
  stays valid up to a minute, so the old claim promised more than the app does.
- A catalog that fails to download on the first visit no longer leaves a blank page: the app
  opens in English.
- “How it works” carousel: the step timer is the bar’s own animation, so the bar and the slide
  change stay in step. It holds while the carousel is off screen, under the pointer or in focus,
  starts fresh after a click on a bar, and Pause works from the first step.
- “Try it” is in the header menu: the menu lists every section in page order (before, the demo
  was only reachable by buttons). Menu items never break in two.
- The footer no longer jumps down while an app screen loads (Lighthouse layout shift 0.115 → 0
  on a phone): the page is at least one screen tall and the content area takes the rest.
- “The three rules” link on Contacts has a 24px tap target (WCAG 2.5.8).
- Carousel arrows, bars and swipes stop the slide show: the icon turns to Start and the chosen
  slide’s bar is lit in full (it used to stay empty, frozen at zero, while the icon said playing).
- Carousel Start runs at once. The pointer is on the button, over the carousel, so the hover
  hold kept it frozen and Start looked broken; holds come back on the next hover or focus.
