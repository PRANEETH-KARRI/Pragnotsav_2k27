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

### Git
- Pushed 49 changed files to `origin/main` in commit `87dbf54` (December 21, 2026).
- Pushed right-click, coordinators and branch theme changes in commit `f37812f` (December 21, 2026).

## Open Items

- Admin edits save only in this browser. Other visitors will not see changes until a database and backend are added and login moves to the server.
- Replace mock sponsor names in admin.
- Replace sample footfall and college numbers in admin.
- LinkedIn footer link still points to `https://www.linkedin.com/school/anits-visakhapatnam/`. Need the real Pragnotsav page URL.
- Add a full `og:image` URL after the site gets its live domain.
- Requested but not started: redesign so the site does not read as a "plain text board". Need the inspiration link or image and the target section. Clarifying question was skipped.
