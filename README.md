# Pragnotsav 2K27

Website of the Silver Jubilee techno-cultural fest of ANITS, January 7 and 8, 2027. React 19, Vite 6, GSAP, Lenis, three.js and Supabase, on Vercel: https://pragnotsav-2k27.vercel.app/

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Once, to get the packages |
| `npm run dev` | The site while working on it |
| `npm run build` | The finished site in `dist` |
| `npm run phone` | The finished site for phones on the same Wi-Fi, with the security headers of the live site |
| `npm run film` | Records the intro and the flights again, after any change to the 3D college |

Copy `.env.example` to `.env.local` and fill in the two Supabase values. Without them the site runs on the content in `src/data/festData.js`. Vercel needs the same two values.

## Folders

| Folder | What is in it |
| --- | --- |
| `src/App.jsx` | Puts the pages together: home, department, Sys Admin |
| `src/components` | Parts of the page; `home` for the home page, `admin` for Sys Admin |
| `src/content` | The content of the site and saving it |
| `src/data` | The starting content, and the moments of the films |
| `src/lib` | Supabase and small helpers |
| `src/styles` | One file for each part of the page, in the order of `main.css` |
| `src/campus` | The 3D college: `places`, `statues`, `bird`, `scene` (light, grass, surfaces), `kit` (shared pieces), `film` (player and sound) |
| `src/tools` | The film recorder and the campus viewer, not part of the site |
| `public/assets/film` | The recorded films |
| `supabase/schema.sql` | The table and its access rules |
| `docs/campus.md` | How the college and the films were made |

`/record.html` and `/model.html` open the recorder and the viewer on the dev server.

## Sys Admin

At `/sys-admin`, with a password only. All content of the site can be changed there, and the kill switch blanks the public site. The kill switch hides the page in the browser; it does not keep the content secret.

## Security

- Everybody can read the content. Only the one Sys Admin account can change it; the database enforces that, not the page. If the account changes, change it in `supabase/schema.sql` and in `src/lib/supabaseClient.js`.
- The publishable key is meant to be public. The secret key of Supabase must never be in this project.
- `vercel.json` sets the security headers. The small script in `index.html` is allowed by its hash: when it changes, the build stops and prints the new hash. A new outside service (fonts, videos, forms) has to be added there too.

## House rules

- Paragraphs are normal and justified, no bullet points on the site, no emojis.
- A department page shows only its own fest.
- No people, number plates, phone numbers or shop names in the 3D college.
- Respect reduced motion.

## Still open

- Sponsor names and the number of colleges are samples: replace them in Sys Admin.
- The LinkedIn link in the footer goes to the college, not to a Pragnotsav page.
- Not yet tried on a real phone.
