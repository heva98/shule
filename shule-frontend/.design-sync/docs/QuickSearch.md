---
category: Layout
---
Top-bar module search: a rounded gray input with a search icon that filters the signed-in user's navigation items as you type and shows up to six matches in a dropdown. Enter jumps to the first match. Hidden below the `md` breakpoint.

It reads navigation from the user and router, so render it inside `ShulePreviewProvider`. It takes no props.

```jsx
<ShulePreviewProvider><QuickSearch /></ShulePreviewProvider>
```
