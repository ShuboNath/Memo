# Mémo

Mémo is an offline-first Progressive Web App (PWA) that turns assessments written by any AI chatbot into interactive practice quizzes. Everything runs on the phone: importing, answering, grading and saving. Nothing is sent to any server.

The full design is described in the design guide ("Mémo – System Design and Build Guide"). This README covers running, testing and publishing the code.

## What's inside

| Folder | Contents |
| --- | --- |
| `src/assets/` | `Memo_Assessment_Instructions.txt` (the LLM instruction file, bundled into the app) and the sample assessment |
| `src/parser/` | Finds the assessment in pasted text, splits it, and parses it with the parser for its `FORMAT` version |
| `src/questionTypes/` | One folder per question type (MCQ, True/False, Match, Fill in the blanks, Name the following), plus `contract.ts` and `registry.ts` |
| `src/engine/` | Answer normalisation, shuffling and scoring |
| `src/storage/` | `db.ts` (Dexie tables and versions) and `repo.ts` (the only storage functions the rest of the app may call) |
| `src/lib/` | Router, app state (profile, toasts, dialogs) and the open-assessment session |
| `src/screens/` | Home, Import, Instructions, Outline, Question, Results, Recycle bin, Settings, Welcome |
| `src/components/` | Shared pieces: top bar, dialogs, toasts, icons, progress ring, confetti |
| `src/theme/` | Colours (light and dark), motion settings and shared question styles |
| `src/i18n/en.ts` | Every piece of on-screen text |
| `src/pwa/` | Install prompt and "new version ready" handling |
| `public/icons/` | App icons made from the Mémo logo |
| `tests/` | Unit tests (parser, grading, storage), fixtures, and an end-to-end walkthrough |

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev        # development server at http://localhost:5173
npm test           # unit tests
npm run check      # type checks
npm run build      # production build in dist/
npm run preview    # serve the production build at http://localhost:4173
```

The service worker (offline mode) only runs in the production build, so use `npm run build` and `npm run preview` to try offline use and installation.

## Publish on GitHub Pages

1. Create a GitHub repository and upload everything in this folder (not `node_modules` or `dist`).
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to the `main` branch. The workflow in `.github/workflows/deploy.yml` runs the tests, builds the app and publishes it. The address appears on the workflow run and in **Settings → Pages**.

All paths in the build are relative, so the same build works at `https://<user>.github.io/<repo>/` and on a custom domain.

**Choose the final address before students start using Mémo.** Browser storage belongs to the exact address, so if you move from `<user>.github.io/<repo>` to a custom domain later, students' saved assessments stay behind at the old address. To use a custom domain, set it in **Settings → Pages → Custom domain** before you share the link.

## Releasing an update

Push the change to `main`. Students who open Mémo while online get a "A new version of Mémo is ready – Reload" banner. The update is never applied in the middle of a question.

Before changing anything that is saved, read **Compatibility and future-proofing rules** in the design guide. In short:

- Never edit an old Dexie version in `src/storage/db.ts`. Add a new numbered version with an upgrade function.
- Never remove a format parser. A new instruction-file format gets a new file in `src/parser/formats/` and an entry in `FORMATS` in `src/parser/index.ts`.
- If parsing rules change, raise `PARSER_VERSION` in `src/parser/index.ts`, so saved assessments are re-parsed from their original text.
- Keep every file in `tests/fixtures/`, and add real AI outputs there as you test them.

## Adding a question type

1. Create `src/questionTypes/<name>/logic.ts` that implements `QuestionTypeModule` from `contract.ts`, plus a `<Name>View.svelte` for the screen.
2. Register it in `src/questionTypes/registry.ts`.
3. Add fixtures and unit tests.
4. Describe it in a new instruction file with `FORMAT: 2`, and add a `formats/v2.ts` parser.

## End-to-end check

`tests/e2e/run.mjs` walks through the whole app in a phone-sized Chromium window: welcome, every question type, check and explain, reload, submit, results, review, import, recycle bin, offline reload and dark mode. It needs Playwright:

```bash
npm install --no-save playwright && npx playwright install chromium
npm run build && npm run preview &
node tests/e2e/run.mjs playwright ./screenshots
```

## Privacy

Mémo stores everything on the device in IndexedDB and makes no network requests while it is used. There are no accounts, analytics or servers.
