# bible reader: technical design

20 Dec 2026

This design meets the version 1 requirements in [bible reader: requirements](https://claude.ai/artifact/Q93HCmbZMa61XvCVWzKjUS): a static web app on Cloudflare Workers, one small Cloudflare function that holds the secrets, and the EasyEnglish Bible 2024 from the YouVersion Platform.

## Architecture

![Diagram: Only the Cloudflare function holds the YouVersion key (architecture · browser tabs, Cloudflare, YouVersion, GitHub)](images/chart-328db74f333713e7.png)

+ In the browser
  + Book tab · Presented, with sound · Pages, zoom, voice-over
  + Teacher tools tab · Not presented; passcode · Search, go to page
  + Pupil’s own device · Book tab only, from a link · No login, no cookies
+ Cloudflare Workers, free plan
  + Static assets · App files, page-map.json · Free, unlimited; HTTPS
  + Worker script /api (highlighted) · Adds the YouVersion key · Checks the teacher passcode · Passes cache headers through
  + Workers KV · Wrong-passcode counts · Never Bible text
+ YouVersion audio CDN · MP3 files · No app key needed
+ YouVersion API · EasyEnglish text, search · Audio records, timings
+ GitHub Actions · Vitest, Playwright on push · Deploys only when green
+ Teacher tools tab → Book tab: sync
+ In the browser (in line with Book tab) → Static assets: loads app files
+ In the browser (in line with Teacher tools tab) → Worker script /api: /api: chapters, audio, search
+ Worker script /api → Workers KV
+ Worker script /api → YouVersion API: adds X-YVP-App-Key
+ Book tab → YouVersion audio CDN
+ GitHub Actions → Cloudflare Workers, free plan: deploys when tests pass

Browsers load the app from Cloudflare Workers and get Bible text, audio records and search results through the function, the only part that holds the YouVersion key. MP3 audio streams straight from YouVersion’s CDN, and GitHub Actions deploys only builds whose tests pass.

## Technology choices

Everything is free at this scale and runs without a server of your own.

| Part | Choice | Why |
| --- | --- | --- |
| Language | TypeScript | Catches mistakes early; the same language for app, function and tests |
| Build tool | Vite | Fast local preview; outputs plain static files for Cloudflare Workers |
| UI | Preact (small React-compatible library) | Small download (NFR-1); React skills carry over |
| Hosting | Cloudflare Workers with static assets, free plan | Unlimited static requests; HTTPS by default (C-7, NFR-13) |
| Secrets and API proxy | Cloudflare Worker script | Holds the YouVersion key and passcode out of the browser (NFR-13, CI-7) |
| Lockout counters | Cloudflare Workers KV | Free plan allows 1,000 writes a day, enough for wrong-passcode counts only |
| Bible text, search, audio | YouVersion Platform API, EasyEnglish Bible 2024 | Decided in D-3 and D-13 |
| Audio playback | Browser `<audio>` element with the MP3 source | No extra library; MP3 URLs need no app key |
| Visit counts | Cloudflare Web Analytics | Cookieless (NFR-14, NFR-16) |
| Tests | Vitest for unit, component and function tests; Playwright Test for end-to-end | Chromium, Firefox, WebKit and device emulation (CI-4) |
| Pipeline | GitHub Actions, public repository | Free standard runners (D-14) |

**One text size in version 1.** Zoom magnifies the page instead of reflowing it. That keeps page numbers identical for everyone (FR-7) and needs only one page map.

### Repository layout

```text
bible-reader/
  src/
    book/          page map lookup, pagination, rendering, page turns, zoom
    audio/         voice-over player and verse highlighting
    teacher/       Teacher tools tab: passcode, search, go to page
    shared/        routes, BroadcastChannel messages, book-name parser
    pages/         Contents, About, quick-start guide
  functions/
    api/           Cloudflare Worker script: chapter, audio, search, unlock
  public/
    page-map.json  generated references only, no Bible text
    _headers       security headers and Content Security Policy
  scripts/
    build-page-map.ts
  tests/
    fixtures/      made-up verse text, never real Bible text
    e2e/*.spec.ts  Playwright end-to-end tests
  (unit and component tests sit beside the code they test:
   src/**/*.test.ts(x) and functions/**/*.test.ts)
  .github/workflows/
    ci.yml         build, test, deploy, smoke test
    page-map.yml   manual run to rebuild page-map.json
  wrangler.jsonc   Cloudflare settings kept as code
  README.md        run, test, set secrets, deploy (CI-9)
```

## Cloudflare function

One Worker script, run only for addresses under `/api`, is the only code that talks to YouVersion. It adds the app key, passes YouVersion’s caching headers through untouched, and never stores Bible text. `wrangler.jsonc` sets it to run first only for `/api/*`, so every book page is still served free as a static file.

| Endpoint | YouVersion call | Used for | Teacher token needed |
| --- | --- | --- | --- |
| `GET /api/chapter/{BOOK}.{CH}` | `/bibles/{id}/passages/{BOOK}.{CH}` | Text for one chapter (BR-10) | No |
| `GET /api/verse/{BOOK}.{CH}.{V}` | `/bibles/{id}/passages/{BOOK}.{CH}.{V}` | Snippets in word-search results | Yes |
| `GET /api/audio/{BOOK}.{CH}` | Audio chapter for the same passage | MP3 URL, duration and verse timings | No |
| `GET /api/search?q=` | `/search-verses` with `bible_id`, `user_intent=text`, `page_size=50` | Word search, references only (FR-25) | Yes |
| `POST /api/teacher/unlock` | None | Checks the passcode, returns a signed token | No |

YouVersion’s base address is `https://api.youversion.com/v1`, and the key travels in the `X-YVP-App-Key` header ([API usage guide](https://developers.youversion.com/api-usage)). Search returns references only, never text, so snippets come from the passages endpoint ([search guide](https://developers.youversion.com/search-apis)).

### Rules the function follows

- Accepts only the EasyEnglish Bible ID and well-formed USFM references; anything else gets `400`.
- Copies YouVersion’s `Cache-Control` and `Vary` headers onto its reply, so the browser reuses a chapter only as long as YouVersion allows (BR-8). It never writes Bible text to KV or any store.
- Passes `429` responses on with their `Retry-After` header, so the app can wait and retry (FH-1, FH-2). It never caches a `5xx` reply.
- Teacher-only endpoints check the token’s signature and expiry before calling YouVersion.

### Secrets

Set in the Cloudflare dashboard or with `wrangler secret put`; never in the repository (CI-7).

| Secret | Holds |
| --- | --- |
| `YVP_APP_KEY` | YouVersion app key |
| `TEACHER_PASSCODE` | The shared teacher passcode; change it here with no code change (FR-54) |
| `TOKEN_SECRET` | Key for signing teacher tokens |

## Book engine

The book is a fixed list of pages decided in advance from verse counts alone, then filled with text one chapter at a time as each page is opened.

### Page map

- **Built once, not on every visit.** `scripts/build-page-map.ts` calls `/bibles/{id}/books` and `/books/{book}/chapters/{ch}/verses` for structure only (about 1,200 calls, paged at 99 verses). It writes `public/page-map.json`, which is committed to the repository. It runs by hand from a GitHub Actions workflow, only when the translation changes.
- **Content.** Each entry holds a page number, its first and last verse as USFM references (`GEN.1.1` to `GEN.1.13`) and whether a chapter starts on it. No Bible text (FR-43, BR-8).
- **Pagination rule.** Each page gets a budget of verse slots. A chapter heading costs 2 slots. A verse never splits across pages (BR-3). A new chapter starts on a new line and may share a page with the previous chapter’s end (BR-2). Front pages come first: title page, then the contents pages.
- **Overflow.** Verses vary in length and the map cannot see the text, so a long page scrolls inside itself (BR-9). The slot budget is tuned once by viewing sample chapters, so most pages fit.

### Showing a page

1. Look up the page’s verse range in the page map.
2. Fetch each chapter it touches from `/api/chapter`. The browser’s own cache answers repeat requests while YouVersion’s `max-age` lasts.
3. Slice out the page’s verses and render: running header with book and first to last chapter:verse (FR-4), large chapter numeral, superscript verse numbers (FR-5).
4. In the background, fetch the 2 chapters before and after (FR-45).

### Turning, zoom and layout

| Feature | How | Requirement |
| --- | --- | --- |
| Two pages or one | CSS layout: facing pages at 1,024 px wide or more, one page below | FR-1 |
| Page turn | CSS 3D rotate of the page, 300 ms; instant when the reader turns animation off or the device asks for reduced motion | FR-2, FR-59, NFR-2 |
| Input | Pointer events for swipe and corner drag, click on page edges, arrow keys | FR-2, NFR-10 |
| Zoom 100% to 300% | CSS scale on the book with panning; pinch, Ctrl + scroll, + and − buttons | FR-9 |
| Full screen | Browser Fullscreen API | FR-10 |
| Teacher highlights a verse | Click a verse in the book tab; it stays highlighted until another is clicked | FR-11 |
| Contents page | Generated from the page map: 66 books, Old and New Testament, with starting page numbers | FR-6, BR-1 |
| Book tabs | 20 fixed tab groups with their first page from page-map.json; each tab keeps its place in a top-to-bottom cascade; tabs up to the current book render on the left edge, later ones on the right; the current book’s tab is marked | FR-62 |
| Page corners, no arrows | The two bottom corners are folded-corner buttons that start a drag or turn on tap; no arrow buttons are drawn; arrow keys still turn pages | FR-63, NFR-10 |

### Links

Every page and verse has its own address, so a teacher can paste it in the meeting chat (FR-60):

- `/#/page/812` opens page 812
- `/#/JHN.3.16` opens the page holding John 3:16 and highlights the verse
- `/#/contents` and `/#/about` open those pages

A pupil who opens the plain address lands on the contents page in Practice mode (FR-36).

## Voice-over

The voice-over plays YouVersion’s recorded EasyEnglish audio in the book tab itself, so sharing that tab carries the sound to any meeting platform (NFR-15).

- **Source.** `/api/audio` returns the chapter’s audio record: a playback list holding an MP3 URL, the duration, and verse timings or `null` ([API schemas](https://developers.youversion.com/api/~schemas)). The MP3 loads straight from YouVersion’s CDN into an `<audio>` element.
- **Start point.** Play on a page seeks to the start time of the page’s first verse (FR-13). Play on a verse seeks to that verse (FR-14).
- **Highlighting with timings.** On each `timeupdate` event the player finds the verse whose start and end span the current time and highlights it (FR-15).
- **Turning on.** When the next verse lies on the next page, the page turns and reading carries on (FR-16). At a chapter’s end the next chapter’s audio loads and continues.
- **Without timings.** The whole page is highlighted instead, and the page does not turn by itself; the teacher turns it.
- **Controls.** Play, Pause, Resume, Stop (FR-17); speed 0.75×, 1×, 1.25× through `playbackRate` (FR-18); a volume slider separate from the device volume (FR-58).
- **Fallback voice.** Where a chapter has no recording, the browser’s built-in speech (Web Speech API) reads it, choosing an `en-GB` voice when the device has one (FR-40).
- **Autoplay rules.** Browsers block sound until someone presses a button, so audio only ever starts from a Play press.

## Teacher tools

Teacher tools live at `/teacher`, a separate tab the teacher does not present. The book tab carries no button for them (FR-39); the quick-start guide gives the address (FR-55).

### Unlocking

1. The teacher types the passcode. The tab sends it to `POST /api/teacher/unlock`.
2. The function compares it with `TEACHER_PASSCODE`. On a match it returns a token signed with `TOKEN_SECRET`, valid for 4 hours. The tab keeps it in `sessionStorage`, so it disappears when the tab closes and no cookie is set (NFR-14).
3. On a wrong passcode the function adds one to a counter in KV, keyed by a hash of the sender’s address and kept for 15 minutes. After 10 wrong tries it refuses further attempts until the 15 minutes pass (FR-54).

### Finding a passage

| Teacher types | What happens | API calls | Requirement |
| --- | --- | --- | --- |
| A reference: `John 3:16`, `Jn 3 16`, `Mathew 5:3`, `1 Cor` | Parsed in the browser against a table of book names, abbreviations and near spellings; shows the corrected reference; looks up its page in the page map | None | FR-23, FR-24 |
| Words: `lost sheep` | `/api/search` returns up to 50 references; snippets for the first 10 load at once, the rest as the list scrolls | 1 search + up to 50 verse calls | FR-25, NFR-7 |
| A page number: `812` | Goes straight to that page | None | FR-57 |
| An unknown reference: `John 30:1` | Says the chapter doesn’t exist and offers John 21, the last chapter | None | FH-4 |

### Moving the book tab

When the teacher picks a result, the Teacher tools tab posts a message on a `BroadcastChannel` named `bible-reader`, for example `{type: 'goto', ref: 'LUK.15.4'}`. The book tab listens, turns to that page and highlights the verse (FR-38). Both tabs must be open in the same browser, which the quick-start guide says.

### Reporting a problem

A **Report a problem** link in Teacher tools opens an email to the maintainer, pre-filled with the book tab’s current address and the browser name. It carries no pupil details (FR-61). It sits in Teacher tools, so the pupils’ view has no outside links (FR-53).

## Privacy, security and monitoring

The app collects nothing about pupils, sets no cookies, and keeps every secret inside the Cloudflare function.

### Privacy

- No accounts, cookies or local storage in version 1 (C-4, NFR-14). The only browser storage is the teacher token in `sessionStorage`.
- The wrong-passcode counter stores a one-way hash of the sender’s address for 15 minutes, never the address itself.
- The About page states that no personal data is collected, who runs the app and how to reach them, and credits the EasyEnglish Bible text, its narrators and YouVersion (FR-52, C-3).

### Security

- HTTPS everywhere, which Cloudflare Workers provides by default (NFR-13).
- A `_headers` file sets a Content Security Policy: scripts and data from the app’s own address only, audio also from YouVersion’s CDN, and Cloudflare’s analytics beacon. No other third-party code loads.
- The pupils’ view contains no links to other websites (FR-53).
- The passcode is only a barrier for pupils (BR-7); nothing behind it is secret beyond the API key, which never leaves the function.

### Monitoring dashboard

| What | Where it shows | Requirement |
| --- | --- | --- |
| Daily visits | Cloudflare Web Analytics, cookieless | NFR-16 |
| Calls to `/api` and failed requests | Cloudflare Workers metrics | NFR-16 |
| Email when YouVersion calls pass 80% of the limit | To be built once YouVersion’s limits are known; see Risks | NFR-16 |

The function deliberately does not count calls in KV: the free plan’s 1,000 writes a day would run out on a busy day.

## Testing and pipeline

GitHub Actions runs the unit, component and Playwright tests on every push, and only a green run on `main` reaches Cloudflare. Cloudflare’s own automatic Git deploys are switched off, so nothing skips the tests (CI-2).

### Test layers

Four layers, fastest first. The first three run in about a minute on every push and catch most mistakes before the slower browser tests start.

| Layer | Tool | Runs in | What it checks | Examples |
| --- | --- | --- | --- | --- |
| Unit | Vitest | Node, no browser | Pure logic, one function at a time | Reference parser: `mathew 5 3` gives `MAT.5.3`, `1 Cor` gives 1 Corinthians, `John 30:1` gives the nearest valid chapter. Page-map rules: 10 slots a page, a chapter start costs 2, a verse never splits, a new book starts a new page. Page lookup both ways. Tab groups split left and right of the current book. Audio time to verse. Teacher token signing and expiry |
| Component | Vitest with `@testing-library/preact` and jsdom | A simulated page | One Preact component with made-up data, through what a user sees and clicks | A page shows its running header, red chapter number and verse numbers. A highlighted verse is marked. Speed buttons switch their pressed state. Book tabs mark the current book and carry screen-reader labels. Practice mode shows no teacher controls. Passcode form shows the lockout message |
| Function | Vitest with `@cloudflare/vitest-pool-workers` | The Workers runtime, locally | Each `/api` endpoint, with YouVersion calls mocked | Adds `X-YVP-App-Key`. Rejects a bad reference with `400`. Copies `Cache-Control` and `Vary`. Passes on `429` with `Retry-After`. Teacher endpoints refuse a missing or expired token. Ten wrong passcodes lock for 15 minutes |
| End-to-end | Playwright | Real Chromium, Firefox and WebKit | The whole app, as in the acceptance checks | Below |

Cloudflare recommends its Vitest integration for testing Workers ([Vitest integration](https://developers.cloudflare.com/workers/testing/vitest-integration)), and Preact Testing Library is a light wrapper around Preact’s own test utilities ([Preact docs](https://preactjs.com/guide/v10/preact-testing-library)).

**Targets.** Every interactive component has component tests. Unit and function tests cover at least 80% of the lines in `src/shared`, the book logic and `functions/`. Like the end-to-end tests, all test data is made-up verse text (BR-8).

### Pipeline steps (`ci.yml`)

1. Check out the code, install with `npm ci`, build with Vite.
2. Run the unit, component and function tests with Vitest. On failure, stop.
3. Install Playwright’s browsers and run the end-to-end suite in 5 projects: Chromium, Firefox, WebKit, an emulated phone and an emulated tablet (CI-4).
4. On failure, upload the Playwright report with screenshots, kept 7 days (CI-8). Stop.
5. On `main` only: deploy with `wrangler deploy`, using a Cloudflare API token stored as a GitHub secret (CI-7).
6. Run the smoke tests against the live site (below). On failure, roll back to the previous deployment (CI-6).

### Smoke tests

A short Playwright file, `e2e/smoke.spec.ts`, checks the real live site with the real YouVersion API in under a minute. It answers one question: can a teacher run a lesson right now?

| Check | Passes when | Requirement |
| --- | --- | --- |
| App loads | The home address returns `200` and the contents page lists 66 books | FR-6, FR-33 |
| Bible text arrives | `/api/chapter/JHN.3` returns `200` with verses in it, within 2 seconds | NFR-3 |
| Caching headers pass through | That reply carries YouVersion’s `Cache-Control` header | BR-8 |
| Audio is reachable | `/api/audio/JHN.3` returns a record, and its MP3 address answers `200` | FR-13 |
| A page opens | `/#/JHN.3.16` shows the page holding John 3:16 with the verse highlighted | FR-60 |
| Teacher tools stay locked | `/api/search` with no token returns `401` | FR-42 |
| No cookies, headers in place | No `Set-Cookie` on any reply; the Content Security Policy header is present | NFR-14, NFR-13 |

**When they run.**

1. After every deploy, as step 6 of the pipeline. If any check fails, the pipeline rolls the site back to the previous deployment, which Cloudflare Workers keeps, and the run fails so GitHub emails the maintainer.
2. Every morning at 07:00 UK time from a scheduled GitHub Actions run, without deploying. This catches problems that start outside the app, such as a YouVersion outage or an expired key, before a lesson.
3. By hand from the Actions tab before each lesson, if wanted.

**Rules for the smoke tests.**

- They use about 3 YouVersion calls a run, a tiny share of the allowance (NFR-7).
- They never try the real passcode, so a failing run cannot lock the teachers out (FR-54).
- They take no screenshots or traces of Bible pages and save no API replies, so no Bible text is stored (BR-8). Failure reports hold only the check names and status codes.

### Test data

Tests intercept every `/api` call with Playwright’s `page.route()` and answer from `tests/fixtures`. The fixtures hold **made-up verse text** in the real response shape, never real Bible text, because the licence forbids storing the text (BR-8, CI-5). Only the smoke test touches the real API.

### What the suite checks

| Spec file | Checks | Acceptance checks |
| --- | --- | --- |
| `book.spec.ts` | Arrow keys turn 10 pages, each in 300 ms or less; running headers; same page numbers in two browsers | AC-1, AC-2, AC-3 |
| `practice-mode.spec.ts` | No search box, book menu or outside link reachable by mouse or keyboard | AC-4 |
| `zoom.spec.ts` | Zoom to 300% and pan; body text at least 16 px at 100% | AC-5 |
| `audio.spec.ts` | Highlight follows fixture timings; page turns; reading continues into the next chapter | AC-6 |
| `teacher.spec.ts` | Passcode, `mathew 5 3` resolves, `lost sheep` lists results, go to page, book tab follows | AC-7, AC-8 |
| `offline.spec.ts` | Loaded pages still turn when the network drops; Retry button appears | AC-11 |
| `privacy.spec.ts` | No cookies set; no request carries pupil data | AC-12 |

AC-13, the live meeting call on Meet, Zoom and Teams, stays a manual check before launch.

### Backups

The GitHub repository holds the code, the page map and `wrangler.toml` with Cloudflare’s settings. The README lists each secret’s name, not its value. With those, the site can be rebuilt on a fresh Cloudflare account within an hour (CI-10).

## Delivery plan

![Chart: A flickable Luke 15 is ready for the first lesson (delivery plan · 20 December 2026 to 9 January 2027)](images/chart-ea72bd6b4afa548c.png)

+ Learning plan, one session an evening, 28 December 2026 to 9 January 2027
+ Dec 28 · Jan 4
+ HTML, CSS, site live (done) · Dec 28
+ JavaScript basics · Dec 29 to Dec 30
+ Turning pages · Dec 31 to Jan 3
+ Page-turn animation · Jan 4 to Jan 5
+ More of Luke, contents · Jan 6
+ Fixes, meeting-call check · Jan 7 to Jan 8
+ First lesson · Jan 9

The teacher is building the app while learning to code, so it grows in stages, each usable in lessons. For 9 January the goal is a flickable book of Luke 15 in plain HTML, CSS and JavaScript, using public-domain text from the World English Bible. Keep a printed Bible or the YouVersion app ready as a backup for that lesson.

**After the first lesson, in order:**

1. **Real Bible and voice-over.** Add the Worker script, switch to the EasyEnglish Bible from YouVersion, and play recorded audio with verse highlighting.
2. **Solid foundations.** Move to TypeScript and Vite, add unit tests with Vitest, then Playwright, smoke tests and the GitHub Actions pipeline.
3. **The full book.** Page map, book tabs, contents for all 66 books, zoom and links.
4. **Teacher tools.** Passcode, search, go to page and the link between tabs. Preact comes in here, when the app has enough screens to need components.

At a few hours a week, stages 1 and 2 should be ready around Easter 2027. The technology choices above describe the finished app, not the first lesson.

## Risks and items to confirm

The biggest risk is time: 20 days, over Christmas, for one person.

| Risk | Effect | Response |
| --- | --- | --- |
| Deadline of 9 January 2027 | Some features not ready for the first lesson | Build in the order of the delivery plan; the book, contents and voice-over come first |
| YouVersion rate limits are not published on the pages checked | Building the page map (about 1,200 calls) or word search could hit `429` | Build the page map slowly, with pauses and retries; ask YouVersion for the limits |
| Keeping verse counts in `page-map.json` | Could fall under the licence’s storage rules, although it holds no text | Confirm with YouVersion before launch; fallback is building the map in the browser on first open, cached under `max-age` |
| EasyEnglish audio may lack verse timings | No per-verse highlight or automatic page turns | Whole-page highlight; check `timings` for a few chapters on day one |
| Pages built from verse counts | Some long pages need scrolling | Tune the slot budget against sample chapters |
| Teacher tools and book tab in different browsers | Picking a result does not move the book | Quick-start guide tells teachers to use one browser |
| 80% usage email | Needs YouVersion’s limits and a small scheduled check | Build after launch, once the limits are known |
