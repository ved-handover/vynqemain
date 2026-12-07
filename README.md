# Vynqe Website and Demo

This repository is the Vynqe marketing site and the interactive product demo, built as one React application. The public homepage explains Vynqe as technology for systems that have to understand changing situations and act. The demo walks a visitor through microsite and ecommerce capabilities, scores how they engage, asks a prediction API what to do next, and stores the session for follow-up.

The app is a Vite + React 18 single-page app. Routing lives in `src/App.jsx`. Styling is Tailwind CSS, with GSAP and Framer Motion for motion. There is no separate backend in this repo. Forms, session logs, and the prediction call go out to external services when those services are configured.

An older walkthrough lives in `DEMO_DOCUMENTATION.md`. Several details there no longer match the code. This file describes what the current files actually do.

## Run it

```bash
npm install
npm run dev
```

Vite serves the app on port `5173` and binds to the local network (`host: true` in `vite.config.js`), so other devices on the same network can open it. `npm run build` writes a production bundle to `dist/`. `npm run preview` serves that bundle. `npm test` runs Vitest in a Node environment. The only test file is `src/utils/sessionLogger.test.js`.

Copy `.env.example` to `.env` or `.env.local` before a build if you need the integrations below. Vite inlines `VITE_*` variables at build time. Changing them later does not affect an already built bundle.

| Variable | Used by | What it does |
| --- | --- | --- |
| `VITE_API_BASE` | `src/pages/Personalisation3.jsx` | Base URL for `POST /predict_action`. If unset, the demo calls `http://127.0.0.1:5001`. |
| `VITE_SHEETS_ENDPOINT` | `src/utils/sheetsLogger.js` | Google Apps Script URL that receives lead and session rows. A default script URL is hardcoded if this is empty. |
| `VITE_FORMSPREE_DEMO_END` | `src/pages/DemoEnd.jsx` | Optional Formspree backup when a phone number is submitted. |
| `VITE_FORMSPREE_BOOK_DEMO` | Listed in `.env.example` | Not read by the current book-demo forms. Those forms post to Basin directly. |
| `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` | `src/utils/sessionLogger.js` | Optional Supabase REST logging. The live demo does not import this module. |
| `VITE_DEBUG_SESSION_LOG` | `src/utils/sessionLogger.js` | When `true`, the last Supabase log result is stored on `window.__vynqeSessionLog`. |
| `VITE_GA_MEASUREMENT_ID` | Listed in `.env.example` | Not read by the app. Google Analytics is hardcoded in `index.html` as `G-LR5V3LXE1J`. |
| `REACT_APP_API_BASE` | Listed in `.env.example` | Not read. This project uses Vite, so only `VITE_` names are exposed to the client. |

`.env` and `.env.local` are gitignored. `.env.example` is not.

## Routes

`src/App.jsx` mounts a cookie consent modal on every page, then these routes.

| Path | Screen | File |
| --- | --- | --- |
| `/` | Marketing homepage | `src/pages/Website/home.jsx` |
| `/bookdemo` | Public “book a demo” form. Stays on a thank-you state, then returns home. | `src/pages/Website/bookdemov2.jsx` |
| `/acessingdemo` | Older access form. Saves the lead and opens the interactive demo. The path is spelled this way in the router. | `src/pages/Website/bookdemo.jsx` |
| `/demo` | Interactive demo | `src/pages/demo.jsx` |
| `/demohome` | Internal launcher. Asks for profile fields and a password, then opens `/demo`. | `src/pages/home.jsx` |
| `/lms` | Sample loan journey used as a decision-engine story | `src/pages/samplelms.jsx` |
| `/ems` | Internal employee management screens, stored in the browser | `src/pages/ems.jsx` |
| `/privacy` | Privacy policy | `src/pages/Website/privacy.jsx` |
| `/security` | Security policy | `src/pages/Website/security.jsx` |
| `/faq` | Product FAQ | `src/pages/Website/faq.jsx` |
| `/blogs` | Article index | `src/pages/Website/blogs.jsx` |
| `/blogs/cpaas` | “How Apps Talk” | `src/pages/Website/Article1.jsx` |
| `/blogs/churn` | “Why Customers Leave” | `src/pages/Website/Article2.jsx` |
| `/blogs/m2m-payments` | “The Rise of Machine-to-Machine Payments” | `src/pages/Website/Article3.jsx` |
| `/pdf` | Sample “Account Intelligence Report” PDF view | `src/components/reactpdf.jsx` |
| `/EnterpriseDashboard` | Static enterprise decision dashboard | `src/pages/EnterpriseDashboard.jsx` |
| `/EndclientDashboard` | Static end-client decision dashboard | `src/pages/EndClientDashboard.jsx` |

