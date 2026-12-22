# Pragnotsav 2K27 - Progress Log

Last updated: December 21, 2026

## Project

- ANITS Silver Jubilee techno-cultural fest website.
- Stack: React 19, Vite 6, GSAP, Lenis, lucide-react.
- Fest is two days only: January 7 and 8, 2027.
- Preview runs at http://127.0.0.1:5173/ (Vite dev server).
- Build: `npm run build`. Graph: `graphify update .`.

## Working Rules

- Keep the neon fest theme: cyan, violet, crimson and gold on navy. Gradient buttons, hologram crest, mouse effects, tilt/glare cards, glass pill nav, page transition and first-load intro stay.
- No grid backgrounds. No emojis. Sentence case copy. Respect reduced motion.
- Keep mock data until a real database and backend exist. Admin login is a browser-only mock.

## Completed

### Two-day fest update
- All dates changed to "January 7 - 8, 2027" across meta, index.html, intro, transition, planner, experiences, FAQ, rules, gallery and calendar link.
- 9 Day 03 events moved to Day 02. Schedule now has Day 01 (14 events) and Day 02 (28 events), 42 total.
- Day filters show only All Days, Day 01 and Day 02. No stale Day 03 text.

### Cleanup and speed pass
- Removed unused packages: three, vanta, playwright-core, browserless.
- Removed BROWSERLESS.md, .env.example, scripts/browserless-check.mjs and the browserless script.
- Deleted unused logo images. Converted heavy images to WebP. Assets 1.3 MB to 340 KB.
- Lazy-loaded DepartmentPage and AdminPage. Preload hero image. Add lazy loading to images.
- Main JS bundle about 469 kB (gzip 154 kB). Build has no chunk size warning.

### Theme and polish
- Restored navy colour tokens, hero aurora blobs, scroll progress line, nav underline, pulsing section dot, arrow nudge, CTA breathe, section washes.
- Gradient stat numbers, flowing timeline rail, step-card hover, gallery note glow, footer social panel, back-to-top button.
- GSAP ScrollTrigger reveals, mouse effects, tilt/glare cards, hologram foil rings and scanlines.
- Page transition watermark and title. Intro curtain once per session with skip button. Intro not shown on department pages or admin.
- Contrast check: 28 colour pairs, 0 AA failures.

### Admin content manager
- Admin at `#/admin`, lazy-loaded, no public header, footer or intro.
- Mock login: username `admin`, password `pragnotsav2027`.
- Session flag in sessionStorage: `pragnotsav_2k27_admin_session`.
- Content stored in localStorage: `pragnotsav_2k27_content`, shallow-merged over defaults.
- Tabs: Fest details, Departments and events, Schedule, Experiences, Sponsors, FAQ and legacy.
- Verified: login gate, edit to live update, reload persistence, Reset to mock data, logout.

### Visitor impact audit
- My Planner saves events to localStorage: `pragnotsav_2k27_saved_events`. Verified it stays after reload and clears with Clear Planner.
- Reminder button now downloads a real `.ics` calendar file with correct dates, location and description. Fixed double-slash escaping bug.
- Prize pool fixed from INR 4,50,000+ to INR 6,00,000+ (department totals sum to INR 6,02,000). Updated meta, FAQ and stat text to 6L+.
- Removed placeholder "Website Views" stat. Stats band now shows Engineering Departments, and Competitions and Departments recalculate from data.
- Home stats editable in admin under Fest details. Footfall and colleges are sample numbers. Competitions and Departments fields are locked and counted automatically.
- Dynamic counts replace hardcoded "9" in hero, department section, page transition, About and Footer.
- FAQ mock text no longer hardcodes 9 departments or old day counts.
- Browser tab title follows fest name and edition from content.
- Admin notes warn that sponsors and home stats are mock data.
- Disabled admin inputs get a dimmed style.
- Verified in preview: stats show 12,000+, 150+, 9, 36; saved planner event persists after reload; calendar file values correct; mobile home, mobile menu and mobile admin look right; desktop home looks right.
- Build passes, graph updated.

### Local environment
- Browserless API key saved as `BROWSERLESS_API_KEY` in gitignored local `.env`. No code uses it. Rotate the key because it was pasted in chat.

### Visitor protection
- Right click context menu is disabled on the site. It stays available inside admin text fields.

### Department coordinators
- Added `studentCoordinators` (convener and co-ordinator) to all 9 departments in `festData.js`.
- Department pages now show student coordinators under the faculty section.

### Branch page theme
- Each department page now uses a blurred logo background in the hero and a page background tinted by the department accent colour.

### Transparent logos & hologram emblem
- Converted remaining non-ECE department fest logos (`vinirmithi.webp`, `radian.webp`, `spirit.webp`, `arc.webp`, `ignition.webp`) to transparent `.webp` cutouts and cleared the 2px top border artifact on `cursors.webp`, keeping `elektra.webp` (`ECE`) framed on dark (`logoTone: 'dark'`).
- Set `logoTone: 'clear'` in `src/data/festData.js`, bumped `CONTENT_STORAGE_KEY` to `pragnotsav_2k27_content_v9` in `src/content/ContentContext.jsx`, and added a Light-mode drop-shadow for clear emblems in `src/styles/main.css`.
- Switched the `ANITS Student Council` slide in `src/components/HologramCrest.jsx` to `/assets/student-council-holo.webp` across Light and Dark modes (removing the white rectangular card background in Light mode).

