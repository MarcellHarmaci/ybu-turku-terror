# Architecture — ybu.fi (Phase 0 findings)

Status: Phase 0 inspection, 2026-11-29.

**Decisions (owner, 2026-11-29):** admin option B on Firestore (6.1); club at `/club`; tournament under `/ybu/*` with 301s from old paths; English under `/en/...`. The URL alone decides the language (no `localStorage`); the admin area keeps an in-memory language switch. Firestore rules stay managed in the Firebase console (`firestore.rules` is git-ignored on purpose); the Phase 2 rule for `settings/site` must be added there (see "Site mode" below). Line endings are handled by the owner's git config.

## 1. Stack

| Area | Finding |
|---|---|
| Framework | React 19 + TypeScript, single-page app (SPA) |
| Build | Vite 7 (`npm run build` = `tsc -b && vite build`), Tailwind 4, shadcn/ui (Radix) |
| Router | `react-router` v7 in **library mode** (`BrowserRouter` + `<Routes>` in `src/RouteConfig.tsx`, paths centralised in `src/consts.ts` → `PATHS`) |
| Hosting | **Firebase Hosting**, project `ybu-turku-terror`. `firebase.json` serves `dist/` with a catch-all rewrite to `/index.html` |
| Deploy | GitHub Actions (`.github/workflows/deploy-production.yml`): push to `main` → `npm ci` → write `.env` from secrets → `npm run deploy` (build + `firebase deploy`) |
| Backend | No own server, no Cloud Functions. The client talks directly to **Firestore**, **Firebase Auth** and **Firebase Storage** (`src/firebase.ts`) |
| Env vars | `VITE_APP_FIREBASE_*` (public web config, baked in at build time), set as GitHub secrets |
| SSR / prerender | None. Crawlers get the empty `index.html` (title + one meta description) |

## 2. How content is stored today

- **Static tournament copy** (overview, fees, travel, accommodation, food, schedule, feedback, rules, signup texts): in **i18next locale files** `src/locales/fi.json` and `src/locales/en.json`. Structured lists (travel options, food places…) are JSON arrays read with `t(..., { returnObjects: true })` and rendered by `src/pages/visitor/Home.tsx`.
- **Hardcoded in components**: contact email `turkuterror@gmail.com`, Instagram `turkuterror`, a WhatsApp group link (`Home.tsx`), the signup deadline `31.7.2026` (`Signup.tsx`), and the image paths.
- **Dynamic data in Firestore**:
  - `url/{id}`: Google Sheets CSV URLs for the game list, schedule and standings (adults + juniors), edited in the admin area and rendered by `CsvTable`.
  - news articles (rich text, edited with TipTap in the admin area).
  - team and junior signups (written by the public signup forms).
  - `admins/{uid}`: `{ approved: boolean }`, the admin allow-list.
- **Firestore security rules are not in the repo.** They are presumably managed in the Firebase console, which needs to be confirmed. (The "Update rules" commits change the *tournament* rules text, not Firestore rules.)

## 3. Existing routes

| Path | Page |
|---|---|
| `/` | Tournament home (YBU info) |
| `/rules` | Tournament rules |
| `/sign-up`, `/sign-up-junior` | Team signup forms (Firestore) |
| `/news` | News list (Firestore) |
| `/teams` | Teams (hidden from the sidebar) |
| `/game-list`, `/schedule`, `/standings` | CSV tables from Google Sheets |
| `/junior`, `/junior/game-list`, `/junior/schedule`, `/junior/standings` | Junior tournament |
| `/admin` + `/admin/news`, `/admin/tournament/*`, `/admin/junior/*` | Admin area: Firebase Auth login/register, then wait for `admins/{uid}.approved` |

Layout: a shadcn sidebar (`src/layout/visitor/VisitorSidebar.tsx`) with a language select and a theme toggle in the footer. There is no top header/footer.

## 4. Assets

`public/`: `terror-logo.png` (also used as the favicon, though declared as `image/svg+xml`), `ybu-header.jpg`, `beach-map.png`, `beach.svg`, `vite.svg` (unused). No club or training photos yet.