Files that exist but are not mounted by the router: `src/pages/internal.jsx`, `src/pages/analytics.jsx`, `src/pages/InternalDashboard.jsx` (empty), `src/pages/DemoEnd.jsx`, and `src/ProtectedRoute.jsx`.

## How the website is built

`src/main.jsx` renders `App` into `#root` with React Strict Mode. `index.html` sets the page title to Vynqe, an inline SVG favicon, and the Google Analytics tag.

`src/index.css` loads Tailwind, hides the page scrollbar, and registers the site fonts: Figtree as `main` (applied to every element), Pencerio as `secondary`, Decog as the display face used by `.decog-font` and `.font-decog`, plus Cormorant Garamond for `.serif-font`.

The homepage in `src/pages/Website/home.jsx` is one long page. It registers GSAP ScrollTrigger, fades in `.reveal` elements, parallaxes `.parallax-bg`, and rotates `.orbit-rot`. Sections, in order:

1. **Header** (`header.jsx`). Sticky nav for Gap, Solution, Values, Interface, About, and Contact. It switches between light and dark logo treatments when the header sits over a `.dark-section`. A “More” menu links to Privacy, Security, FAQ, and Blogs. The gold button navigates to `/bookdemo`. Mobile uses a full-screen menu.
2. **Hero** (`hero.jsx`). Full-viewport dark section. Background video is `src/assets/herobg.mp4`, mirrored and dimmed. The heading is “Technology for Systems That Need to Understand and Act”. GSAP splits the heading into lines and replays the reveal whenever the section enters the viewport.
3. **The Gap** (`gap.jsx`, anchor `#problem`). Four cards: Information, Situation, Dynamics, and Autonomy. Each card has a photo (`p1.jpeg` through `p4.jpeg`). On enter, the section auto-highlights one card at a time. Real hover uses the same visual state.
4. **The Solution** (`solution.jsx`, anchor `#solution`). Four cards over a moving background (`bg.jpeg`): Understand, Respond, Connect, and Act. Each card uses a different background motion (`pan`, `pan-flip`, `lr`, `rl-flip`).
5. **The Values** (`values.jsx`, anchor `#values`). Heading: “Designed for Systems That Do Not Stand Still.” Six tiles swap on scroll on desktop (`CardSwapScroll`) and become a carousel on small screens (`MobileCarousel`): Situational Awareness, Interoperability, Across Change, Extensibility, Intelligent Actions, and Adaptability.
6. **The Interface** (`interface.jsx`, anchor `#interface`). Full-bleed photo (`bgkynos.jpg`) and the line “A new building block for intelligent systems.” A diagram connects five nodes: AI Agents, Real-Time-Decision, Enterprise Systems, RTB, and M2M. Desktop and mobile layouts are separate.
7. **About** (`about.jsx`, anchor `#about`). A pinned scroll scene. Five SVG paths draw in as the user scrolls, using a component named `GoogleGeminiEffect`. Copy describes systems that understand, decide, and act.
8. **Contact** (`contact.jsx`, anchor `#contact`). Dark contact block. The form posts JSON to a Basin endpoint. It also offers a Gmail compose link to `info@vynqe.com` and a LinkedIn icon. The same file exports the footer links used at the bottom of several pages. `home.jsx` imports `footer.jsx` but does not render it; the contact section is the footer on the homepage.

