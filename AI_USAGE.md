# AI Usage — ReadSpire (IN3210 Assignment 2)

This document describes how AI tools were used during development. I did **not** rely on AI for the entire project or use it constantly — I built, connected, and verified the project myself, and used AI selectively for a few specific parts, including targeted fixes and serious testing.

## Overview & Selective Usage

I used two tools occasionally:

- **Gemini** — for drafting and refining a few isolated pieces (layout ideas, helper logic, empty/error state wording), working through tricky debugging/edge-case scenarios, and brainstorming how to structure the Smart Search debounce and filter flow before I implemented and wired it myself.
- **GitHub Copilot** — for inline suggestions on small code snippets (such as repetitive `StyleSheet` blocks or test skeletons) and for expanding test coverage around edge cases, error states, and API behavior.

Neither tool was used to build the whole project. Core architecture, navigation, API wiring, state management, Keychain/MMKV persistence, and manual device/emulator testing were done by me.

## Where AI Was Used vs. Built Manually

| Area | AI-assisted | Built manually |
|---|---|---|
| Auth flow (login/register, Keychain, validation) | Small UI snippets only | Validation schemas, auth flow, session restore, navigation wiring |
| Home screen & Smart Search | Debounce/filter structure discussion & edge-case checks | `searchUtils`, pagination, deduplication, `currentData` guards, chip wiring |
| Favourites & persistence | — | MMKV persistence, fallback handling, Favourites screen |
| Dark mode | — | Theme state, `useTheme`, centralized tokens |
| Details screen | Layout draft | RTK Query endpoint, ID-only params, favourite toggle |
| Tests | Test ideas & edge/error/API test expansion | Writing, refining, running, and maintaining all test suites |

## Changes & Corrections Made to AI Output (and Why)

1. **Filter chip query & category keyword behavior.** Early filter chip suggestions used raw or overly broad/underscore-style category tokens that did not match Open Library search behavior cleanly (`science_fiction` / `self_help` and overly broad terms). I checked how queries behave and refined the chip keyword mappings used by `buildApiQuery` alongside debounced search text so `'All'` stays catalog-wide while individual chips narrow results consistently without breaking pagination or deduplication.

2. **Component boilerplate, icons, and styling.** Suggestions that included inline styles, non-Feather icons/emojis, or hardcoded color values were changed so the code uses Feather icons only, clean `StyleSheet` definitions, and centralized theme tokens (`useTheme()`) across light and dark modes.

3. **Serious testing (edge cases, error states, and API behavior).** Beyond basic unit tests, I used AI assistance to help structure and expand serious tests covering edge cases, error/retry states, empty-state handling, and API query/response behavior — and I corrected brittle implementation-detail assertions into behavior-focused tests while keeping `searchUtils` decoupled and maintainable.

## Verification & Ownership

Every file in this repository was reviewed by me before committing. I verified the project with:

- `npx tsc --noEmit` — 0 TypeScript errors
- `npx eslint .` — 0 ESLint errors
- `npx jest` — 50/50 tests passing across 8 suites

and manually verified the end-to-end flow on device/emulator (login → browse → details → favourite → restart persistence → dark mode).
