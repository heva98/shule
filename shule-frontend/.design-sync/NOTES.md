# design-sync notes (Shule SMS → Claude Design)

Project: "Shule SMS Design System", https://claude.ai/design/p/5b0e5444-8e42-4ae7-82f8-0ba7fbb62c5a (projectId in config.json).

## How this repo is synced

- **Run everything from `shule-frontend/`** (the config home is `shule-frontend/.design-sync/`, not the repo root). The converter bounds `cssEntry` to the package, so the sync lives inside the package.
- This is an app, not a published library: there's no dist/ and no .d.ts. `.design-sync/entry.jsx` is the hand-written bundle entry (`cfg.entry`). It re-exports the UI kit + layout shell, `Routes`/`Route`/`Outlet`, `ShulePreviewProvider`, and `Icons` (all of lucide-react as a namespace, so icon names like `Badge` can't clobber components). The component list comes from `componentSrcMap`. Adding a component means: export it in entry.jsx, add it to componentSrcMap, write `dtsPropsFor`, `docs/<Name>.md` and `previews/<Name>.tsx`.
- **Props are hand-written** in `cfg.dtsPropsFor`, because the components are plain JSX and auto-extraction yields `[key: string]: unknown`. When a component's props change in `src/`, update its entry by hand. Nothing detects the drift.
- **Groups** come from the src dir first (`layout/` → layout), then the doc frontmatter `category` for `ui/` components (generic dir). ShulePreviewProvider lives in `.design-sync/layout/` so it groups with the shell.
- **CSS**: Tailwind is compiled before every build (`cfg.buildCmd`): `npx tailwindcss -c .design-sync/tailwind.config.js -i src/index.css -o .design-sync/.cache/tailwind.css`. That config extends the app's tailwind.config.js and adds the previews to `content`, plus a safelist for brand colours. **Re-run it whenever previews or src change**, or new classes render unstyled.
- **Fonts**: the app loads Public Sans from Google Fonts at runtime. For the bundle, the latin/latin-ext variable woff2 files (OFL) are committed in `.design-sync/fonts/` (from @fontsource-variable/public-sans 5.x) and re-registered under the family name "Public Sans" (`cfg.extraFonts`).
- **AuthContext** (`src/context/AuthContext.jsx`) is exported solely so ShulePreviewProvider can inject a sample user. Don't remove the export.
- **No `cfg.provider`.** An auto-wrapping provider nests routers (react-router throws "<Router> inside <Router>") whenever a preview sets its own path/role. Previews wrap explicitly; the provider also skips its MemoryRouter when already inside a router.
- Fixed/full-screen components: AppLayout is `h-screen`, so its previews frame it with `w-[1240px] h-[720px] overflow-hidden [&>div]:!h-full`. Modal is `position: fixed`, so its previews sit in a `[transform:translateZ(0)]` frame (still flagged as escaping, hence `cardMode: single`).
- Windows: if a build dies with `EBUSY ... _screenshots`, something has that folder open. The partial ds-bundle then trips `[OUT_UNSAFE]`; delete `ds-bundle/` and rebuild.

## Known render warns / limits

- Validate: `tokens: 1 missing` = `--tw-shadow-color`, a Tailwind internal with a fallback. Harmless.
- NotificationBell / UserMenu / QuickSearch dropdowns open on click, so only closed states are previewed.
- Badge `GRADUATED` (and `ROLE_BADGE.OWNER` in constants.js) renders uncoloured: tailwind.config.js overrides `purple` with a single colour, which removes the `purple-100/700` scale those classes use. **Real app bug, not a sync bug.** The preview shows it faithfully. Fix in the app (e.g. use `violet-*`) and the next sync picks it up.
- Sidebar BursarOnFeeReports: the nav overflows at 680px and scrolls (real behaviour).

## Re-sync risks

- `dtsPropsFor` and `docs/*.md` are hand-maintained copies of each component's API, so they go stale silently when `src/components` props change.
- `ShulePreviewProvider`'s module list, roles and query keys (`['auth-notifications']`, `['streams']`) mirror app code (useNavItems, NotificationBell, useStreams). If those keys or the AuthContext value shape change, layout previews break or render empty.
- Fonts are a vendored copy (fontsource-variable/public-sans 5.x). Bump them by hand if the app changes font.
- Tailwind build depends on the app's tailwind 3.x CLI. A Tailwind 4 upgrade needs a new build step.
- The playwright render check used the repo's playwright 1.60 (chromium-1234 in the local cache).