`footer.jsx` is a separate dark footer with the Vynqe mark, the same policy and blog links, and LinkedIn. Book-demo and some inner pages use it.

`cokkiemodal.jsx` is the cookie tray. If `localStorage` has no `vynqe_consent_v1`, it opens. “Accept all” stores `analytics: true`. “Essential” or a click on the backdrop stores `analytics: false`. The stored flag is not read anywhere else in this repo, so it does not turn Google Analytics on or off.

`privacy.jsx` and `security.jsx` are long policy pages with a sticky section index, GSAP scroll spy, the shared header, and the contact block at the bottom. `faq.jsx` is a two-column accordion. The answers describe Vynqe, the Cognitive Object, changing environments, and fit with AI agents, enterprise systems, real-time decisioning, RTB, and machine-to-machine systems.

### Blogs

`blogs.jsx` lists three cards and then the contact section.

- **How Apps Talk** (`Article1.jsx`, 16 March 2026). CPaaS: how apps send messages, calls, and notifications. Charts cover market size, channel mix, routing, challenges, and the shift in messaging. Includes a source list.
- **Why Customers Leave** (`Article2.jsx`). Churn: engagement decline, segment churn, activation, pricing friction, and a shift toward proactive retention.
- **The Rise of Machine-to-Machine Payments** (`Article3.jsx`, 28 April 2026). Autonomous software exchanging value. Charts cover volume, spend mix, setup comparison, rail requirements, and autonomy. Includes an interactive “paradigm shift” block and sources.

Each article has its own hero, reading-progress bar, in-view fades, a sidebar table of contents, and Recharts charts. They share the site header, with nav links pointed at `/#…` so they return to the homepage sections.

## How the demo works

There are two ways in.

**Public site.** Header and CTAs go to `/bookdemo` (`bookdemov2.jsx`). The visitor enters full name, work email, an Indian mobile number (`+91` plus 10 digits), company, and an optional note. Personal email domains are rejected. On submit the form creates a user id, stores the profile in the in-memory session, and posts the lead to Basin. It does not open `/demo`. It shows “You're on the list” and then sends the visitor back to `/`.

**Interactive demo.** `/acessingdemo` (`bookdemo.jsx`) collects full name, work email, company, role, industry, account type, and an optional message. On submit it calls `setBookDemoData`, writes a row through `logBookDemo`, and navigates to `/demo?uid=<userId>`. `/demohome` is a separate launcher: name, company, account type, industry, and a client-side password. A correct password calls `setProfile` and then navigates to `/demo`. That password is a string checked in the browser. It is not server authentication.

`src/pages/demo.jsx` is the demo page. On mount it reads `?uid=` and calls `initializeUserId`. Priority is URL, then `localStorage`, then a newly created id. The page is four stacked sections on a fixed pastel background.

1. **Hero.** Greets the visitor by first name when the session has one. Subcopy: “The signals were always there. Now you can see them.” A button scrolls to the steps. A footnote says the metrics are synthetic.
2. **Steps** (`#steps`). Tabs for All, Microsites, and Ecommerce. Cards come from `src/utils/democontent.js`, with an SVG per product under `src/assets/demo/svgs/`. Hover start and end are timed and sent to the engagement tracker. When the section has been seen and then leaves the viewport, hover time is finalized and written with `setHoverResults`: hover map, top product, seconds on that product, and the top three ids.
3. **Personalisation** (`Personalisation.jsx`, `#p1`). Takes the hover list, keeps the top three products, and lets the visitor expand one card into level-2 copy (how it works, outcomes, what you stop doing). Expansion and read time are stored with `setP1Expanded` and scored by the tracker.
4. **Personalisation 2** (`Personalisation2.jsx`, `#p2`). Shows those products with SVG, GIF, and MP4 assets from `src/assets/demo/gifs/` and `src/assets/demo/videos/`. Scroll depth, read time, play, and card switches update `setP2State` and the tracker. It reports a single best product back to `demo.jsx`.
5. **Personalisation 3** (`Personalisation3.jsx`, `#p3`). This is the outcome. When the section is in view it builds a payload and `POST`s it to `{VITE_API_BASE}/predict_action`. The payload includes user id, top product id, time spent (floored at 45 seconds), engagement score (floored at 0.5), a local churn-risk estimate, account type, industry, and device. A tower loader stays up for at least three seconds. The JSON response is stored with `setPrediction`, which is the moment a session id is created. `logSession` from `sheetsLogger.js` then sends the full session to Google Sheets. The UI renders `NextAction` from the predicted action and includes the phone callback that used to live in `DemoEnd`. `DemoEnd.jsx` is no longer mounted.

