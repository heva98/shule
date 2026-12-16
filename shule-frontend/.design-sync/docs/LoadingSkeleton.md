---
category: Feedback
---
Pulsing gray placeholders shown while data loads, shaped like the content they stand in for.

- `variant`: `card` (default, stacked text-block cards), `stat` (a responsive grid of StatCard-shaped skeletons), `table-row` (`<tr>` rows, so it must be placed inside a `<tbody>`).
- `count`: how many cards/stats/rows (default 1). `cols`: cells per row for `table-row` (default 4).

```jsx
<LoadingSkeleton variant="stat" count={4} />
<LoadingSkeleton variant="card" count={2} />
<table className="w-full"><tbody><LoadingSkeleton variant="table-row" count={5} cols={4} /></tbody></table>
```
