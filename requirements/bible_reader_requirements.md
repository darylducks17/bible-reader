# bible reader: requirements

20 Dec 2026

## Purpose and goals

From January 2027, Sunday school teachers running online sessions need a Bible that children navigate like a printed book (find the book, then the chapter, then the verse) so pupils build both Bible-finding skills and reading fluency.

**Problem.** Most online Bibles jump straight to a passage from a menu. That removes the skill being taught: finding a passage yourself by flicking through pages.

**Setting.** Anyone with the link can open the app on their own device: laptop, tablet or phone. In online Sunday school sessions on Google Meet, Zoom, Microsoft Teams or a similar platform, the teacher shares the book’s browser tab or window with its sound. Pupils follow on the shared screen or on their own device, and read aloud when asked.

**Deadline.** A first stage (a flickable Luke 15 in plain HTML, CSS and JavaScript) shall be live before the first lesson on 9 Jan 2027.

### Users

| ID | User | Need |
| --- | --- | --- |
| U-1 | Teacher | Runs an online Sunday school session on any meeting platform, finds passages and presents the book to the group |
| U-2 | Pupil reader | Finds the passage by turning pages (on the shared screen or their own device), then reads aloud |
| U-3 | Pre-reader | Follows the story by listening and looking at pictures |

### Goals

Every requirement in this document traces back to one of these goals.

| ID | Goal |
| --- | --- |
| G-1 | Pupils learn to locate a book, chapter and verse by browsing, as they would in print |
| G-2 | Pupils improve reading fluency by reading passages aloud one at a time |
| G-3 | Children who cannot yet read can follow passages through audio and pictures |
| G-4 | Teachers can find and prepare passages quickly |
| G-5 | Any teacher can open and use the resource with no setup cost |

## Constraints

These are fixed by law, licensing or safeguarding, not preference. Designers should treat them as non-negotiable.