`src/pages/header.jsx` (not the website header) is the demo header. It shows a guide bubble that changes as the visitor reaches `#hero`, `#steps`, `#p1`, `#p2`, and `#p3`.

`src/components/NextAction.jsx` maps the model string to one of four stories:

| Model text contains | Story | Call to action |
| --- | --- | --- |
| “next” | Curiosity, keep going | Keep Going |
| “rewatch” | Worth a second pass | Watch Again |
| “share” | Bring the team | Share with Your Team |
| anything else, or no prediction | Leave the door open | Keep Exploring |

### Product content

`src/utils/democontent.js` is data only. Two industries, six products each. Every product has three depths: `level1` (title and subtitle on the step cards), `level2` (expanded card), and `level3` (before state, how it works, outcomes, what you stop doing).

Microsites (`ms-1` … `ms-6`):

- Message to Outcome Visibility
- Microsite Engagement Intelligence
- Cross-Session Journey Continuity
- Campaign-to-Conversion Attribution
- Decision Transparency
- High-Intent Conversion Detection

Ecommerce (`ec-1` … `ec-6`):

- Messaging-to-Revenue Attribution
- Product Interaction Context
- Checkout Experience Insight
- Cross-Device Commerce Journey
- Behavioral Decision Context
- Post-Purchase Lifecycle Insight

`getIndustry` and `getProduct` look those records up by id.

### Session, score, and logging

`src/utils/session.js` is the in-memory store for one browser tab, with a small subscribe API and a `useSession()` hook.

- **User id** looks like `u_<base36 time>_<random>`. It is created on the first book-demo submit (or on the demo page if none exists), saved in `localStorage` as `vynqe_user_id`, and kept across resets.
- **Session id** looks like `s_<milliseconds>_<random>`. It is created only inside `setPrediction`, after the model responds, and saved as `vynqe_session_id`. Reset clears it. The next model response creates a new one.
- Completed journeys (a session that has both a session id and a prediction) are appended to `vynqe_journey_history`, capped at 20.
- The same module emits Google Analytics events when `window.gtag` exists: user created, book-demo submitted, hover finalized, model response, session reset, and others.

`src/utils/engagementTracker.js` exports one shared `tracker`. Hover time, FAQ opens, expanded-card reads, scroll depth, video play, image hover, scrolling back up, and total page time add raw points. A few signals can only score once. Scroll and read time overwrite their previous points if the new value is higher. `getScore()` clamps the raw total and compresses it into a 0–0.98 engagement score. `buildModelInput` exists on the tracker, but Personalisation 3 builds its own payload instead of calling it.

`src/utils/sheetsLogger.js` is what the live demo uses.

- `logBookDemo` writes a `leads` row: user id, IST timestamp, name, email, company, role, industry, account type, message.
- `logSession` writes a `sessions` row: ids, phone, top product, hover map, personalisation fields, score, prediction, the model request and response, and the signal log. It refuses to send if user id or session id is missing.
- `updatePhone` sends `action: "patch_phone"` so the existing session row is updated rather than duplicated.
- Requests use `mode: "no-cors"` and `Content-Type: text/plain`, which is what a Google Apps Script web app expects. The browser cannot read the response.

