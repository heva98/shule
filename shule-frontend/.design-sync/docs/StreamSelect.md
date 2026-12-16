---
category: Forms
---
A `<select>` over the school's managed class streams (e.g. A, B, BLUE). The stream list comes from the API, so it must render inside `ShulePreviewProvider`, which supplies sample streams. A current `value` that is no longer in the list is still shown.

- `value` / `onChange` for controlled use, or spread react-hook-form `register('stream')`.
- `emptyLabel`: text of the blank option (default "— None —").
- `className`: it ships unstyled. Use the app's input look: `"w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"`.

```jsx
<StreamSelect value={stream} onChange={(e) => setStream(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
```
