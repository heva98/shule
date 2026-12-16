---
category: Data display
---
Compact white stat card: a coloured rounded-square icon tile beside a gray label and a bold value. Lighter-weight than KpiCard; use for secondary counts (students, staff, classes, pending items).

- `title`, `value`, optional `subtitle`.
- `icon`: lucide-react icon component (rendered white on the tile).
- `color`: tile background token, one of `bg-primary` (default), `bg-secondary`, `bg-purple`, `bg-accent`, `bg-success`, `bg-danger`.

```jsx
<StatCard title="Students" value="1,248" icon={GraduationCap} color="bg-primary" subtitle="Nursery to Form 6" />
<StatCard title="Pending leave" value="4" icon={Clock} color="bg-accent" />
```