`src/utils/sessionLogger.js` is a second logger that upserts a `demo_sessions` row in Supabase. Nothing in the demo imports it. The SQL comments in that file expect session ids shaped like `sess_<digits>_<random>`, while `session.js` creates `s_<digits>_<random>`. If this logger is wired up later, the row-level security check in those comments will reject the ids the app actually generates. `sessionLogger.test.js` covers the missing-env case, a successful POST, and a rejected response.

`src/api/modelApi.js` wraps `POST /greet_user` and `POST /predict_action` and defaults the base URL to `https://void.vynqe.com`. No page imports it. The demo calls `fetch` directly from Personalisation 3, with a different default base (`http://127.0.0.1:5001`).

`src/utils/userIdTest.js` is a leftover browser-console helper. It imports `getUserByEmail`, `cacheUserByEmail`, `debugStorage`, and `clearUserCache` from `sheetsLogger.js`. Those exports are gone, so this file does not run.

`src/pages/trackflow-nudge.js` is imported for its side effect in `App.jsx`. It opens a websocket to `http://localhost:3251` and shows nudge cards. `src/public/trackflow-nudge.js` is a shorter copy of the same idea. Neither is part of the marketing page or the demo journey unless that local service is running.

## Other screens in this repo

These are extra frontends that shipped in the same Vite app. They do not share the demo session.

**Enterprise dashboard** (`/EnterpriseDashboard`, `EnterpriseDashboard.jsx`). A full-height app named in code as `NeocredDashboard`. Sidebar pages are Overview, Clients, Decisions, Signals, Integrations, Reports, AI Usage, and Settings. Charts use Recharts. Client, decision, signal, and token figures come from `src/pages/data.js`. Nothing is fetched from an API.

**End-client dashboard** (`/EndclientDashboard`, `EndClientDashboard.jsx`). A second static console for one client. Pages: Overview, Decisions, Consistency, Explanations, Signals, Changes, AI Usage, Reports, and Settings. A decision row opens a drawer. Colors, badges, and layout are injected as a style string. Data arrays (`CLIENT`, `DECISIONS`, `SIGNALS`, and the rest) are constants at the top of the file.

**Internal console** (`src/pages/internal.jsx`). Another static Vynqe operations console: Overview, Clients Monitor, Continuity, Context and Reasoning, Signals, Pipeline Health, Changes and Audit, Reports, Settings. It is not routed.

**Analytics** (`src/pages/analytics.jsx`). A traffic and leads dashboard that expects `GET http://localhost:4000/api/analytics?days=…`. Tabs cover overview, pages, sources, devices, funnel, and leads, with CSV and JSON download. It is not routed, and this repo does not contain the port-4000 server.

**EMS** (`/ems`, `ems.jsx` plus `src/data/data.js`). An employee workspace stored under the `localStorage` key `vynqe_ems_v1`. The first visit copies `SEED` into that key. Screens: Dashboard, Design Your Day, Attendance, Leave Bank, Public Holidays, Tasks, Tickets, Projects, Documents, and Employees. Edits stay in the browser. Reset clears that key.

**Sample LMS** (`/lms`, `samplelms.jsx`). A self-contained “Lendly” loan journey: landing, phone OTP (checked only in the page), amount and tenure, PAN and address, document upload placeholders, bank details, review, a decision screen, a small dashboard, and an EMI payment. `evaluateApplication` is local. Invalid PAN or Aadhaar rejects the application. A requested amount above ₹3,00,000 is approved at a reduced limit. A short address is approved at ₹2,50,000. A complete file is approved at ₹5,00,000. EMI uses a flat monthly rate of 1.5%. Events are `console.log` lines prefixed with `LENDLY`.

**PDF** (`/pdf`, `components/reactpdf.jsx`). A `@react-pdf/renderer` document titled “Account Intelligence Report”, using the Satoshi font files and the `VynqeLogo` / `VMarkLogo` components. It is a sample report layout, not a download of a live account.

**Password gate** (`src/ProtectedRoute.jsx`). A full-screen password form. Nothing in `App.jsx` wraps a route with it. `/demohome` has its own copy of the same client-side check.

