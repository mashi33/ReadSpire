# ReadSpire

A cross-platform book discovery app built with **React Native (CLI) + TypeScript** for **IN3210 Assignment 2**.

- **Index number:** `234161F`
- **Domain (last digit `1`):** Books & Reading → **Open Library** API
- **Twist (second-last digit `6`):** **Smart Search** — debounced search + filter chips + clear empty state

---

## App Overview

ReadSpire lets users sign in, browse books from the Open Library catalog, open book details, and save favourites that persist across app restarts. It includes a persisted **dark mode** bonus feature.

---

## Core Features

### Authentication

- **Registration** (simulated via DummyJSON `POST /users/add`) and **login** against the **DummyJSON** auth API
- **Input validation** with `react-hook-form` + **Zod** schemas (username/password rules, clear error messages)
- Auth token stored securely in **`react-native-keychain`** (Keychain/Keystore) — never in MMKV or AsyncStorage
- Session is restored on app launch; **logout** clears the Keychain token and resets auth state
- Signed-in user's name is shown in the Home header greeting and Profile screen

### Navigation

- **React Navigation** with strictly typed route params
- Separate **Auth stack** (Welcome → Login → Register) vs **Main tabs** (Home, Favourites, Profile), switched by auth state
- **Home → Details** is a native-stack push passing **only the item ID** (`{ bookId: string }`); `DetailsScreen` fetches its own data via RTK Query and includes a favourite toggle

### Home Screen & Smart Search (Twist)

- **500ms debounced search** — the API is not called on every keystroke
- **Filter chips** map each category to an Open Library search keyword appended to `q` via `buildApiQuery`: All (no keyword — whole catalog), Fiction, Classics, Mystery & Thriller, Short Story, Novel, Translations, Sci-Fi & Fantasy, Romance, History & Biography, Poetry, Self-Help & Philosophy
- `'All'` searches the whole catalog with just the free-text query (or `books` when empty); individual chips narrow by combining the search text with that chip's keyword (`q = "<text> <keyword>"`), and results are deduplicated by work key across pages
- **Incremental pagination** with lazy loading on scroll (`onEndReached`), work-key deduplication across pages, next-page prefetch, and a loading-more indicator
- **Loading**, **error with Retry**, and **clear empty state** (`No books found` + `Clear search & filters`) — rendered with strict mutual exclusivity so no premature flashes occur
- RTK Query caching (`keepUnusedDataFor`) makes revisiting searches/filters instant

### Book Details

- Receives only `bookId`, loads `works/{id}.json` plus author name lookups via RTK Query
- Shows cover, title, author, publish year, description, subjects
- Favourite toggle (heart) synced with the persisted favourites slice

### Favourites

- Add/remove from Home cards and the Details screen
- **Favourites tab** with persisted list (cover, title, author, year) and delete action
- Persisted across restarts via **`react-native-mmkv`** with a guarded in-memory fallback

### Bonus: Persistent Dark Mode

- Light/dark toggle on the Profile screen, persisted via MMKV, applied app-wide through centralized theme tokens (`useTheme()`)

---

## Tech Stack

| Area | Library |
|---|---|
| Framework | React Native (CLI), TypeScript |
| State / API | Redux Toolkit, RTK Query (with bounded retry + prefetch) |
| Navigation | React Navigation (native-stack + bottom-tabs) |
| Forms | react-hook-form + Zod |
| Secure storage | react-native-keychain |
| Persistence | react-native-mmkv |
| Icons | react-native-vector-icons **Feather** (only icon pack) |
| Safe area | react-native-safe-area-context |
| Testing | Jest (+ module mocks for Keychain/MMKV) |

---

## Setup & Installation

### Prerequisites

- Node.js (LTS), npm or Yarn
- Android Studio + SDK (Android) or Xcode + CocoaPods (iOS)
- A physical device or emulator

### Install & run

```sh
npm install

# Android
npx react-native run-android

# iOS (first time: bundle install && bundle exec pod install)
npx react-native run-ios
```

### Verification commands

```sh
npx tsc --noEmit   # TypeScript check — 0 errors
npx eslint .       # ESLint — 0 errors
npx jest           # Unit tests — 50 tests across 8 suites
```

---

## Screenshots

<table>
  <tr>
    <td align="center" valign="top">
      <strong>Login</strong><br /><br />
      <img src="docs/screenshots/login.jpeg" alt="Login screen" width="240" />
    </td>
    <td align="center" valign="top">
      <strong>Home</strong><br /><br />
      <img src="docs/screenshots/home.jpeg" alt="Home screen" width="240" />
    </td>
  </tr>
  <tr>
    <td align="center" valign="top">
      <strong>Details</strong><br /><br />
      <img src="docs/screenshots/details.jpeg" alt="Book details screen" width="240" />
    </td>
    <td align="center" valign="top">
      <strong>Favourites</strong><br /><br />
      <img src="docs/screenshots/favourites.jpeg" alt="Favourites screen" width="240" />
    </td>
  </tr>