## 5. i18n

- i18next + react-i18next, one `translation` namespace, `fi` default, `en` fallback.
- The language lives **only in memory**: not in the URL and not persisted. A reload resets it to Finnish.
- en/fi have the same key structure.

## 6. Proposal

### 6.1 Admin option (Phase 2): **B, adapted to Firebase** (recommended)

The site already has everything option B needs, so none of the generic B pieces (KV store, env-var password, signed cookie, rate limiting) have to be built:

- **Storage:** one Firestore document `settings/site` with `{ mode, tournamentWindow: { start, end }, tournamentBanner }`.
- **Auth:** reuse the existing admin login and the `admins/{uid}.approved` allow-list. Writes are enforced **server-side by a Firestore security rule** (public read, write only if `get(/databases/(default)/documents/admins/$(request.auth.uid)).data.approved == true`). No password ships to the client and no custom user database is added.
- **UI:** a new page `/admin/site` inside the existing admin area: three radio buttons (club / tournament / auto), two date pickers, a banner toggle, the current *effective* mode with the reason ("manual" / "inside auto window" / "outside auto window"), and preview links to `/club` and `/ybu`.
- **Effect:** immediate, with no redeploy.
- **Fallback:** a bundled `src/content/site.json` holds the same defaults. `/` first evaluates the bundled values (Europe/Helsinki time) and then applies the Firestore document when it arrives. To avoid a club/tournament flash, `/` shows a short skeleton until Firestore answers, falling back to the bundled value after ~1.5 s or on error.
- **Prerequisite:** the Firestore rules must be versioned in this repo (`firestore.rules` + a `firestore` entry in `firebase.json`), so adding the new rule doesn't overwrite rules that only exist in the console. I need the current rules exported from the console first.

Option A (git-only) would also work, but it is a step backwards from an admin area that already exists, and every switch would need a commit and a deploy. Option C does not apply (no own server).

### 6.2 Routing (Phase 1)

The plan's route table assumes the tournament is a single page. In reality it has around 12 sub-pages at the root. Proposal:

- Move all tournament pages under `/ybu/*` (`/ybu`, `/ybu/rules`, `/ybu/sign-up`, `/ybu/news`, `/ybu/schedule`, `/ybu/junior/...`).
- Add the club at `/club` (sub-pages later if needed).
- **Keep old links working:** 301 redirects in `firebase.json` (`/rules` → `/ybu/rules`, etc.) plus client-side `<Navigate>` fallbacks.
- `/admin` stays where it is. The plan's "`/admin` page" becomes `/admin/site` inside it.
- Section-aware navigation: the sidebar shows tournament items under `/ybu/*` and club anchors under `/club`, with a "Turku Terror | Yyteri Beach Ultimate" switcher at the top. The sidebar look is kept, so the tournament stays visually identical.

### 6.3 Content files (Phase 1)

The plan suggests Markdown files. The tournament copy is already structured JSON inside i18next, and converting it to Markdown would change how it renders, which conflicts with "looks identical". Proposal:

- Split the locale files into namespaces: `src/locales/{fi,en}/{common,tournament,club}.json`. This is still plain text that can be edited on GitHub.
- Add `src/content/site.json` (mode defaults, calendar ID, contact email), `src/content/links.json` (all external URLs) and `src/content/trainings.json` (the weekly schedule).
- Move the hardcoded email, Instagram, WhatsApp link and deadline into these files.
- Use Markdown only if the club's long prose (history) becomes unwieldy in JSON.

### 6.4 Language URL (Phase 1, affects Phase 6)

Firebase Hosting picks static files by path and ignores query strings. That means `?lang=en` can't be prerendered and can't carry a proper `hreflang`. Proposal: **Finnish at the bare path, English under an `/en/` prefix** (`/en/club`, `/en/ybu/...`), with the choice also remembered in `localStorage`. This is somewhat more router work now, but it avoids redoing routing in Phase 6.

### 6.5 Prerendering (Phase 6, note only)

