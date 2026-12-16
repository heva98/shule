# Shule SMS: how to build with this design system

Shule SMS is a school-management web app for a Tanzanian private school (money in TZS, classes Nursery → Standard 1–7 → Form 1–6). Every component is on `window.ShuleSMS`; icons are `ShuleSMS.Icons.<Name>` (the full lucide-react set, e.g. `Icons.Plus`, `Icons.Wallet`, `Icons.GraduationCap`). Pass icons as **components** (`icon={Icons.Plus}`), never as elements.

## Wrapping

- UI-kit components (Button, Card, Badge, KpiCard, StatCard, TZSAmount, Tabs, Modal, EmptyState, Skeleton, LoadingSkeleton) need no wrapper.
- AppLayout, Sidebar, UserMenu, NotificationBell, QuickSearch and StreamSelect read the router, signed-in user and data cache. Wrap the whole design **once** in `ShulePreviewProvider` (props: `path`, `role`, `fullName`, `enabledModules`). Without it they throw.
- AppLayout renders its page through a router outlet, so put page content in a nested `Route`:

```jsx
const { ShulePreviewProvider, AppLayout, Routes, Route, Card, KpiCard, Icons } = window.ShuleSMS
<ShulePreviewProvider path="/fees" role="BURSAR">
  <Routes>
    <Route element={<AppLayout />}>
      <Route path="/fees" element={
        <div className="space-y-6">
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard title="Collected" value="TZS 48.2M" icon={Icons.Wallet} tone="primary" percent={72.4} />
          </div>
          <Card padding="p-0" className="overflow-hidden">
            <table className="data-table w-full text-sm">…</table>
          </Card>
        </div>
      } />
    </Route>
  </Routes>
</ShulePreviewProvider>
```

## Styling idiom: Tailwind utility classes

Layout glue is written with Tailwind classes. Only classes compiled into `styles.css` render, so stick to this vocabulary:

| Purpose | Classes |
|---|---|
| Brand colours | `bg-primary` / `text-primary` (#177dff), `bg-secondary`, `bg-purple` (#716aca), `bg-accent` (orange), `bg-success`, `bg-danger`, `text-ink` (headings, #2a2f5b), `bg-sidebar` (navy) |
| Page + surfaces | page `bg-surface`; panels via `Card` (white, `rounded-xl`, `border-gray-100`, `shadow-card`) |
| Neutral text | `text-gray-800` body emphasis, `text-gray-500/600` secondary, `text-gray-400` captions |
| Status tints | `bg-emerald-100 text-emerald-700`, `bg-amber-100 text-amber-700`, `bg-red-100 text-red-700`, `bg-blue-100 text-blue-700`, `bg-violet-100 text-violet-700` |
| Tables | `className="data-table w-full text-sm"` on `<table>`: uppercase gray header, striped rows, blue hover |
| Spacing | `space-y-6` between page sections, `gap-4` in card grids, `p-5` inside cards |
| Form fields | `w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary` |

`purple` is a single brand colour here. There is no `purple-100`…`purple-900` scale, so use `violet-*` for purple tints.

## Domain rules

- Money: always `<TZSAmount amount={…} />` (negative = red, zero = green). Never hand-format.
- Statuses: always `<Badge status="PAID|PARTIAL|UNPAID|OVERDUE|ACTIVE|PRESENT|ABSENT|PENDING|APPROVED|…" />`.
- Headline figures: `KpiCard` (gradient, 3–4 per row); secondary counts: `StatCard`.
- Primary action top-right of a page or in a Modal footer (`flex justify-end gap-2 px-6 py-4 border-t border-gray-100`). Modal bodies need their own `p-6`.

## Where the truth lives

Read `styles.css` (it imports the compiled Tailwind sheet `_ds_bundle.css` and Public Sans in `fonts/`) and each component's `.prompt.md` + `.d.ts` before styling.