</table>

<br />

### Smart Search (chips + results)

<table>
  <tr>
    <td align="center" valign="top">
      <strong>Smart Search 1</strong><br /><br />
      <img src="docs/screenshots/smart-search-1.jpeg" alt="Smart Search screen 1" width="240" />
    </td>
    <td align="center" valign="top">
      <strong>Smart Search 2</strong><br /><br />
      <img src="docs/screenshots/smart-search-2.jpeg" alt="Smart Search screen 2" width="240" />
    </td>
  </tr>
</table>

<br />

### Dark Mode (bonus)

<table>
  <tr>
    <td align="center" valign="top">
      <strong>Dark Mode 1</strong><br /><br />
      <img src="docs/screenshots/dark-mode-1.jpeg" alt="Dark mode screen 1" width="240" />
    </td>
    <td align="center" valign="top">
      <strong>Dark Mode 2</strong><br /><br />
      <img src="docs/screenshots/dark-mode-2.jpeg" alt="Dark mode screen 2" width="240" />
    </td>
  </tr>
</table>
---

## Architecture Overview

Feature-based folder structure under `src/`:

```
src/
├── App.tsx                     # Provider + navigator + splash gate
├── components/                 # Shared UI (Avatar, EmptyState)
├── constants/                  # Centralized theme tokens (colors, theme)
├── features/
│   ├── auth/                   # authSlice, validation, Login/Register/Welcome screens
│   ├── books/                  # booksApi (RTK Query), searchUtils, HomeScreen, cards/chips
│   ├── bookDetails/            # DetailsScreen (ID-only params, self-fetching)
│   ├── favourites/             # favouritesSlice (MMKV persistence), FavouritesScreen
│   ├── profile/                # ProfileScreen (dark mode toggle, logout)
│   └── theme/                  # themeSlice (persisted dark mode)
├── navigation/                 # Typed param lists, App/Auth/Main navigators
├── store/                      # Redux store configuration
├── types/                      # Shared types
└── utils/                      # storage (Keychain), useTheme hook
```

- **API layer** (`booksApi.ts`) is decoupled from UI — RTK Query endpoints with lean `fields`, bounded retry/backoff, cache TTL, and prefetch
- **Pure logic** (`searchUtils.ts`, `authValidation.ts`, `readerUtils`-style helpers) is unit-tested without rendering
- **Navigation** is fully typed; route params carry IDs only
- **Theming** flows through `useTheme()` + centralized tokens; Feather icons everywhere; ≥44pt touch targets

### State management choice

I chose **Redux Toolkit + RTK Query** because it gives typed async caching for free: search results, details, and paginated pages are cached by query args (`keepUnusedDataFor`), `currentData` prevents stale cross-filter leakage, and `prefetch` warms the next page — all without hand-rolled loading/error state per screen. Favourites and theme use plain thunks + MMKV because they are simple persisted client state, not server data.

---

## Key Decisions

1. **RTK Query over thunks/Saga for server state.** Open Library calls are read-heavy and cacheable; RTK Query's arg-based caching, `currentData`, retry enhancer, and prefetch gave correct stale-data behavior and instant revisits with far less boilerplate than managing fetch lifecycle manually.

2. **Feature-based folders with a shared `searchUtils` module.** I kept each feature (`auth`, `books`, `bookDetails`, `favourites`, `profile`, `theme`) self-contained, and extracted the Smart Search rules (debounce constant, `buildApiQuery`, `mergeBookPages` dedup, `canLoadMore`, `shouldShowEmptyState`, `BOOKS_PAGE_SIZE`) into pure functions — this made the twist logic unit-testable and kept `HomeScreen` readable.

3. **Filter chips as `q` keywords combined with debounced text.** Each chip maps to an Open Library keyword appended to the search `q` (`buildApiQuery`), so a chip + search text produces a single combined query (`"dune poetry"`). `'All'` contributes no keyword, giving whole-catalog results. I kept this model because it needs only one request per query+chip combination and keeps pagination, dedup, and caching straightforward.

4. **Keychain for tokens, MMKV for everything else.** The assignment forbids AsyncStorage/MMKV for auth tokens, so DummyJSON tokens go to `react-native-keychain` (with a timeout guard against hangs), while favourites and the dark-mode flag — non-sensitive — use MMKV for fast synchronous persistence with an in-memory fallback when the native module is unavailable.

5. **ID-only navigation params.** `BookDetails` receives only `{ bookId }` and fetches its own data, which keeps route params serializable, prevents stale object snapshots, and satisfies the assignment's details-screen requirement directly.