## Folder map

```
vynqemain/
├── index.html                 Page shell, favicon, Google Analytics
├── package.json               Scripts and dependencies
├── vite.config.js             React plugin, port 5173, Vitest
├── tailwind.config.js         Scans index.html and src/**/*.{js,jsx}
├── postcss.config.js          Tailwind and Autoprefixer
├── .env.example               Variable names, no secrets
├── DEMO_DOCUMENTATION.md      Older demo notes; prefer this README
├── src/
│   ├── main.jsx               React entry
│   ├── App.jsx                Router and cookie modal
│   ├── index.css              Tailwind, fonts, a few animations
│   ├── ProtectedRoute.jsx     Unused password screen
│   ├── api/modelApi.js        Unused fetch helpers for the model
│   ├── data/data.js           EMS seed records
│   ├── utils/
│   │   ├── session.js         User id, session id, demo state
│   │   ├── engagementTracker.js
│   │   ├── democontent.js     Microsite and ecommerce copy
│   │   ├── sheetsLogger.js    Google Sheets writer used by the demo
│   │   ├── sessionLogger.js   Supabase writer, not wired in
│   │   ├── sessionLogger.test.js
│   │   └── userIdTest.js      Stale; imports removed functions
│   ├── components/
│   │   ├── NextAction.jsx     Predicted next step
│   │   ├── AnimatedBackground.jsx
│   │   ├── reactpdf.jsx       Sample PDF report
│   │   ├── VynqeLogo.jsx
│   │   └── VMarkLogo.jsx
│   ├── pages/
│   │   ├── demo.jsx           Demo page composer
│   │   ├── header.jsx         Demo guide header
│   │   ├── home.jsx           /demohome launcher
│   │   ├── Personalisation.jsx
│   │   ├── Personalisation2.jsx
│   │   ├── Personalisation3.jsx
│   │   ├── DemoEnd.jsx        Old phone ending; not routed
│   │   ├── samplelms.jsx
│   │   ├── ems.jsx
│   │   ├── EnterpriseDashboard.jsx
│   │   ├── EndClientDashboard.jsx
│   │   ├── internal.jsx       Not routed
│   │   ├── analytics.jsx      Not routed
│   │   ├── InternalDashboard.jsx  Empty
│   │   ├── data.js            Static dashboard fixtures
│   │   ├── trackflow-nudge.js
│   │   └── Website/           Homepage sections, forms, policies, blogs
│   ├── assets/                Logos, hero video, blog media, demo svg/gif/mp4
│   ├── Fonts/                 Figtree, Decog, Satoshi
│   └── public/trackflow-nudge.js
```

Demo media follows the product ids: `mc1`–`mc6` for microsites and `ec1`–`ec6` for ecommerce, as SVG, GIF, and MP4. Logos (`vynqelogo.svg`, `vynqelogob.svg`, `vynqelogofull.svg`, `vynqetag.svg`, and the contact mark) are also under `src/assets/`.

## What talks to the outside

| From | To | When |
| --- | --- | --- |
| `index.html` | Google Analytics `G-LR5V3LXE1J` | Every page load |
| `session.js` and the tracker | `gtag` events | Demo interactions, if Analytics has loaded |
| `bookdemov2.jsx` and `contact.jsx` | Basin form endpoints | Public book-demo and homepage contact |
| `bookdemo.jsx` | Google Sheets via `sheetsLogger` | `/acessingdemo` submit |
| `Personalisation3.jsx` | `{VITE_API_BASE}/predict_action`, then Sheets | Demo outcome section |
| `DemoEnd.jsx` | Sheets phone patch, optional Formspree | Only if that component is mounted again |
| `sessionLogger.js` | Supabase `demo_sessions` | Only if something starts importing it |
| `analytics.jsx` | `localhost:4000` | Only if that page is routed and the server is up |
| `trackflow-nudge.js` | `localhost:3251` | App load, if that process is up |

The book-demo and contact requests are fire-and-forget. A network failure still shows the success state on the public book-demo form.
