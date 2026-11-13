# <App Name> — Design

> Starter design brief. Replace this content with the app you're building before writing any UI.
> Keep it short and concrete — it's the single source of truth for palette, typography, pages,
> screens, and flows across web, mobile, and desktop.

One-line description of the app, the platforms it ships on, the visual direction (style, feel), and the core job it does for the user.

## Brand & Colors

One token set, consumed per platform:

- **Web & desktop**: CSS variables in `packages/web/src/web/styles.css` (desktop loads the web UI).
- **Mobile**: `Colors.light` / `Colors.dark` in `packages/mobile/constants/theme.ts`, read via `useColors()`; `userInterfaceStyle: "automatic"` follows the system light/dark setting.

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| primary | #1F1F1F | #E5E5E5 | Buttons, active tab, accents |
| background | #FFFFFF | #0A0A0A | Page/screen background |
| card | #FFFFFF | #1A1A1A | Cards, surfaces |
| foreground | #171717 | #FAFAFA | Primary text |
| mutedForeground | #737373 | #A3A3A3 | Secondary text |
| border | #E5E5E5 | #262626 | Hairlines |
| destructive | #DC2626 | #EF4444 | Delete / errors |

## Typography

Name the display + body pairing here. Web: set font families in `styles.css` (self-hosted files go in `packages/web/public/fonts/`). Mobile: system font by default; load custom fonts with `useFonts` from `expo-font` and reference them via `Fonts` in `constants/theme.ts`.

## Pages & Screens

List each page/screen, its route file, and what it shows. Example:

- **Web — Home** (`packages/web/src/web/pages/index.tsx`) — what the user sees first.
- **Mobile — Home** (`packages/mobile/app/(tabs)/index.tsx`) — main tab.
- Add web pages under `src/web/pages/` (+ route in `app.tsx`); mobile tabs under `app/(tabs)/`, stack/modal screens under `app/`.

## Key User Flows

1. Describe the primary flow end to end (open → action → result).
2. ...

## Architecture

- **API**: typed oRPC client (`lib/api.ts` in each package) → the backend in `@template/web`. Query/mutation hooks live in `queries/` (one file per feature); pages/screens call them with `@tanstack/react-query`.
- **State/sync**: TanStack Query with optimistic updates for instant-feel interactions.
- **Auth / payments / uploads**: see `skills/app/references/` when those features are needed.

# Jamiati — جامعتي

## Direction
An Arabic-first university document service, not a corporate dashboard. All pages use RTL and logical spacing. The public experience feels like an editorial academic library with a navy masthead, a soft mint search hero and understated document cards.

## Tokens
Navy #102A43, turquoise #13B8A6, pale blue #EAF4FA, white #FFFFFF, soft gray #F4F7FA. Ink #203B50; muted #718392. Restrained borders, 12–18px corners, subtle shadows. No decorative gradients.

## Typography
Self-hosted Noto Sans Arabic. Headings 700–800; body 400–500. Spacious Arabic line-height 1.8. Hero 48px desktop, 32px mobile. Latin file types use compact sans-serif.

## Layout
Max width 1200px; 32px gutters desktop and 20px mobile. Header has wordmark on the right, centered navigation, student account on the left. Hero: copy/search on the right, illustrative document stack on the left. Category shortcuts form a six-column desktop strip, followed by three-column document grids. Library uses an RTL right filter rail and left result area. Mobile collapses filters and navigation.

## Components and trust
Lucide icons. File format chips, explicit demo/official/verified badges, accessible focus outlines. Every data view has loading, error and empty states. Admin uses a sidebar and data tables. Dialog forms have clear validation, save progress and destructive confirmations. Source verification is an editorial action, never inferred from an upload. All seed records and files marked demonstrations.

## Pages
Home, library, document details, account login/register, student dashboard with favorites/history/profile, admin documents/categories/users/statistics, about and not-found. French-ready locale dictionary and logical CSS.