### Cinematic space intro, transitions & branch navigation
- Added Act 1 deep-space orbital zoom-in (`IntroCurtain.jsx`, `src/styles/main.css`) with a 240-star 3D `<canvas>` dive, centered concentric SVG reticle, `ORBITAL DESCENT` / `ALT 420 KM` HUD, and horizon flare leading into Act 2 (`PRAGNOTSAV 2K27` Silver Jubilee reveal, `INTRO_SEEN_KEY = 'pragnotsav_2k27_intro_seen_v2'`).
- Slowed `PageTransition.jsx` drop/hold/lift pacing (`~2.3s` timeline) and extended `IntroCurtain.jsx` reveal hold and exit timing.
- Updated the branch top-left button in `src/components/DepartmentPage.jsx` to `Home` (`navigateHomeSection('top')`) and updated `SECTION_CUT_CARDS.departments` in `src/App.jsx` to display `Pragnotsav 2K27` (`2K27` watermark).

### Scroll-reactive department doodles
- Added `window.scrollY` delta and velocity tracking (`c.scroll`) to `useRoamer` in `src/components/DeptDoodle.jsx` so all 9 department doodles react to page scrolling (`applyFloatScroll` for floating companions, track driving for `mech`/`civil`, bounce/ricochet for `chemical`/`eee`, orbital spin/glide for `ece`/`it`).

### Supabase scaffolding & cleanup
- Added `src/lib/supabaseClient.js`, `supabase/schema.sql`, and `.env.example`; `ContentContext.jsx` syncs with `fest_content` when configured and falls back cleanly to local defaults if the table is not yet created.
- Deleted unused `src/styles/tokens.json` and `public/assets/student-council-logo.webp`, removed dead `.multiply-on-light` CSS / `isCouncilLight` code and unused constant exports, and configured `manualChunks` (`vendor`, `motion`, `supabase`) in `vite.config.js` so `npm run build` finishes with zero warnings.
- Verified with `npm run build` (`vite v6.4.6`), `graphify update .`, and browser QA across Home, `#/fest/*`, and `#/admin` in Desktop and Mobile viewports.

### Sys Admin login and intro (December 21, 2026)
- Sys Admin sign-in at `/sys-admin` is password-only. The authorized email is sent automatically.
- Intro: see "Bird intro and living hero" below (replaces the cloud drop, map flight and first campus model).

### All content in Supabase
- Rules (participation steps, general rule groups) and section banner cards moved into the content model, so every content block now lives in the single `fest_content` row.
- New Sys Admin tabs: Rules and guide, Section banners.
- Supabase starts with no row. The first Sys Admin sign-in pushes the full existing dataset automatically; "Sync Supabase" pushes it again at any time.

### Kill switch and Sys Admin layout
- Sys Admin "Kill switch" section turns the public website off (blank black screen) or back on. Optional title, message and images show on the blank screen. `/sys-admin` always stays available.
- Visitors wait up to 2.5 s for the live Supabase setting before anything renders, so a kill switch never flashes the site; they also pick up changes when returning to the tab.
- Sys Admin reorganised: grouped sidebar (Site, Fest, Departments, Media, Information, Appearance, Danger zone), section title and description, clean header with save status, no email shown.

### Bird intro and living hero (December 22, 2026)
- Guide character: the bird from the pen drawing, modelled in 3D (`src/components/intro/bird.js`) with layered plumage and individually placed wing feathers.
- Film (about 9 s after a 2 s lamp opening): lamp flame in the bird's eye, branch, blue fins, ANITS roof letters, short cloud pass, PRAGNOTSAV stencil over the campus, dive, landing by the lamp at the main gate. Shaastra was used as a reference for pacing and finish only.
- The last shot stays as the hero backdrop: `CampusStage.jsx` owns one canvas for both. The bird blinks, looks around and follows the mouse. Sunset in dark theme, golden morning in light theme.
- `campusScene.js`: `seek(t)` draws any film moment exactly; `prepare()` times the device and picks a resolution. Trees are photographed once from a leaf-by-leaf model; the forecourt reflection is a live mirrored view.
- No WebGL: lamp opening, then the original hero. Reduced motion: no film, still scene.
- The intro starts at once and hides the wait for the kill switch check. Returning visitors still get the short blank wait.
- Official ANITS logo on the gate pillar and signboard (`public/assets/anits-logo.webp`).
- Light theme recoloured: deeper sky blue page, navy and gold blocks, tinted cards.
- Countdown isolated in its own component so the page no longer redraws every second.
- The Jubilee crest moved from the hero to the About section when the 3D hero is shown.

### Logos and flask rainbow
- ELEKTRA logo cut out of its dark background. Logo framing now always comes from `festData.js`, so older saved content cannot bring the black box back.
- Silver Jubilee emblem redrawn in the same pale white as the Student Council one, without the blue disc (`anits-jubilee-white.webp`). Dashed circles around emblems removed.
- About section: full-width card showing one large logo at a time, in order: ANITS, Student Council, then all departments.
- Department pages: card slides through department logo, ANITS, Student Council.
- Chemical flask doodle: hold it, or tap it four times, and a rainbow pours out (`flaskRainbow.js`).

### Git
- Pushed 49 changed files to `origin/main` in commit `87dbf54` (December 21, 2026).
- Pushed right-click, coordinators and branch theme changes in commit `f37812f` (December 21, 2026).
- Pushed 33 changed files (orbital intro, scroll doodles, transparent logos, Supabase scaffolding, cleanup) to `origin/main` in commit `898ee0e` (December 21, 2026).

## Open Items

- `public.fest_content` exists but is empty until the Sys Admin signs in once (auto-seed). Confirm a row exists afterwards.
- Replace mock sponsor names in admin.
- Replace sample footfall and college numbers in admin.
- LinkedIn footer link still points to `https://www.linkedin.com/school/anits-visakhapatnam/`. Need the real Pragnotsav page URL.
- Add a full `og:image` URL after the site gets its live domain.
- Requested but not started: redesign so the site does not read as a "plain text board". Need the inspiration link or image and the target section. Clarifying question was skipped.
