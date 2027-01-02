# Mémo

Mémo is an offline-first Progressive Web App for self-study. A student gives any AI chatbot their study material together with Mémo's instruction file, the chatbot writes an assessment in Mémo's text format, and Mémo turns that text into an interactive quiz with checking, flagging, scoring and review.

Everything runs on the device. Mémo has no server, no accounts and no analytics, and once it has been opened online it works without a network connection.

**Current version:** 2.1

**Live app:** https://shubonath.github.io/Memo/

## Contents

- [Features](#features)
- [How it works](#how-it-works)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [The assessment format](#the-assessment-format)
- [Adding a question type](#adding-a-question-type)
- [Adding a language](#adding-a-language)
- [Changing the format or the data](#changing-the-format-or-the-data)
- [Testing](#testing)
- [Privacy](#privacy)

## Features

- Five question types: multiple choice (single or multiple answers), true or false, match the following, fill in the blanks and name the following. Fill in the blanks and name the following can use a word bank or typed answers. Long typed answers wrap, and the box scrolls once it gets tall.
- Questions shown as cards that slide in, respond to swipes and flip over to show the explanation.
- Check a single question, try again, reveal the answer or retry it, or answer everything and submit at the end.
- Sections keep the order the AI wrote them in. Questions and answer options are reshuffled on every new attempt.
- Flags, an outline of every section and question, results by section, a review of each question and a history of past scores.
- A library with folders, search and a recycle bin.
- The clock button beside the search box lists the ten assessments opened last, with date and time. **Clear** empties the list only, after a confirmation.
- Press and hold a folder to rename, colour (six choices) or delete it. Backups keep folder colours.
- **Unfiled only** in All shows the assessments that are not in a folder yet. It is ticked each time Mémo opens.
- With more than two folders, the folder bar shows an **All folders** button that opens a window with every folder, where press and hold works too. The three dots at its top right open a window to drag folders into a new order.
- Sort from a drop-down by newest, name, or your own order: in **Custom**, tap the edit-order button, drag assessments by the three lines (or use the arrow keys on them), then tap **OK** or **Cancel**. All and each folder keep separate orders.
- Backup and restore (Settings > Storage): every folder and assessment in one `.txt` file, with your custom orders, without progress, scores or the recently opened list. Restoring adds to the library and asks for new names where a name is already in use.
- View an assessment's text from its outline, edit it, and share or download it as a `.txt` file that can be imported again.
- Import by pasting, uploading a file or sharing text to Mémo from another Android app. Chat text around the assessment is ignored, and problems are reported with a message the student can send back to the AI.
- Ten interface languages: English, Spanish, French, Italian, Turkish, Ukrainian, Arabic (right to left), Hindi, Bengali and Simplified Chinese. Mémo starts in the phone's language when it is supported, and the globe button on the home screen switches at any time. The AI is asked to write assessments in the chosen language.
- A built-in user manual behind the help button on the home screen: thirteen numbered topics, written for people new to apps, that name the real buttons and show their icons in every language. Topics 2 to 7 open with an animated example: a small drawn phone where a fingertip taps through each step while the matching written step lights up.
- Light, dark and system themes, and an animation setting (full, reduced or off).
- Installable to the home screen, and fully usable offline.

## How it works

1. The student opens **Help** in Mémo, taps **Get the instruction file**, and shares, copies or downloads it.
2. They give the instruction file and their study material to an AI chatbot and ask it to create an assessment.
3. The chatbot replies with a code block that starts with `@@BEGIN ASSESSMENT`.
4. The student pastes or shares that reply into Mémo, which checks it, saves it and opens it as a quiz.

The instruction file is the contract between the AI and the app. It lists every question type, field and limit, and the app reads exactly what it describes. Changing the rules for future assessments usually means editing that file, not the code.

## Getting started

Requirements: [Node.js](https://nodejs.org) 20 or newer and npm.

```bash
git clone https://github.com/<your-username>/<repository>.git
cd <repository>
npm install
npm run dev
```

The development server runs at `http://localhost:5173`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm test` | Unit tests (Vitest) |
| `npm run check` | Type checks for TypeScript and Svelte |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serves the production build at `http://localhost:4173` |

The service worker only runs in the production build. To try offline use or installation, run `npm run build` and then `npm run preview`.

## Deployment

The app is a static site and is published to GitHub Pages by `.github/workflows/deploy.yml`.

1. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`, or start the workflow by hand from the **Actions** tab.
3. The workflow installs dependencies, runs the unit tests, builds the app and publishes `dist/`.

All paths in the build are relative (`base: './'` in `vite.config.ts`), so the same build works on a project page and on a custom domain.

Choose the final address before people start using the app. Browser storage belongs to the exact address, so moving to a new domain later leaves every user's saved assessments behind at the old one.

When a new version is published, users who open the app while online see a "new version ready" banner. The update is applied only when they tap **Reload**.

## Project structure

```
├─ index.html               Page shell and the launch screen
├─ vite.config.ts           Build settings, web app manifest, share target, offline cache
├─ public/                  Icons and favicon, copied to the build unchanged
├─ src/
│  ├─ main.ts               Starts the app and handles text shared to Mémo
│  ├─ App.svelte            Chooses the screen for the current address
│  ├─ assets/               The instruction file and the sample assessment
│  ├─ parser/               Reads assessment text into sections and questions
│  ├─ questionTypes/        One folder per question type, plus the contract and registry
│  ├─ engine/               Shuffling, scoring and answer normalisation
│  ├─ storage/              The database (db.ts) and the storage functions (repo.ts)
│  ├─ lib/                  Router, app state, the open assessment, clipboard and download helpers,
│  │                        backup file format, custom order, folder colours, drag,
│  │                        press-and-hold and auto-grow
│  ├─ screens/              One component per screen
│  ├─ components/           Shared interface pieces
│  ├─ help/                 Animated examples for the user manual
│  ├─ theme/                Colours, layout styles and motion settings
│  ├─ i18n/                 All text shown on screen
│  └─ pwa/                  Install prompt and update handling
└─ tests/
   ├─ unit/                 Parser, grading, storage, backup, ordering and recently opened tests
   ├─ fixtures/             Sample assessment texts used by the tests
   └─ e2e/                  A scripted walkthrough of the whole app
```

## Architecture

Mémo is built with Svelte 5, TypeScript and Vite. Data is stored in IndexedDB through Dexie, and vite-plugin-pwa generates the service worker and manifest.

The code is organised in four layers. Each layer only calls the one below it.

```
Screens (src/screens, src/components)
   │  read and change the open assessment through lib/session.svelte.ts
   ▼
App logic (src/parser, src/questionTypes, src/engine)
   │  parsing, grading, shuffling and scoring, with no knowledge of the screen or the database
   ▼
Storage layer (src/storage/repo.ts)
   │  the only code that reads or writes saved data
   ▼
Database (src/storage/db.ts, Dexie on IndexedDB)
```

### Parsing

`parseAssessment()` in `src/parser/index.ts` turns pasted text into a `ParsedAssessment`:

1. **Extract** (`extract.ts`) finds the block between `@@BEGIN ASSESSMENT` and `@@END ASSESSMENT` and removes code fences and stray markdown. If the text contains several such blocks, the one with the most questions is used.
2. **Split** (`split.ts`) breaks the block into the header, sections and questions, and turns each `KEY: value` line into a field. Lines without a key are joined to the field before them.
3. **Format parser** (`formats/v1.ts`) is chosen by the `FORMAT:` line. It reads each section's `TYPE`, finds the matching module in the registry and lets the module parse its own questions.
4. Every problem is returned with a severity (`fatal`, `error`, `warning` or `info`) and a location such as "Section 2, question 4". `fixRequest()` turns them into a message for the AI.

Unknown fields are ignored, and a section with an unknown `TYPE` is kept in the outline and marked as needing a newer version of the app.

### Question-type modules

Each question type lives in its own folder under `src/questionTypes/` and implements the `QuestionTypeModule` interface in `contract.ts`. The rest of the app only reaches question types through `registry.ts`, so a new type never requires changes to the parser, the screens or the storage layer. The next section walks through adding one.

### Keys, shuffling and grading

Every section, question and option gets a key from its position in the original text: `s2` for the second section, `s2.q5` for its fifth question, and `o3`, `l1`, `r2`, `b1` or `w4` for options, match items, blanks and word-bank words. Keys never change for a given text.

Answers, flags and shuffles are stored by key, never by screen position, which is why reshuffling can never mark a correct answer as wrong. `src/engine/attempt.ts` builds the shuffle for an attempt (sections stay in file order) and scores a submitted attempt. `src/engine/normalise.ts` compares typed answers after ignoring case, extra spaces and ordinary punctuation. It keeps accents and decimal points and does not correct spelling.

### Storage

`src/storage/db.ts` defines seven tables: `profiles`, `folders`, `assessments`, `parsedCache`, `attempts`, `answers` and `appMeta`. Screens never import it. They call the functions in `src/storage/repo.ts`, so the storage engine can be replaced (for example inside a Capacitor Android app) without touching anything else.

A few rules hold across the data:

- `assessments.rawText` holds the imported text and changes only when the student edits it. Saving an edit either creates a new copy or replaces the text and clears that assessment's answers, flags and scores (`replaceAssessmentText`), because these are stored by question position.
- `parsedCache` can always be rebuilt from `rawText`. It is rebuilt automatically when `PARSER_VERSION` changes.
- Records use random UUIDs, `createdAt` and `updatedAt` timestamps, and `deletedAt` for the recycle bin.
- Every record belongs to a profile through `profileId`. Version 1 creates a single profile automatically.

Custom sort orders are kept in `appMeta`, one list of assessment ids for All and one per folder (`order:<profileId>:<folderId or all>`). `src/lib/order.ts` applies them, and `src/lib/dragSort.ts` handles dragging by a handle, in both the assessment list and the folder window.

The recently opened list is also kept in `appMeta` (`recent:<profileId>`), as assessment ids with the time each was last opened. `src/App.svelte` records a visit, and `repo.ts` keeps 30 entries and shows the newest 10 that are not deleted. Clearing it changes nothing else.

Each folder record has an `order` (its place in the folder bar) and an optional `colour`. The colour names are in `src/lib/folderColours.ts` and their shades in `src/theme/tokens.css`. No colour means the default blue. If a colour is ever renamed or removed, map the old name in `folderColours.ts` so saved folders and backups still read.

### Backup files

`src/lib/backup.ts` defines the backup: JSON inside a `.txt` file, marked `"kind": "memo-backup"` with a `version` number. It holds folders, each assessment's name, folder, text and creation date, and the custom orders. Folders are listed in their bar order and may carry a `colour`; older backups without one still restore. It holds no progress, scores, recycle bin items or recently opened list, and does not record which sort button is selected. Restoring only adds records, in one transaction (`restoreLibrary`), so it either succeeds completely or changes nothing.

Taps are saved immediately. Typed answers are saved after a 400 ms pause and whenever the app is hidden.

### Screens and routing

`src/lib/router.svelte.ts` is a small hash router, so the app needs no server configuration and every screen has its own address, for example `#/a/<assessmentId>/q/s2.q5`. `src/App.svelte` maps addresses to screens. `src/lib/session.svelte.ts` holds the assessment that is currently open and exposes the actions the screens use (answer, check, flag, retry, submit and reset).

### Text, theme and motion

All on-screen text lives in `src/i18n/`, one file per language. `en.ts` is the reference and defines the `Strings` type; every other language file must match it. `index.svelte.ts` lists the languages, holds the current text in the reactive `t` object, and sets `lang` and `dir` on `<html>` when the language changes. Language files are loaded on demand and cached for offline use. Text written by the AI keeps its own reading direction (`unicode-bidi: plaintext`), so English content still reads correctly inside the Arabic interface. Colours are CSS variables in `src/theme/tokens.css`, with light and dark sets switched by the `data-theme` attribute on `<html>`. Animations use only `transform` and `opacity`, and respect both the device's reduced-motion setting and the app's own animation setting.

## The assessment format

The full specification, written for the AI, is `src/assets/Memo_Assessment_Instructions.txt`. A short example:

```
@@BEGIN ASSESSMENT
FORMAT: 1
TITLE: Chapter 4 - Photosynthesis

@@SECTION
TYPE: MCQ
TITLE: Basics

@@QUESTION
MODE: SINGLE
TEXT: Where does photosynthesis take place?
CORRECT: Chloroplast
OPTION: Mitochondrion
OPTION: Nucleus
EXPLAIN: Chloroplasts contain chlorophyll, which captures light energy.

@@SECTION
TYPE: FILL_BLANKS
TITLE: Complete the sentence
MODE: TYPED

@@QUESTION
TEXT: Plants make food by a process called {1}.
BLANK 1: photosynthesis

@@END ASSESSMENT
```

| Type | Question fields | Section fields |
| --- | --- | --- |
| `MCQ` | `MODE` (SINGLE or MULTIPLE), `TEXT`, `CORRECT`, `OPTION`, `WHY`, `EXPLAIN` | none |
| `TRUE_FALSE` | `TEXT`, `ANSWER` (TRUE or FALSE), `EXPLAIN` | none |
| `MATCH` | `TEXT`, `PAIR` (left => right), `EXTRA`, `EXPLAIN` | none |
| `FILL_BLANKS` | `TEXT` with `{1}` to `{4}`, `BLANK 1` to `BLANK 4`, `EXPLAIN` | `MODE` (BANK or TYPED), `DISTRACTOR` |
| `NAME` | `TEXT`, `ANSWER`, `EXPLAIN` | `MODE` (BANK or TYPED), `DISTRACTOR` |

Every section also has `TYPE`, `TITLE` and an optional `DESCRIPTION`. Accepted alternative answers are separated with `|`.

## Adding a question type

This example adds an **ordering** question, where the student puts items into the correct sequence. The AI would write it like this:

```
@@SECTION
TYPE: ORDER
TITLE: Put the stages in order

@@QUESTION
TEXT: Arrange the stages of mitosis from first to last.
ITEM: Prophase
ITEM: Metaphase
ITEM: Anaphase
ITEM: Telophase
EXPLAIN: The chromosomes condense, line up, separate, then form two nuclei.
```

### 1. Write the logic

Create `src/questionTypes/order/logic.ts`. A module describes what its questions look like, how to read them from the fields, how to shuffle them and how to grade a response.

```ts
import type { QuestionBase, QuestionTypeModule } from '../contract';
import { all, first, questionWhere } from '../common';
import { shuffled } from '../../engine/random';

export interface OrderQuestion extends QuestionBase {
  type: 'ORDER';
  items: { key: string; text: string }[]; // in the correct order
}

/** Item keys in the order the student arranged them. */
export type OrderResponse = string[];

export const order: QuestionTypeModule<OrderQuestion, OrderResponse, Record<string, never>> = {
  type: 'ORDER',
  label: 'Put in order',

  parseSection(raw, ctx) {
    const questions: OrderQuestion[] = [];
    for (const rq of raw.questions) {
      const where = questionWhere(ctx, rq);
      const text = first(rq.fields, 'TEXT')?.value.trim() ?? '';
      const items = all(rq.fields, 'ITEM')
        .map((f) => f.value.trim())
        .filter(Boolean)
        .map((t, i) => ({ key: `i${i + 1}`, text: t }));
      if (!text || items.length < 2) {
        ctx.problem('error', where, 'An ORDER question needs TEXT and at least 2 ITEM lines; it was skipped.');
        continue;
      }
      const explain = first(rq.fields, 'EXPLAIN')?.value.trim() || undefined;
      questions.push({ key: `${ctx.sectionKey}.q${rq.index}`, type: 'ORDER', text, items, explain });
    }
    return { settings: {}, questions };
  },

  shuffleQuestion: (q, rand) => ({ items: shuffled(q.items.map((i) => i.key), rand) }),
  shuffleSection: () => [],

  emptyResponse: () => [],
  isAnswered: (q, r) => (r ?? []).length === q.items.length,

  grade(q, r) {
    const right = q.items.filter((item, i) => r?.[i] === item.key).length;
    return { correct: right === q.items.length, detail: `${right} of ${q.items.length} in the right place` };
  },

  correctResponse: (q) => q.items.map((i) => i.key),
  describeResponse: (q, r) => (r ?? []).map((k) => q.items.find((i) => i.key === k)?.text ?? '').join(', '),
  hasExplanation: (q) => Boolean(q.explain),
  loadView: () => import('./OrderView.svelte').then((m) => m.default)
};
```

Points to keep in mind:

- Use the position keys (`s1.q2`, `i3`) everywhere. Never store a screen position.
- Report problems through `ctx.problem()` with a clear location, and skip a question rather than failing the whole file.
- `grade()` must be pure: the same question and response always give the same result.
- Helpers for word banks (`readBankSettings`, `buildBank`, `bankText`) and alternative answers (`splitAlternatives`, `matchesAny`) already exist in `common.ts` and `engine/normalise.ts`.

### 2. Write the view

Create `src/questionTypes/order/OrderView.svelte`. Every view receives the same props (`ViewProps` in `contract.ts`) and reports changes through `onchange`. The view never saves anything itself.

```svelte
<script lang="ts">
  import type { ViewProps } from '../contract';
  import type { OrderQuestion, OrderResponse } from './logic';

  let { question, shuffle, response, locked, showCorrect, onchange }: ViewProps<OrderQuestion, OrderResponse> = $props();

  const placed = $derived(response ?? []);
  const remaining = $derived((shuffle.items ?? []).filter((k) => !placed.includes(k)));
  const textOf = (k: string) => question.items.find((i) => i.key === k)?.text ?? '';
</script>

<p class="qtext">{question.text}</p>
<p class="qhint">Tap the items in the correct order. Tap a placed item to remove it.</p>

<ol class="opts">
  {#each placed as k, i (k)}
    <li>
      <button
        class="opt"
        class:correct={showCorrect && question.items[i].key === k}
        class:wrong={showCorrect && question.items[i].key !== k}
        disabled={locked}
        onclick={() => onchange(placed.filter((x) => x !== k))}>{i + 1}. {textOf(k)}</button>
    </li>
  {/each}
</ol>

<div class="bank">
  {#each remaining as k (k)}
    <button class="word" disabled={locked} onclick={() => onchange([...placed, k])}>{textOf(k)}</button>
  {/each}
</div>
```

The shared classes (`qtext`, `qhint`, `opts`, `opt`, `bank`, `word`, `correct`, `wrong`) come from `src/theme/questions.css`, so new types match the existing ones in both themes.

### 3. Register it

Add the module to the list in `src/questionTypes/registry.ts`:

```ts
import { order } from './order/logic';

const modules: QuestionTypeModule[] = [mcq, trueFalse, match, fillBlanks, name, order];
```

If the AI might spell the type differently, add the spellings to `ALIASES` in the same file.

### 4. Test it

Add a sample assessment to `tests/fixtures/` and tests to `tests/unit/` that cover parsing, a correct answer, a wrong answer and an incomplete answer. Then run:

```bash
npm test
npm run check
```

### 5. Describe it in the instruction file

Add the new type to `src/assets/Memo_Assessment_Instructions.txt`: its template, which fields are required or optional, its limits, its entry in the list of allowed keys and a line in the final checklist. Increase the instruction revision number at the top of the file.

Assessments made before the change never contain the new type, so they keep working. An older copy of the app that receives the new type shows that section as needing an update and still runs the rest of the assessment.

## The animated examples in Help

The examples are drawn with HTML and CSS, not recorded, so they are tiny, work offline, use the student's language, follow light and dark mode, and mirror for right-to-left languages. They live in `src/help/`:

- `DemoPlayer.svelte` moves the fingertip, taps, and moves on to the next step. With full animations it plays by itself; with reduced or no animations it waits for Play and the finger jumps instead of gliding. It pauses when the page is hidden or the example is out of view.
- `demos/*.svelte` draw one topic each. A demo receives `step` (which written step) and `phase` (how many taps have happened) and marks the element to tap next with `data-tap="0"`, `"1"` and so on.
- `demos/index.ts` maps topics to demos and says how many taps each step has.
- Screens of other apps (the browser, the share menu, the AI chat) are simplified look-alikes, not copies of any real product, so they stay correct when those apps change.

To add an example to another topic, write a view in `demos/`, give it one branch per written step, mark its tap targets, and add it to `DEMOS` with one `taps` entry per step. Labels come from the language packs (`help.demo` and the real button names), so a new example needs no new text unless it shows something new.

## Adding a language

1. Copy `src/i18n/en.ts` to `src/i18n/<code>.ts`, for example `pt.ts`, and translate every value. Keep the keys and the shape. TypeScript reports anything missing.
2. Use the `plural()` helper from `src/i18n/plural.ts` for text with numbers, so each language gets its own plural forms (Arabic has six, Ukrainian three, Chinese none).
3. Add an entry to `LANGUAGES` in `src/i18n/index.svelte.ts` with the code, the language's own name, its English name (used in the message to the AI) and its direction (`ltr` or `rtl`).
4. Add the pack to `tests/unit/i18n.test.ts` and `tests/unit/help.test.ts`. The first checks that it has every entry English has, with nothing empty. The second checks the user manual: every step must name the same buttons and icons as the English step.

In the user manual (`help` in each pack), `[[question.check]]` shows the label of a real button in bold and `{check}` shows its icon. Keep these tokens exactly as they are in English and translate the words around them.

For a right-to-left language, use CSS logical properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`) in any new styles, and check the screens in that language.

Translations were written without native-speaker review. Ask a native speaker to read each language before relying on it.

## Changing the format or the data

Saved assessments must keep working after every release. Before changing anything that is parsed or stored:

- **Never edit a released Dexie version** in `src/storage/db.ts`. Add a new numbered version with an upgrade function that converts existing data.
- **Never remove or change a format parser.** If the meaning of existing syntax has to change, add `src/parser/formats/v2.ts`, register it in `FORMATS` in `src/parser/index.ts` and use `FORMAT: 2` in the instruction file. Files that say `FORMAT: 1` must still be read by the version 1 parser.
- **Raise `PARSER_VERSION`** in `src/parser/index.ts` whenever parsing results change, so saved assessments are parsed again from their original text.
- **Do not change how position keys are built.** Saved answers and flags depend on them.
- **Keep every fixture** in `tests/fixtures/` and add real AI outputs as you collect them. Each release must still read all of them in the same way.
- **Keep old backup files restorable.** Optional fields can be added to the backup. Raise `VERSION` in `src/lib/backup.ts` only when the layout changes, and keep reading earlier versions.

New settings can be added to `ProfileSettings` with a default value in `DEFAULT_SETTINGS` in `repo.ts`. Existing profiles pick up the default automatically.

## Testing

- `tests/unit/parser.test.ts` covers extraction, every question type, problem reporting, normalisation, shuffling and scoring.
- `tests/unit/storage.test.ts` runs the storage layer against an in-memory IndexedDB: first launch, a full attempt with checks and retries, submit, reset, folders, the recycle bin and rebuilding the parse cache.
- `tests/unit/backup.test.ts` covers writing and restoring backups, rejected files, name clashes, custom orders and folder colours.
- `tests/unit/order.test.ts` covers custom ordering and moving items.
- `tests/unit/help.test.ts` checks that every button name and icon in the user manual exists, in every language.
- `tests/e2e/run.mjs` drives the built app in a phone-sized Chromium window through the welcome screens, every question type, reloading, submitting, reviewing, importing, the recycle bin, offline use and dark mode, and saves screenshots. `tests/e2e/languages.mjs` covers language detection, the picker and right-to-left layout, and `tests/e2e/help.mjs` opens the user manual in English and Arabic and checks that the animated examples play, follow a tapped step, pause, and wait for Play when the phone asks for reduced motion.

To run the walkthrough:

```bash
npm install --no-save playwright
npx playwright install chromium
npm run build
npm run preview &
node tests/e2e/run.mjs playwright ./screenshots
```

## Privacy

Mémo stores assessments, answers and settings in the browser's IndexedDB on the user's device. It makes no network requests while in use and sends no data anywhere. Clearing the browser's data for the site deletes everything Mémo has stored.
