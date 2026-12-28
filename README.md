# Pragnotsav 2K27

Website of the techno-cultural fest of ANITS, January 7 and 8, 2027. React 19, Vite 6, GSAP, Lenis, three.js and Supabase, on Vercel: https://pragnotsav-2k27.vercel.app/

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Once, to get the packages |
| `npm run dev` | The site while working on it |
| `npm run build` | The finished site in `dist` |
| `npm run phone` | The finished site for phones on the same Wi-Fi, with the security headers of the live site |
| `npm run film` | Records the intro, the flights and the peeks of the launch countdown again, after any change to the 3D college or the bird |

Copy `.env.example` to `.env.local` and fill in the two Supabase values. Without them the site runs on the content in `src/data/festData.js`. Vercel needs the same two values.

## Folders

| Folder | What is in it |
| --- | --- |
| `src/App.jsx` | Puts the pages together: home, department, gallery, map, FAQ, planner, Sys Admin |
| `src/components/layout` | On every page: header, footer, theme, install and back to top buttons |
| `src/components/home` | The parts of the home page, in the order of `App.jsx` |
| `src/components/department` | The page of a department and its event cards |
| `src/components/pages` | FAQ, gallery, map, planner, and the countdown shown while the site is off |
| `src/components/intro` | The campus film behind the home page, the flights and the title screens |
| `src/components/doodles` | The doodle of each department, one file each |
| `src/components/admin` | Sys Admin |
| `src/components/shared` | Pieces used by more than one page |
| `src/hooks` | Theme, sound, smooth scrolling, saved events, the flight of the sparrow |
| `src/content` | The content of the site: what the code starts with, what is saved over it, and saving |
| `src/data` | The starting content, with the events of each department in `events`, and the moments of the films |
| `src/lib` | Supabase, page addresses and small helpers |
| `src/styles` | One file for each part of the page, in the order of `main.css` |
| `src/campus` | The 3D college: `places`, `statues`, `bird`, `scene` (light, grass, surfaces), `kit` (shared pieces), `film` (player and sound) |
| `src/tools` | The film recorder and the campus viewer, not part of the site |
| `public/assets/film` | The recorded films |
| `supabase/schema.sql` | The tables and their access rules; run it again in Supabase after a change |
| `docs/campus.md` | How the college and the films were made |

`/record.html` and `/model.html` open the recorder and the viewer on the dev server.

## Sys Admin

At `/sys-admin`, with a password only. All content of the site can be changed there, and the kill switch turns the public site off and shows only the countdown, under the name of the fest or a title of your own, or only that title. Its launch timer (for some hours, minutes and seconds, or until a time on the clock) shows a countdown with a teaser and opens the site by itself. With "Principal opens the website" a Begin button opens it for everybody; only a device signed in to Sys Admin shows that button. The kill switch hides the page in the browser; it does not keep the content secret.

What is typed there is saved and live at once. An entry without a name is not shown on the website yet (`src/content/finished.js`).

Website views counts one view for each tab the live website is opened in. The database keeps one number for each day, and nothing about the visitors. Only Sys Admin can read it.

## Films and music

They are most of what a visit downloads. `src/lib/media.js` names a second host for them, the Cloudflare Pages project `pragnotsav-media`, which shows the folder `public` of this repository and follows every push to main. Safari and iPhones keep loading them from the website, and so does everybody when the second host does not answer. Its address also belongs in `media-src` of `vercel.json`.

## Events and rounds

The day and slot of an event are the ones at the fest. Rounds before the fest are added to the event in Sys Admin; the one at the fest is then shown as its final round. An event can also be on both days, or only before the fest. Schedule, department page, planner and every count of events follow by themselves (`src/data/eventTimes.js`).

What Pragnotsav itself holds before the fest is added in Sys Admin under Schedule, Before the fest. It is then in the schedule.

The events the departments have published are in `src/data/events`, one file for each department. After a department publishes new details there, raise its `fromPoster` number in `festData.js`: the saved copy in Supabase then gets them once, and later changes in Sys Admin count again. Phone numbers of people are not put on the site.

## Security

- Everybody can read the content. Only the one Sys Admin account can change it; the database enforces that, not the page. If the account changes, change it in `supabase/schema.sql` and in `src/lib/supabaseClient.js`.
- The publishable key is meant to be public. The secret key of Supabase must never be in this project.
- `vercel.json` sets the security headers. The small script in `index.html` is allowed by its hash: when it changes, the build stops and prints the new hash. A new outside service (fonts, videos, forms) has to be added there too.

## Credits

Music: "Lonesome Journey" by [Keys of Moon](https://keysofmoon.bandcamp.com/track/lonesome-journey), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), saved as m4a for this site. The licence asks for this credit.

Photographs: Penta Balaram Murthy. Mascot: drawn by Bada Teja, Mechanical Engineering. The portraits of the principal, the dean, the coordinator and the heads of the departments: anits.org.

## House rules

- Paragraphs are normal and justified, no bullet points on the site, no emojis.
- A department page shows only its own fest.
- No people, number plates, phone numbers or shop names in the 3D college.
- Respect reduced motion.

## Still open

- To be announced, and shown so on the site: all details of the events of VINIRMITHI and its Instagram page, the fees and prizes of RADIAN, the fees of ARC and CHEM FLARE, some days and prizes of the other fests, the email of ELEKTRA, the sponsors of every department but CSM, the number of colleges, and the time of the valedictory. Fill them in in Sys Admin.
- The LinkedIn link in the footer goes to the college, not to a Pragnotsav page.
- Not yet tried on a real phone.
