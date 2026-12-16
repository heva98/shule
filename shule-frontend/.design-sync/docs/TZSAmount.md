---
category: Data display
---
Formats a Tanzanian shilling amount as `TZS 1,250,000` with tabular numerals and semantic colour: negative amounts are red with a leading minus (debt/overdue), zero is green (cleared), positive is near-black.

- `amount`: number or numeric string (API decimals arrive as strings). `null`/`undefined` renders as `TZS 0`.
- `className`: extra classes, e.g. `text-lg font-bold` for a headline balance.

Always use this for money in Shule SMS instead of formatting numbers by hand.

```jsx
<TZSAmount amount={1250000} />
<TZSAmount amount={0} />
<TZSAmount amount={-350000} className="text-lg font-bold" />
```
