---
category: Data display
---
Headline metric card: a solid gradient panel with decorative bubbles, white text, a large value, and an optional percentage plus progress bar. Used in rows of 3–4 at the top of dashboards for money and attendance figures.

- `title`: small label. `value`: the big figure (string or node; it shrinks to fit on one line).
- `icon`: lucide-react icon component shown before the title.
- `tone`: `primary` (blue, default), `purple`, `success` (green), `warning` (orange), `danger` (red), `info` (light blue).
- `percent` (0–100) shows a right-aligned percentage and a progress bar; `percentLabel` captions it.
- `subtitle`: small caption under the bar.

```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
  <KpiCard title="Fees collected" value="TZS 48,250,000" icon={Wallet} tone="primary" percent={72.4} percentLabel="of billed" />
  <KpiCard title="Attendance today" value="612 / 640" icon={CalendarCheck} tone="success" percent={95.6} />
</div>
```
