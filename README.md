# Portfolio

Next.js (App Router), TypeScript, Tailwind CSS, Motion.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
npm run check    # lint and build, run it before each merge
```

Versions are listed in [CHANGELOG.md](CHANGELOG.md). To save work or return to an older version, see [docs/going-back.md](docs/going-back.md).

- **Text and links:** `src/content/portfolio.ts`. Fill in a project's `github` or `demo` and its button appears.
- **Desk artwork:** `public/desk` (landscape) and `public/desk_mobile` (portrait), placed with their `positions.json`. After changing any of these files, run `npm run scene`: it rebuilds the shadows, glows, blurred edges and the night version (lamp off) in `src/components/desk/assets`.
- **The right side of the room:** `src/components/desk/right`. Its text and the certificates are in `room` and `wall` in `src/content/portfolio.ts`. After changing a picture in `artwork/room-right`, or the CV, run `npm run room-right`: it hangs the certificates, cuts out the curtains, lights the room and draws the page of the printer.
- **What each object opens:** `src/components/desk/scene.ts`.
- **The desk:** `<Desk />` in `src/components/desk`.
- **Adem waving, and his link to LinkedIn:** `src/components/desk/Adem.tsx`. The address is `linkedin` in `src/content/portfolio.ts`.
- **How the objects arrive after the ball:** `src/components/desk/arrivals.ts`: when each one comes (`ARRIVALS`, in screen heights scrolled) and how it moves.
- **The story:** `<Story />` in `src/components/story`. `timeline.ts` says when everything happens, in screen heights scrolled. Pictures and positions are in `public/story`, captions in `story` in `src/content/portfolio.ts`.
- **The first page:** `<Gate />` in `src/components/gate`, where the visitor picks the story or the desk. Its text is in `gate` in `src/content/portfolio.ts`. It shows the same pictures as the story and the desk: after changing one of them, run `npm run gate` to rebuild the blurred versions. Links to a project skip it.
- **All together:** `src/components/Experience.tsx` places the first page over the rest, puts the desk under the end of the story, and connects "Skip story", the football and the "Home" button.
- **The assistant in the laptop:** `src/components/desk/Assistant.tsx`. `src/lib/ask.ts` finds the answers in `src/content/portfolio.ts`, in the browser, without a language model. New text is searchable right away. Its own words and the example questions are in `assistant` and `questions`.
- **Under the desk:** `src/components/after`: experience (`Pitch.tsx`), skills (`Toolbox.tsx`), education (`Background.tsx`), contact (`Contact.tsx`) and the menu (`NavBar.tsx`). Their text is in `after`, `experiences`, `skills`, `education`, `certifications` and `languages` in `src/content/portfolio.ts`. The contact form has no server: it opens the visitor's email app.
- **Social preview:** `src/app/opengraph-image.jpg`.
- **The address of the site:** `siteUrl` in `src/content/portfolio.ts`. The link previews, `sitemap.xml` and `robots.txt` use it.
- `private/` holds the original CV, with the phone number. It is ignored by git: keep it out of `public/`.

## Project pages

Each project opens on the whole screen, with its own animation and its own link: `/#vermeg`, `/#gymz`, `/#chestxpert`, `/#twitter`, `/#teachini`, `/#english`.

- **Adding your details:** fill in `details` of the project in `src/content/portfolio.ts`: problem, role, steps, challenge, results and screenshots, in French and English. The entry of ChestXpert shows the format. Empty parts are hidden on the site. With `npm run dev` they appear as dashed boxes, to show where they go.
- **Screenshots:** put them in `public/projects/<project>/`, then list them in `details.screenshots` with their size in pixels.
- **The animations:** one file per project in `src/components/projects/scenes`, with its colors and its timing (`times`, in seconds). The enlarged objects are drawn in `drawings.tsx`.
