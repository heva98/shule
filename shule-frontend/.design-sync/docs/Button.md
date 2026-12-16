---
category: Actions
---
Primary action button in the Shule SMS brand blue, with outline, danger and ghost variants and an optional leading lucide-react icon.

- `variant`: `primary` (default, solid `bg-primary`), `outline` (gray border, for secondary actions), `danger` (solid red, destructive actions), `ghost` (no border, toolbar/icon-row actions).
- `size`: `md` (default) or `sm` (compact, used in table rows and card headers).
- `icon`: a lucide-react icon **component** (not an element), e.g. `icon={Plus}`. It renders at 16px (14px when `sm`).
- All native `<button>` props pass through (`onClick`, `disabled`, `type`). Disabled renders at 60% opacity. `className` appends.

```jsx
<Button icon={Plus}>New Student</Button>
<Button variant="outline">Cancel</Button>
<Button variant="danger" icon={Trash2}>Delete invoice</Button>
<Button size="sm" variant="ghost" icon={Download}>Export</Button>
```

Typical placement: right side of a page header or a Modal footer (`flex justify-end gap-2`), primary last.