Options to evaluate then: a post-build prerender step that writes `dist/club/index.html`, `dist/ybu/index.html` and so on (Firebase serves these before the SPA rewrite), or migrating to React Router framework mode with `prerender`. That is a larger change, so it is deferred.

## 7. Other observations (not acted on)

- Every file shows as modified in `git status`, but the diff is empty when line endings are ignored: it is a CRLF/LF difference from the Windows checkout. Fix with `git config core.autocrlf input` or a `.gitattributes` (`* text=auto eol=lf`) before committing, otherwise the first commit touches all 148 files.
- `vite.config.ts` runs `rollup-plugin-visualizer` with `open: true`, which tries to open a browser on every build (harmless in CI).
- The favicon is a PNG declared as `image/svg+xml`.
- The README is still the shadcn template. Env vars are to be documented there in a later phase.
- The year 2026 and the deadline are hardcoded in several places, so they will need updating for YBU 2027.

## 8. Open questions for the owner

1. **Admin option:** OK to go with 6.1 (Firestore `settings/site` + the existing admin login)?
2. **Firestore rules:** can you export the current rules from the Firebase console so they can be committed?
3. **Routes:** OK to move the tournament pages under `/ybu/*` with redirects from the old paths? `/club` or `/seura`?
4. **Language URL:** OK with `/en/...` prefix for English (vs `?lang=en`)?
5. **Content format:** OK with namespaced i18n JSON + `src/content/*.json` instead of Markdown?
6. **Line endings:** OK to add a `.gitattributes` normalising to LF as a separate first commit?

## 9. Site mode (Phase 2, implemented)

- **Where:** Firestore document `settings/site`:
  `{ mode: "auto" | "club" | "tournament", tournamentWindow: { start: "MM-DD", end: "MM-DD" }, tournamentBanner: boolean, updatedAt, updatedBy }`.
  The window repeats every year, both days are included, and dates are evaluated in Europe/Helsinki time.
- **Edited in:** `/admin/site`. It uses the existing login and the `admins/{uid}.approved` allow-list.
- **Read by:** `SiteSettingsProvider` (`src/context/site-settings/`), a live subscription, so changes reach open pages immediately without a redeploy.
- **Fallback:** `src/content/site.json` is used when the document is missing or invalid, when Firestore fails, or when it takes longer than 1.5 s. `/` shows a skeleton while it waits.
- **Security rule (Firebase console):** add `'settings'` to the `isEditableByAdmins` list, which gives public read and write for approved admins only:

  ```
  function isEditableByAdmins(name) {
    return name in ['page', 'page-content', 'settings'];
  }
  ```

## 10. SEO and link previews (Phase 6)

- **Per-page HTML:** `build/seoPages.ts` is a Vite build plugin. After each build it writes `index.html`, `en.html`, `club.html`, `en/club.html`, `ybu.html` and `en/ybu.html`. Each has its own `<title>`, description, canonical and `hreflang` links, Open Graph and Twitter tags, and JSON-LD: `SportsOrganization` for the club and `SportsEvent` for YBU. The plugin also writes `sitemap.xml`.
  - Firebase Hosting serves these through `"cleanUrls": true` (`/club` → `club.html`). Every other path still falls back to `index.html`.
  - The plugin replaces whatever sits between `<!-- seo:start -->` and `<!-- seo:end -->` in `index.html`.
- **Edit texts in** `src/content/seo.json`: titles, descriptions, share images, and the YBU event name and dates for structured data. Update `tournamentEvent` every year.
- **In-app navigation:** `usePageMeta` keeps `document.title` and the description in sync. The layout sets a per-section default with a layout effect, and pages override it with a normal effect.
- **404:** unknown URLs render `NotFound` with `robots: noindex`. Firebase still answers with HTTP 200, so these are "soft" 404s.
- **Not done:** full server-side rendering of page content. Google renders JavaScript, and link-preview bots only read the `<head>`, so per-page heads cover the plan's acceptance checks. Revisit if search results show empty snippets.
- **robots.txt:** `public/robots.txt` disallows `/admin`.
