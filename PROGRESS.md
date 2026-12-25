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
- (Removed later) Reminder button now downloads a real `.ics` calendar file with correct dates, location and description. Fixed double-slash escaping bug.
- Prize pool fixed from INR 4,50,000+ to INR 6,00,000+ (department totals sum to INR 6,02,000). Updated meta, FAQ and stat text to 6L+.
- Removed placeholder "Website Views" stat. Stats band now shows Engineering Departments, and Competitions and Departments recalculate from data.
- Home stats editable in admin under Fest details. Footfall is 7,000 (the user's number); colleges is a sample. Competitions and Departments fields are locked and counted automatically.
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
- Campus rebuilt from the user's marked satellite map and drone video (reference only, no imagery used): double road from the corner gate, ground with open stage, admin block, then CSE / ECE and CHEM / EEE with the walkway between, ending at the U-shaped Mechanical block, cross road, hospital, playground, CSD / CSM block, town houses. Surfaces live in `src/components/intro/campusKit.js` (painted land sheet, roofs, solar tables, one instanced building material).
- Campus as a model to look round: `/model.html` on the dev server (`src/model/viewer.js`), not part of the built site. `src/model/exportGlb.js` writes the .glb and `src/model/campusMap.js` the aerial A4 map; `src/model/flatMap.js` is the plain 2D map (its positions are typed in, so change both when a building moves). MECH is the straight block at the far end of the walkway, facing the admin block. Block letters follow the layout board at the college gate; what is in Blocks G, H and I follows the signs on them. Finished copies are in `college-3d-model/`; they do not update by themselves.
- No fest name on the gate. Nothing stands outside it any more: the lamp pillar was removed when the bird moved to the idol (December 24).
- One scale everywhere: 1.4 scene units to a real metre (`REAL` in campusScene.js, `SCALE` in campusKit.js); the .glb is written in true metres. Gate to admin block is about 70 m by the satellite scale bar; gate, road and building details are estimated from photos.
- The user is going through the campus place by place with photos (reference only, nothing pasted in; no people, number plates or shop brands copied). Done so far:
  - Outside main gate: `mainGate.js`.
  - Left side of the double road: `entryRoad.js` (divider, boards, bank, shops, shrine, cycle shed) and `buildHospitalFront` in `frontages.js`.
  - Right side of the double road and the lawn edge: `lawnSide.js` (kerb, footpath, copper-red hedge, neem trees, planted island), planted with `greenery.js`. Leaves thin out with distance (`thinOut`) to keep the home screen quick.
  - Admin front: `buildAdminFront` in `frontages.js` (tower, open lobby, canopy on four columns, blue bays, welcome boards on the left only).
  - Admin to the ground, and the right wing road: `groundSide.js` (curved bay with hedge and clipped trees, sandy way in, ground, volleyball net, open air stage, west wall, drooping trees along the wing, green netting at the end), canopy and lobby in `frontages.js`, the lobby's Saraswati statue in `saraswati.js`, shared kerbs, lines and lamps in `paths.js`. Flats beyond the wall are in `campusScene.js`.
  - Entrance hall: `lobby.js` (marble panels with brass strips, tiled floor, gallery open to the floor above, fire main, corridor and garden door).
  - Admin back to CSE and ECE: `adminBack.js` (open corridors, both wings, path with stepped kerbs, the two lawns, ECE road, the walls of CSE and ECE that face Admin). Shiva statue on the ECE side: `shiva.js`. Planting and details behind Admin are not drawn when the camera is in front of it, nor in the puddles (`gardenHidden`, `behindAdmin` in `campusScene.js`); bare walls stay, because a corner of CSE shows from the gate.
  - The idol in the shrine before Admin is Vinayaka (`vinayaka.js`), confirmed by the user.
  - `bounce()` in `campusKit.js` brightens covered places; `mobile` (short side under 600 px) draws far fewer leaves, so check plants at desktop size.
  - Side road: `sideRoad.js` (main panel room across the end of the ECE road, outer wall of Admin, backs of ECE and EEE, tree row with bikes and bench, small white and tan stores, high tension yard, results board of EEE). Same metres as `adminBack.js`; not drawn from the gate side (`sideHidden`). Building fronts shared through `wallKit.js`. The phone number on the panel room sign, the wall graffiti and people are left out on purpose.
  - Admin to CSE, ECE, CHEM and EEE: `walkway.js` (the four fronts with name boards, ramps and entrance corridors cut into the blocks, floor boards, stepped kerbs, mast trees, asphalt lane towards the playground, dirt track on the CSE side). End walls of all four blocks: `endWall` in `wallKit.js`; the drooping trees are `mast` in `greenery.js`. Student names, faces and sponsor logos on the banners are left out. Upper floors on the ECE board and most of the EEE board were hidden in the photos, so they only say class and faculty rooms.
  - Mechanical end of the walk: `mechSide.js` (front with entrance tower, boards and ramp; wings; amphitheatre with black seats, red stairs, slate floor and tiled stage on the CHEM side; road to Block G on the EEE side with bikes, palmyra palms, sandy court and automotive hub). The wings of Mechanical were shortened so the road has its real width. Company names on the placement board are left out.
  - Across the side road: `blockSide.js` (basketball court beside EEE, the concrete path that carries on from the EEE - Mechanical road, end wall of Block G, the blue I block with its stair tower, entrance steps and "CSE (Data Science)" board, retaining walls and red soil). The court and Blocks G and I were moved to where the photographs show them: the court runs beside EEE and the blocks start past the path. `emblem.js` is the Silver Jubilee emblem on the stage wall, `garage.js` the painted shutter and sign of the Mechanical Garage. Graffiti on the garage and the bin maker's name are left out.
  - Block G, Mechanical's side and back, Civil and the way out: `exitSide.js`, with its boards, murals and tiles drawn in `exitArt.js`. Block G is Information Technology (it also carries the CSE Cyber Security board and the chemistry labs), Block H is Civil Engineering, Block I is CSE (Data Science); the old separate canteen building is gone. Lengths of G, I and H, the width of the gap (13.5 m) and the distance to the exit gate are estimates. Left out on purpose: people, names and companies on the placement board, contact lines, graffiti, rubbish bags, maker's names. Not drawn when out of the picture or hidden by Admin (`exitHidden` in `campusScene.js`).
  - The canteen way: `canteenSide.js` (called by `exitSide.js` with its own kit), boards and wall paintings in `canteenArt.js`. White end wall of Block G with the menu board, the court between Blocks G and I with open corridors on two sides (`I.yard` in `blockSide.js`), the paved path to the I block, the canteen front on the ground floor of Civil, its second stair tower, and the bike lane behind Civil. The caterer's and the drink maker's names are replaced by "ANITS Canteen" / "Food court", and the painted figures by our own pictures. Width of the court (11.6 m) is an estimate.
  - Behind Mechanical stands one block only (`REAR` in `exitSide.js`), facing Civil over the yellow wall. The gate now has its two blue leaves, canvas shade, table and chairs, and the cream guard room with the blue sheet roof. Its rear wall, with the bamboo scaffolding, stands nearer the gate since the photos from outside.
  - Outside the back gate: `gateYard.js`, with its boards drawn in `gateArt.js`. College board over the gate, grey wall with hedge and striped kerb, guide board at the fenced corner, bus parking, the olive block with the dining rooms (stairs, "Dining room" sign, green hall) and the glass door of the Incubation Centre under its corner, the cream and the scaffolded white block opposite, bike parking, and the lane along the dining block to the hospital road. Sizes are estimated from the photos; the far part of the lane and the back of the blocks were not in them. Left out on purpose: people, number plates, phone numbers, bus and caterer names.
  - `/model.html` has a "360 view, bus parking" button: the camera stands still in the yard and turns all the way round (`STAND` in `viewer.js`).
  - Tree limbs are single tubes (`limbTube` in `greenery.js`), so trunks have no step at the joints. When exporting the .glb, open `/model.html` in a window at least 600 px high, or the lighter phone version is written.
  - No people anywhere on the campus for now (the user asked for them to be removed).
  - Still to come: the rest of the campus, place by place.
- Restyled as a cute baby sparrow after a painted reference: milky brown cap, cream face, peach cheeks, small bib, large glossy eyes.
- Guide character: the bird from the pen drawing, modelled in 3D (`src/components/intro/bird.js`) with layered plumage and individually placed wing feathers.
- The intro is a video (December 25), recorded picture by picture from our own 3D college, so it starts at once and does not depend on how fast the phone draws. Four files in `public/assets/film`: `wide` (laptop) and `tall` (phone), each dark and light, H.264, 60 pictures a second, every picture the mean of three moments (`record.html`, `src/model/record.js`, `src/model/mp4.js`). **After any change to the college, the bird or the film, record again:** `npm run film`, open the address it prints, press the four buttons one after the other (all 44 films take 1.5 to 4 hours on the laptop; leave it alone meanwhile). It also saves the last picture (`.webp`, the home page before the 3D is there) and the moments of the wing strokes and the bell for the sound (`src/data/film`). `CampusStage.jsx` plays it, opens the page on its last picture, and fades to the living 3D when that is ready. While the film plays only the 3D file is loaded and the statues are shaped in their workers: building or drawing anything on the page makes the film stutter (measured: 215 of 1657 pictures lost). After it the 3D is built in short steps that wait while the visitor scrolls (`calm`). No film within 9 s, or 4 s waiting for the network: straight to the home page. No WebGL, 2 GB of memory or less, data saver, or a home page under 10 pictures a second: the still picture stays and there is no 3D.
- Film (27.6 s, December 25, the user's story): while the film loads the opening shows the Silver Jubilee crest (`.intro__crest`); the same crest stands behind it in golden dots (`goldDots.js`, same size and place, see `CREST`). It scatters by itself and the dots rush past us, then a short drop through a cloud; **no bird in the opening**. Four close looks at the college (`closeUps` in `campusScene.js`: main gate, double road, low across the ground, up the front of Admin), melting into each other (`uMelt` in `filmLens.js`); no Hanuman, and never outside again after the gate. Then the ANITS letters on the roof and the sparrow for the first time: it comes out from behind the A and stands **beside** it (`HOPS`, `STAND`, `FACING`, `strut`); it does not climb on the letter. It dives off the ledge, and the picture changes to what it sees (`DIVE`, `CUT.dive` to `CUT.meet`): over the canopy, low over the grass, round the volleyball net, along the open auditorium and back to the college. The blades of grass (`grass.js`, `openMeadow()`) are only there while recording. Before the canopy the sparrow comes up from below (`GUIDE`), flies in under it, through the hall and lands beside the lamp at the feet of the idol.
- Surfaces in the films: `finish.js` (December 25) gives everything its own material: 16 procedural textures with relief (plaster, concrete, wood, bark, asphalt, soil, stone, steel, car paint, glass...), chosen per piece by colour, thickness and shape (`guess`), or by `userData.stuff`. Blotches and rain streaks run over whole walls, so no two are alike. Reflections come from pictures of the campus taken at `SPOTS`, melting from one to the next as the camera moves; soft shade in corners and under ledges comes from the depth of the picture (`shade`). Only with `createCampusScene({ fine: true })`, which the recorder uses: the live home page stays as light as before, and inside the hall the finish fades out so the last picture of the intro matches it. The films have 3.3 Mbit/s (laptop) and 2.1 (phone): with less the textures blur away.
- When a film starts (`enough` in `filmPlayer.js`): only when so much has loaded that it plays to the end without stopping. On slower internet (about 1.6 Mbit/s) the title screen comes after 3.5 s instead, and the intro is left out after 9 s. Checked December 25 in Chrome: laptop shape, evening, all nine departments and back, at most 6 pictures lost of 1657; phone shape, day, wing sounds within 0.03 s; Fast 4G and Slow 4G without a stop. Not yet on a real phone.
- Film look: `filmLens.js` is one pass over the finished frame (edge streaks, bloom, sun glow, film curve, dark corners, grain), faded by `uLook`. Skies and shadows are kept per mood, so changing the light at a cut does not stall.
- The lit deepam (`deepam.js`, shape of the fest logo) stands on the idol's own granite base at her feet, 33 cm wide, no separate table; the bird beside it is 21 cm tall. The statue (`saraswati.js`) was resculpted in finer detail, still after the photos.
- All statues resculpted from the user's photos with one kit, `sculpt.js` (limbs, torso, garlands, gems, gold scrolls, airbrush shading): Hanuman at the main gate (`hanuman.js`), Vinayaka (`vinayaka.js`) in a carved stone mandapam (`shrine.js`), Shiva (`shiva.js`), and finer sari, swan, veena and crown on Saraswati. `enamel()` in `campusKit.js` is the outdoor paint; it engraves anything gold. Lamp, marigolds and the granite base also got more detail. No measurable cost per frame.
- Hands and feet (`handForm.js`, December 25): each is one blended skin over bones, with heel, arch, ankle, jointed toes and fingers and nails. `S.foot` takes the ankle, the way the toes point and the way the leg leaves (`shin`), so the ankle bends properly; `S.hand` takes wrist, direction and palm. `cell` sets how fine they are and is most of their build time. The swan has webbed feet, the bird jointed toes with claws.
- "Add dates to device calendar" button and its `.ics` code removed at the user's request; "Save in Google Calendar" stays.
- Flight of the bird (`wings.js`, December 24): each wing has a shoulder, elbow and wrist and about 105 single feathers in 7 rows. It stretches and bends on the downstroke, closes on the upstroke. `wingClock` gives quick strokes with short rests; the bird half closes its wings in the dive, leans into turns, and brakes with its feet out before it folds up by the lamp. `FLIGHT_PITCH` is how level it flies. Feather pictures are drawn in `featherSheet`, body colours in `bodyColour` (`bird.js`).
- "Intro" button with a replay icon at the right edge of the hero, level with the countdown and clear of the bird (`handleReplayIntro` in `App.jsx`, `replay` in `CampusStage.jsx`), white in light theme and dark in dark theme. Hidden with reduced motion and when there is no 3D.
- Theme follows the device, light or dark, also when it changes while the page is open. The theme button changes it for that visit only; nothing is stored.
- Speed: `patches.js` cuts the heavy meshes into patches; `leaveOut` skips what is out of the picture, and `survey` finds once what walls hide from the home view. `explore.keepAll(true)` turns that off to compare pictures (they were identical). Clouds, flight and home each have their own sharpness (`ratios`).
- The last shot stays as the hero backdrop: `CampusStage.jsx` owns one canvas for both. The bird blinks, looks around and follows the mouse. Sunset in dark theme, golden morning in light theme.
- `campusScene.js`: `seek(t)` draws any film moment exactly; `prepare()` times the device and picks a resolution. Trees are photographed once from a leaf-by-leaf model; the forecourt reflection is a live mirrored view.
- No WebGL: the film and then its still last picture. Reduced motion: no film, still scene.
- Paragraphs are normal paragraphs, justified with hyphenation (one rule in `main.css`); no bullet points (the user's wish). The Sys Admin login has only the password field; a fest search with no match says so.
- Outside the college: the website's scene builds nothing there but trees, the road and its shops. `createCampusScene({ surroundings: true })` (used by the 3D map viewer) adds the hospital, the flats and the blue block. The random town houses are gone from both. The road before the gate is 15 units wide, 30 from the gate, without painted lines (the user's wish). Its shops are in `roadShops.js`: a row left of the gate and a row across the road; their number, order and look are invented, no photos yet.
- Loading (December 25): `renderer.debug.checkShaderErrors` is off because asking for shader logs held up the first picture by about 2.5 s; switch it on to debug a shader. The pauses while loading (`nextFrame` in `CampusStage.jsx`) use messages, not timers, because browsers slow timers to one a second in a tab that is not shown.
- Speed (December 25): the site builds only what the film and the home page show. The walkway, side road, MECH and Blocks G, I, H are only built for recording the flights (`openRear()`), and are left out of the website's files (`WHOLE` in `campusScene.js`: on in development and with `mode: 'campus'`). The 3D map viewer builds everything at once, with the yard outside the back gate (`surroundings`); build it with that mode. The scene is built in stretches (`breathe`) so the page stays awake. Fonts no longer hold up the page, `vercel.json` lets browsers keep the built files. On the slow laptop the wait went from about 13 s to about 9 s. Measure only with the browser pane showing: a hidden pane runs at 12 fps.
- The intro starts at once and hides the wait for the kill switch check. Returning visitors still get the short blank wait.
- Official ANITS logo on the gate pillar and signboard (`public/assets/anits-logo.webp`).
- Light theme recoloured: deeper sky blue page, navy and gold blocks, tinted cards.
- Countdown isolated in its own component so the page no longer redraws every second.
- The Jubilee crest moved from the hero to the About section when the 3D hero is shown.

### Logos and flask rainbow
- ELEKTRA logo cut out of its dark background. Logo framing now always comes from `festData.js`, so older saved content cannot bring the black box back.
- Silver Jubilee emblem redrawn in the same pale white as the Student Council one, without the blue disc (`anits-jubilee-white.webp`). Dashed circles around emblems removed.
- About section: full-width card showing one large logo at a time, in order: ANITS, Student Council, then all departments.
- Department pages: card slides through department logo, ANITS, Student Council. A page shows only its own fest: no links to the other departments.
- Chemical flask doodle: hold it, or tap it four times, and a rainbow pours out (`flaskRainbow.js`).

### Git
- Pushed 49 changed files to `origin/main` in commit `87dbf54` (December 21, 2026).
- Pushed right-click, coordinators and branch theme changes in commit `f37812f` (December 21, 2026).
- Pushed 33 changed files (orbital intro, scroll doodles, transparent logos, Supabase scaffolding, cleanup) to `origin/main` in commit `898ee0e` (December 21, 2026).

## Open Items

- `public.fest_content` exists but is empty until the Sys Admin signs in once (auto-seed). Confirm a row exists afterwards.
- Replace mock sponsor names in admin.
- Replace the sample college number in admin. If the live site still shows the old footfall, set 7000 in admin under Fest details.
- Lamp (December 25): the flame grows first, then its light spreads over Saraswati and the hall (`alight` and `spread` in `campusScene.js`).
- Sound (December 25): `campusSound.js` makes everything in the browser, no recordings: veena notes in raga Hamsadhwani over a soft drone, a wing sound per stroke (`strokes`), a bell when the lamp lights, a chirp. Off until the visitor presses the speaker button (header, or bottom left during the intro).
- Tapping the sparrow on the home page (`.tap-bird` lies over it, placed by `birdSpot`): chirp, then two hops, then a flap, in turn.
- Phones (December 25): `statues.js` shapes the statues and the shrine in two workers (`statueWorker.js`, `carve.js`) while the page builds the rest; phones get coarser statue surfaces, and the site no longer builds Hanuman (the map viewer does). `prepare()` turns on the lighter version (no floor reflections, no light shafts) when a device cannot keep up. Chrome with a phone screen, Fast 4G: processor slowed 2 times, 3D ready in 12 s; slowed 4 times, 39 s (was 63 s). The film no longer waits for it: slowed 4 times it starts after 5.8 s and loses 4 of 1657 pictures, and the living 3D follows 18 s after its end. Not yet tried on a real phone.
- Phone test: `npm run phone` builds a copy without Supabase and serves it on the Wi-Fi (port 5198). Open the printed Network address with `/?check` on the phone: a panel shows load time, pictures a second and sharpness.
- On the home page the header is always 80px high for the layout; on phones the second row of links hangs over the hero.
- Flights to all nine departments (December 25): clicking one shows the campus and the sparrow flies from the lamp through the back of the Admin hall. CSE, ECE, CHEM, EEE and MECH go along the walkway to their own doors; IT (Block G), CSM, CSD (both Block I) and Civil (Block H) go up the walkway and right into the road between EEE and Mechanical (`ROADS`, the user's wish), then along the side road (`TURN`), never over the roofs. CSM ends at the front of Block I; CSD goes on past IT into the canteen way and is seen from the canteen front at the back entrance of Block I. These four long ways are played faster (`HASTE`) with a wider lens and stronger streaks (`rush`). All end alike: the sparrow rises to the middle, turns to us and opens its wings (`show` in `carry`), and the bird leads a little below the eye with its tail spread (`lead`), and then the title screen of the department (`PageTransition.jsx`) falls over it and the page changes behind it. Going home plays a short flight back. **These are films too** (`<department>-<wide|tall>-<dark|light>.mp4` and `back-...`, times of the title screen (`arrive`) and the wings in `src/data/film/flights-*.json`), so they work right after the page opens and on phones without 3D. Pointing at or touching a department (`data-flight`) already loads its film; `filmPlayer.js` plays it, `CampusStage.jsx` (`tour`) puts it over the campus, `App.jsx` (`startTour`, `landTour`) changes the page. A film that does not start within 3.5 s (1.8 s for the way home), data saver or reduced motion: only the title screen. Each way is a few points in `TOURS` in `campusScene.js`; `layTour` makes the camera and bird path for the screen, `clearTours` cuts back leaves in the way. After changing any of it: `npm run film`, then Flights, laptop and Flights, phone.
- LinkedIn footer link still points to `https://www.linkedin.com/school/anits-visakhapatnam/`. Need the real Pragnotsav page URL.
- Add a full `og:image` URL after the site gets its live domain.
- Requested but not started: redesign so the site does not read as a "plain text board". Need the inspiration link or image and the target section. Clarifying question was skipped.