| ID | Constraint | Rationale |
| --- | --- | --- |
| C-1 | The Bible text shall be used under a licence that permits free, non-commercial display through an API. | Most modern translations are copyrighted. [API.Bible](https://docs.api.bible/) offers hundreds of open-access Bibles free, plus up to 3 licensed Bibles on its free non-commercial Starter plan. |
| C-2 | The app shall carry no ads, fees, subscriptions or in-app purchases. | Free API licences apply only to non-commercial use. Revenue of any kind triggers paid licensing ([API.Bible express licensing](https://care.api.bible/article/385-how-to-use-an-express-license)). |
| C-3 | The app shall display the copyright and attribution notice required by the chosen translation. | Licence condition of copyrighted translations. |
| C-4 | The app shall collect no personal data from pupils (no pupil accounts, names, voice recordings or chat logs). | Users are children in the UK. UK GDPR and the ICO Children’s Code apply to online services likely to be used by children. Collecting nothing removes most of that burden. |
| C-7 | The app shall consist of static files plus one small serverless function that adds the Bible API key to requests, and shall stay within Cloudflare’s free plan. | It is hosted on Cloudflare Workers, with the site served as static assets. Requests for static files are free and unlimited. The function runs on the Workers Free plan, which allows 100,000 requests a day, resetting at midnight UTC. Paid plans start at $5 USD a month if ever needed. Source: Cloudflare Workers and Pages docs (developers.cloudflare.com). |

### Bible translation

The translation shall be readable by children aged 5 to 15 (UK Years 1 to 10) and acceptable to adults, and shall satisfy C-1. Candidates to check against the API catalogue:

- **Children’s-level, copyrighted:** New International Reader’s Version (NIrV), International Children’s Bible (ICB), Easy-to-Read Version (ERV). Availability on the free Starter plan is TBR.
- **Public domain, adult reading level:** Berean Standard Bible (BSB), [dedicated to the public domain](https://berean.bible/licensing.htm) on 30 April 2023 and listed as open access on [API.Bible](https://api.bible/bibles). Free to use without limits, but harder for young readers.

**Chosen:** the EasyEnglish Bible 2024, supplied through the [YouVersion Platform](https://platform.youversion.com/), which offers free Bible APIs with fast-track licensing from partner publishers. It uses a basic vocabulary of 1,200 well-known English words and British spelling, and has a full recorded audio Bible. The ICB is not in the YouVersion library. Terms of use are TBR (Q-13).

## Functional requirements

“Shall” marks a binding requirement; “should” marks a goal that can slip to a later version. Each item names the goal it serves.

Pupils see everything on the teacher’s shared screen, so the app separates what they see from the teacher’s shortcuts. **Practice mode** is the book window the teacher shares: page turning and the contents page only. **Teacher tools** (search) open in a separate browser tab the teacher does not present. Without this split, the search box (FR-S) would show pupils the answer and undo goal G-1.

### Book and page turning

| ID | Requirement | Goal |
| --- | --- | --- |
| FR-1 | The system shall display the Bible as an open book: two facing pages on screens 1024 px wide or more, one page on narrower screens. | G-1 |
| FR-2 | When the user swipes, drags a page corner, taps a page corner or presses an arrow key, the system shall turn one page forward or back with a page-turn animation. | G-1 |
| FR-4 | The system shall print a running header on every page showing the book name and the first and last chapter:verse on that page. | G-1 |
| FR-5 | The system shall show each chapter number as a large numeral and each verse number as a small superscript, as in a printed Bible. | G-1 |
| FR-6 | The system shall provide a contents page listing all 66 books in canonical order, grouped by Old and New Testament, each with its starting page number. | G-1 |
| FR-7 | The system shall keep page numbers identical for every user at the same text size, so a teacher can say “turn to page 812”. | G-1 |
| FR-8 | While in Practice mode, the system shall offer no control that jumps directly to a book, chapter or verse, other than the contents page, the book tabs (FR-62) and page turning. A pupil still turns pages to reach the chapter and verse. | G-1 |
| FR-43 | The system shall load a page map on first open: for the single text size, the book, chapter and first verse on every page. It holds references only, no Bible text, and shall be built from the API’s book, chapter and verse metadata without downloading Bible text in bulk. | G-1 |
| FR-45 | When a page’s text has loaded, the system shall also load the 2 chapters before and after it, so normal page turning never waits. | G-1, G-2 |
| FR-59 | The system shall let the user turn off page-turn animation, so that a page turn is an instant change for pupils who find motion distracting. | G-1, G-2 |
| FR-60 | Each page and each verse shall have its own web address, so the teacher can copy a link to a specific verse and paste it into the meeting chat. | G-4, G-5 |
| FR-62 | The system shall show book tabs on the page edges, like a printed Bible’s thumb index: 20 tabs, each for one book or a small group (for example Gen–Ex, Ps, Luke, Rev). Tabs for books up to the current one sit on the left edge, later books on the right, and the current book’s tab is marked. Pressing a tab opens the page where its first book starts. | G-1 |
| FR-63 | The system shall show the bottom page corners as folded handles for turning, and shall show no next or previous arrow buttons, so children turn pages as they would in print. | G-1 |
| FR-64 | The contents page should include short steps for children on how to find a passage: find the book or its tab, turn to its page, then use the running headers and red chapter numbers. | G-1 |

### Reading and zoom

| ID | Requirement | Goal |
| --- | --- | --- |
| FR-9 | The system shall let the user zoom the page from 100% to 300% by pinch, Ctrl + scroll, or on-screen + and − buttons. | G-2 |
| FR-10 | The system shall provide a full-screen reading view. | G-2 |
| FR-11 | When the teacher selects a verse, the system shall highlight it so everyone watching a shared screen can see which verse to read. | G-2 |

### Voice-over

| ID | Requirement | Goal |
| --- | --- | --- |
| FR-13 | When the user presses Play on a page, the system shall read the page aloud starting from the first verse on that page. | G-3 |
| FR-14 | When the user presses Play on a verse, the system shall start reading from that verse. | G-3 |
| FR-15 | While audio plays, the system shall highlight the verse being read, using the recording’s verse timings. When a recording has no verse timings, the system shall highlight the whole page instead. | G-2, G-3 |
| FR-16 | When the reading reaches the end of a page, the system shall turn the page and continue reading. | G-3 |
| FR-17 | The system shall provide Pause, Resume and Stop controls. | G-3 |
| FR-18 | The system shall offer playback speeds of 0.75×, 1× and 1.25×. | G-3 |
| FR-19 | The system should highlight each word as it is spoken. | G-2, G-3 |
| FR-40 | The system shall play the translation’s recorded audio. Where recorded audio is unavailable for a passage, it shall use a synthetic voice, and should offer a UK English voice. | G-3 |
| FR-58 | The system shall provide a volume control for the voice-over, separate from the device volume. | G-3 |

### Search (Teacher mode)

| ID | Requirement | Goal |
| --- | --- | --- |
| FR-23 | When the teacher enters a reference (for example “John 3:16”, “Jn 3 16”, “Genesis 1”), the system shall open the page containing it and highlight the verse or chapter start. | G-4 |
| FR-24 | When the teacher enters a misspelled or abbreviated book name (for example “Mathew”, “1 Cor”), the system shall resolve it to the nearest book and show the corrected reference. | G-4 |
| FR-25 | When the teacher enters words that are not a reference, the system shall list up to 50 verses containing those words, each with its reference and a one-line snippet. | G-4 |
| FR-26 | When the teacher selects a search result, the system shall open the page containing that verse. | G-4 |
| FR-57 | When the teacher enters a page number, the system shall turn the book tab to that page, so the teacher can follow a pupil who says “I’m on page 812”. | G-1, G-4 |

### Sharing

| ID | Requirement | Goal |
| --- | --- | --- |
| FR-33 | The system shall open from a single web link with no installation and no pupil login. | G-5 |
| FR-34 | The system shall run in current Chrome, Edge, Safari and Firefox on Windows, macOS, ChromeOS, iPadOS, iOS and Android, on screens 360 px wide or more. | G-5 |
| FR-35 | The system shall let a teacher copy a link to the app to send to other teachers or post in the meeting chat. | G-5 |
| FR-36 | When a pupil opens the link, the system shall open the book in Practice mode at the contents page. | G-1 |
| FR-37 | The system shall open Teacher tools in a separate browser tab from the book, so the teacher can share the book tab alone on any meeting platform. | G-1, G-4 |
| FR-38 | When the teacher opens a search result, the system shall turn the book tab to that page. | G-4 |
| FR-39 | The system shall show no Teacher tools controls in the book tab. | G-1 |
| FR-42 | When a user opens Teacher tools, the system shall ask for the shared teacher passcode and open the tools only if it matches. | G-1, G-4 |
| FR-52 | The system shall provide an About page stating that no personal data is collected, who runs the app and how to contact them, and the Bible text, audio and image credits. | G-5 |
| FR-53 | In Practice mode, the system shall contain no links that take a pupil to another website. | G-1, G-5 |
| FR-54 | The system shall let the teacher passcode be changed by updating a Cloudflare secret, with no code change, and should lock Teacher tools for 15 minutes after 10 wrong attempts from one device. | G-5 |
| FR-55 | The system shall include a one-page teacher quick-start guide: how to share the book tab with sound in Google Meet, Zoom and Teams, how to open Teacher tools, and how to run a reading session. | G-5 |
| FR-61 | The system shall give teachers a way to report a problem (for example a wrong verse or a broken page), with the page address and browser attached but no pupil details. | G-5 |

## Non-functional requirements

Targets are measured on a mid-range laptop on a 10 Mbps connection unless stated.

| ID | Area | Requirement | Goal |
| --- | --- | --- | --- |
| NFR-1 | Size | The first load shall download 3 MB or less before the contents page is usable. Bible text, audio and images shall load on demand. | G-5 |
| NFR-2 | Speed | A page turn shall complete within 300 ms for pages already loaded. | G-1 |
| NFR-3 | Speed | A page not yet loaded shall show its text within 2 s at the 95th percentile. | G-1 |
| NFR-4 | Speed | A reference search shall open the target page within 2 s at the 95th percentile. | G-4 |
| NFR-5 | Speed | Audio shall start within 2 s of pressing Play. | G-3 |
| NFR-7 | API budget | The app shall make 100 or fewer Bible-API calls in a typical 60-minute session, by caching text already fetched. Total use shall stay inside the chosen plan’s limit (API.Bible’s free Starter plan: [5,000 calls a month](https://api.bible/)). | G-5 |
| NFR-8 | Capacity | The app shall support 10 teachers presenting at the same time without breaching NFR-3. | G-5 |
| NFR-9 | Readability | Body text shall be at least 16 px at 100% zoom, with text contrast of at least 4.5:1. | G-2 |
| NFR-10 | Accessibility | The app shall meet WCAG 2.2 level AA, including full keyboard control of page turning and audio. | G-2, G-3 |
| NFR-11 | Screen share | Text at 100% zoom shall stay legible when the screen is shared at 720p in Google Meet, Zoom or Microsoft Teams. | G-2 |
| NFR-12 | Availability | The app shall be available 99% of the time during UK hours, 08:00–20:00. | G-5 |
| NFR-13 | Security | All traffic shall use HTTPS. The Bible API key shall be held only in the serverless function and never sent to the browser. | G-5 |
| NFR-14 | Privacy | The app shall set no advertising or tracking cookies and shall store nothing that identifies a pupil (see C-4). | G-5 |
| NFR-15 | Screen share | Voice-over shall be clearly audible to pupils when the teacher shares the book with sound in Google Meet, Zoom or Microsoft Teams. The voice-over shall play in the book’s own tab, so sharing that tab or window carries the sound. The page-turn animation shall look smooth at the frame rate those calls deliver (about 15 frames a second). | G-1, G-3 |
| NFR-16 | Monitoring | The teacher should have a simple dashboard showing daily visits, Bible API calls against the plan limit, and failed requests, all collected without cookies, and should be warned by email when API calls pass 80% of the plan limit. | G-5 |

## Business rules, edge cases and failures

### Business rules

| ID | Rule |
| --- | --- |
| BR-1 | Books appear in the Protestant 66-book canon order. |
| BR-2 | A chapter shall always start on a new line; it may share a page with the end of the previous chapter, as in print. |
| BR-3 | A verse shall not split across two pages at 100% zoom; if it would, it moves to the next page. |
| BR-4 | Version 1 has one text size. Zoom magnifies the page instead of reflowing it, so page numbers never change. |
| BR-7 | The teacher passcode (FR-42) is a simple barrier to keep pupils out of Teacher tools, not a security control. Nothing behind it may be secret. |
| BR-8 | Bible text may be reused only for as long as each API response’s Cache-Control max-age allows. The app shall not store Bible text permanently or download it in bulk. |
| BR-9 | When a page’s verses do not fit at the chosen zoom, the page shall scroll within itself, so the page map and page numbers never change. |
| BR-10 | Text is requested one chapter at a time. A page that spans two chapters is built from both chapter responses. |

### Failure handling

| ID | Situation | Required behaviour |
| --- | --- | --- |
| FH-1 | Bible API slow or unreachable | Show already-cached pages. For uncached pages, show “This page is still loading” and retry every 5 s, up to 3 times, then show a Retry button. |
| FH-2 | API monthly limit reached | Keep serving cached pages and tell the teacher the limit is reached and when it resets. |
| FH-3 | Audio fails to load | Show “Audio unavailable for this page” and keep the text usable. |
| FH-4 | Reference not found (for example “John 30:1”) | Say the chapter or verse does not exist and open the nearest valid one: the last chapter of that book. |
| FH-5 | Search finds nothing | Say no verses matched and suggest checking spelling. |
| FH-7 | Pupil turns pages very fast | Pages turn as fast as input arrives; text may appear after the turn, never out of order. |

### Out of scope for version 1

- Keeping pupils’ devices on the same page as the teacher’s
- Pupil accounts, logins, progress tracking or scores
- Recording pupils’ reading or assessing it automatically
- Bookmarks, notes and highlights that persist between sessions
- More than one translation, or languages other than English (Malayalam is planned for version 2)
- Offline use with no internet connection
- Native iOS or Android apps (the web app runs in their browsers)
- Everything in the Version 2 section at the end of this doc
- Add-ons or integrations built into a meeting platform (the app works alongside any platform through screen sharing)

## Build, test and deploy

Every change is tested automatically with Playwright and reaches the live site only if the tests pass.

| ID | Requirement | Goal |
| --- | --- | --- |
| CI-1 | When code is pushed to the repository, the pipeline shall build the app and run the unit, component and function tests, then the Playwright end-to-end tests. If any test fails, it shall stop. | G-5 |
| CI-2 | When all tests pass on the main branch, the pipeline shall deploy the app to Cloudflare Workers. When any test fails, it shall not deploy. | G-5 |
| CI-3 | The Playwright suite shall automate acceptance checks AC-1 to AC-8, AC-11 and AC-12. AC-13 (a live meeting call) stays a manual check. | G-1 to G-5 |
| CI-4 | The suite shall run in Chromium, Firefox and WebKit, and in at least one emulated phone and one emulated tablet, matching the browsers in FR-34. | G-5 |
| CI-5 | Tests shall use recorded API responses rather than calling the Bible API on every run, so test runs do not use the API allowance or store Bible text (BR-8). | G-5 |
| CI-6 | The pipeline shall run smoke tests against the live site and the real Bible API after each deploy and every morning at 07:00 UK time. When a smoke test fails after a deploy, it shall roll the site back to the previous version. | G-5 |
| CI-7 | The Bible API key and the teacher passcode shall be stored as secrets in Cloudflare and the pipeline, never in the repository. | G-5 |
| CI-8 | When a test fails, the pipeline shall keep the Playwright report, with screenshots, for at least 7 days. | G-5 |
| CI-9 | The repository shall include a README explaining how to run the app and tests locally, set the secrets, and deploy, so another person could take over maintenance. | G-5 |
| CI-10 | The repository and the Cloudflare settings shall be backed up, so the app can be rebuilt from scratch within one hour if the live site is lost. | G-5 |
| CI-11 | Every interactive component shall have component tests, and unit and function tests shall cover at least 80% of the lines in the app’s logic and the Worker script. | G-5 |

## Acceptance criteria

Each check below must pass before release. Requirements without a listed check pass when a reviewer observes the stated behaviour.

| ID | Covers | Check |
| --- | --- | --- |
| AC-1 | FR-2, NFR-2 | On the contents page, press the right arrow 10 times. Ten pages turn forward, each in 300 ms or less. |
| AC-2 | FR-4 | Open any page in Psalms. The header shows “Psalms” and the first and last chapter:verse on that page. |
| AC-3 | FR-7 | Two browsers at the same text size both show Romans 8:28 on the same page number. |
| AC-4 | FR-8 | In Practice mode, no search box or book menu is visible or reachable by keyboard. |
| AC-5 | FR-9, NFR-9 | Zoom to 300%. Text stays sharp and the page can be panned. At 100%, body text measures at least 16 px. |
| AC-6 | FR-13, FR-15, FR-16 | Press Play on the last page of Ruth 1. Each verse is highlighted as read, the page turns, and reading continues into Ruth 2. |
| AC-7 | FR-23, FR-24 | Search “mathew 5 3”. The app opens the page with Matthew 5:3 highlighted and shows “Matthew 5:3”. |
| AC-8 | FR-25 | Search “lost sheep”. Results include Luke 15:4, each with a reference and snippet; no more than 50 results. |
| AC-11 | FH-1 | Disconnect the network after loading Genesis 1–3. Those pages still turn; Genesis 4 shows the loading message, then a Retry button. |
| AC-12 | C-4, NFR-14 | Browser dev tools show no tracking cookies and no requests carrying pupil names or recordings. |
| AC-13 | NFR-11, NFR-15 | In a test call on each of Google Meet, Zoom and Microsoft Teams, share the book with sound and play a page. A second participant can read the text at 100% zoom and hears the voice-over clearly. |
| AC-14 | FR-62, FR-63 | Open a page in Luke. Tabs Gen–Ex to Luke sit on the left edge with Luke marked, the rest on the right. Pressing Rev opens the page where Revelation starts. No arrow buttons are shown; dragging the bottom-right corner turns the page. |

## Open questions

No open questions remain for version 1. Sources for the YouVersion answers: [caching guide](https://developers.youversion.com/guides/caching) and [API schemas](https://developers.youversion.com/api/~schemas).

### Decisions

| ID | Decision | Affects |
| --- | --- | --- |
| D-1 | Pupils are in UK Years 1 to 10, ages 5 to 15. | Translation |
| D-2 | For now, pupils direct the teacher on the shared screen. Hunting on their own devices may come later. | FR-31, FR-32 (version 2) |
| D-3 | Use the EasyEnglish Bible 2024 through the YouVersion Platform, with its recorded audio. The ICB is not available there. | C-1, C-3 |
| D-4 | Use the Protestant 66-book canon. | BR-1, FR-6 |
| D-5 | A shared teacher passcode protects Teacher tools. | FR-8, FR-42 |
| D-6 | The voice-over uses the translation’s recorded audio, with a synthetic voice as fallback. | FR-40 |
| D-7 | Illustrations come from free-licensed sets such as Sweet Publishing or CommonToAll, not the Good News Bible. | C-5, FR-20, FR-41 |
| D-8 | Sessions can run on any meeting platform that shares a browser tab or window with sound. Anyone with the link can also open the app on their own device. | FR-33 to FR-39, NFR-15 |
| D-9 | The teacher hosts and maintains the app on Cloudflare Workers (free plan), deployed from a personal GitHub repository. | C-7, NFR-12, NFR-13, BR-7 |
| D-10 | Well-known stories and popular verses get an illustration, placed as in the printed Good News Bible. | FR-20 |
| D-11 | Partner churches have no rules on depicting God or Jesus. | BR-6 |
| D-12 | Fewer than 10 teachers will use the app. | NFR-7, NFR-8 |
| D-13 | YouVersion terms checked: caching follows each response’s max-age, with no bulk download or permanent storage; audio comes as HLS or MP3, with verse timings where the recording has them. | FR-15, FR-43, BR-8 |
| D-14 | Automated tests use Playwright. The pipeline runs on GitHub Actions from a public repository, where standard runners are free. Jenkins remains an option for learning, but needs a computer of the teacher’s own to run on. | CI-1 to CI-8 |
| D-15 | From the screen designs: book tabs on the page edges, no arrow buttons (page corners turn pages), and one text size in version 1. | FR-2, FR-8, FR-43, FR-62, FR-63, BR-4 |
| D-16 | Hosting uses Cloudflare Workers with static assets instead of Cloudflare Pages, as Cloudflare now recommends for new projects. Static files stay free and unlimited, and the function keeps the same free allowance. Live at bible-reader.darylducks17.workers.dev. | C-7, CI-2, D-9 |

## Version 2

Version 2 adds the chat assistant, a Malayalam translation, illustrations, the find-it challenge, fast flicking, the dyslexia-friendly font and reopening at the last page. None of these is part of version 1, which must be ready by 9 January 2027. Requirements keep their IDs.

### Chat assistant: draft requirements

| ID | Requirement | Goal |
| --- | --- | --- |
| FR-27 | When the teacher asks where a story or topic is found (for example “Where is David and Goliath?”), the system shall return the matching references, each linked to its page. | G-4 |
| FR-28 | When the teacher asks for a summary of a passage or story, the system shall return a summary of 150 words or fewer, at the reading level the teacher picks: ages 5–7, 8–11 or 12–15. | G-4 |
| FR-29 | The system shall list the Bible references each summary is based on. | G-4 |
| FR-30 | When the teacher asks something unrelated to the Bible, the system shall reply that it only answers questions about Bible passages. | G-4 |

### Chat assistant: related items

| ID | Item |
| --- | --- |
| C-6 | AI-generated text shall be visibly labelled as a summary and never shown as Bible text. |
| NFR-6 | The chat assistant shall return an answer within 10 s at the 95th percentile. |
| BR-5 | The chat assistant shall answer only from the translation shown in the app, and shall quote no more verses than the licence allows per response. |
| FH-6 | When the chat assistant is unavailable or unsure, it shall say so plainly and never invent a reference. |
| AC-9 | Ask “Summarise the story of Zacchaeus”. The answer has 150 words or fewer, is labelled “Summary”, and cites Luke 19:1–10. |
| AC-10 | Ask “What’s the weather tomorrow?”. The assistant replies that it only answers questions about Bible passages. |
| Q-11 | Local AI model or hosted? A model in the teacher’s browser has no per-question cost and keeps everything on the device, but needs a large one-off download (roughly 1–4 GB, approximate) and a recent laptop, and its summaries are less reliable. A hosted model works on any device but costs a little per question. |

### Malayalam translation

| ID | Requirement | Goal |
| --- | --- | --- |
| FR-46 | The system shall let the user switch the whole book between English (EasyEnglish Bible 2024) and a Malayalam translation. | G-2 |
| FR-47 | The system shall display Malayalam script correctly at every zoom level, using a font that supports it. | G-2 |
| FR-48 | The system shall keep a separate page map for the Malayalam translation, so page numbers stay consistent within each language. | G-1 |
| FR-49 | The system shall show Malayalam book names on the contents page and in running headers, and shall accept Malayalam or English book names in search. | G-1, G-4 |
| FR-50 | When the Malayalam translation has recorded audio, the system shall play it; otherwise it shall use a Malayalam synthetic voice where the device has one, and say when none is available. | G-3 |
| FR-51 | The system should offer English and Malayalam side by side on facing pages. | G-2 |

**Open question for version 2 (Q-14):** which Malayalam translation to use, and whether the YouVersion Platform licenses it for this app, with audio and verse timings.

### Illustrations

| ID | Requirement | Goal |
| --- | --- | --- |
| FR-20 | The system shall show an illustration beside well-known stories and popular verses, placed as in the printed Good News Bible: a drawing on the page, captioned with the verse it illustrates. | G-3 |
| FR-21 | When the user taps an illustration, the system shall enlarge it to fill the screen. | G-3 |
| FR-22 | The system shall give every illustration a text description for screen readers. | G-3 |
| FR-41 | The system shall show each illustration’s artist credit and licence, beside it or on a credits page. | G-5 |

**Image sources.** The Good News Bible’s line drawings are copyrighted, so they cannot be reused here. Free alternatives on [FreeBibleimages](https://www.freebibleimages.org/help/reuse/), each with its own licence:

- **Sweet Publishing** illustrations: free to reuse and adapt under [CC BY-SA 3.0](https://download.osmand.net/wiki/Commons:Bible_Illustrations), with credit to Sweet Publishing.
- **CommonToAll** line drawings: [released into the public domain](https://FreeBibleimages.org/contributors/commontoall/), and closest in style to the Good News Bible drawings.
- Other sets: many allow non-commercial reuse only, and some forbid changes. Check each set before use (C-5).

### Illustrations: related items

| ID | Item |
| --- | --- |
| C-5 | Every illustration shall be licensed for free reuse in a shared teaching resource, with its source recorded. The resource is shared with other teachers, so personal-use image licences are not enough. |
| BR-6 | Illustrations are used as published. Partner churches have no rules on depicting God or Jesus. |

### Find-it challenge

| ID | Requirement | Goal |
| --- | --- | --- |
| FR-31 | The system should let the teacher set a target reference, shown to pupils as a challenge card (“Find Luke 15:4”). | G-1 |
| FR-32 | When a pupil reaches the page holding the target verse, the system should highlight the verse and show a success message. | G-1 |

### Fast flicking and reading options

| ID | Requirement | Goal |
| --- | --- | --- |
| FR-3 | When the user drags along the edge of the book, the system shall flick through pages continuously, showing each page’s running header, until the user releases. | G-1 |
| FR-44 | While the user flicks through many pages (FR-3), the system shall show each page’s running header and page number from the page map, and load Bible text only for the page where the user stops. | G-1 |
| FR-12 | The system should offer a dyslexia-friendly font and a cream page background as options. | G-2 |
| FR-56 | When the app is reopened on the same device, the system should open at the last page viewed. It shall store only the page number on the device, never Bible text. | G-1 |
