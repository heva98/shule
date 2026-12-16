---
category: Containers
---
The standard white content surface: `bg-white rounded-xl border border-gray-100 shadow-card`. Every panel, form section and table in Shule SMS sits in a Card on the `bg-surface` page background.

- `padding`: a Tailwind padding class, default `p-5`. Use `p-0` when the card wraps a full-bleed table.
- `className`: extra classes (e.g. `overflow-hidden`, `space-y-4`).

```jsx
<Card>
  <h3 className="font-semibold text-ink mb-3">Recent payments</h3>
  ...
</Card>
<Card padding="p-0" className="overflow-hidden">
  <table className="data-table w-full text-sm">...</table>
</Card>
```
