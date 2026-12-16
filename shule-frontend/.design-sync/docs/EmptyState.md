---
category: Feedback
---
Centered placeholder for an empty list or search with no results: a muted icon tile, a title, an optional explanation and an optional primary action button.

- `icon`: lucide-react icon component (default `Inbox`).
- `title` (default "No data"), `message` (optional, small gray text).
- `action`: `{ label, onClick }` renders a primary Button.

```jsx
<EmptyState
  icon={FileText}
  title="No invoices yet"
  message="Generate invoices for the term to start collecting fees."
  action={{ label: 'Generate invoices', onClick: () => {} }}
/>
```
