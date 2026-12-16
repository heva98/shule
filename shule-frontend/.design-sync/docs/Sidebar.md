---
category: Layout
---
The dark navy (`bg-sidebar`) navigation rail with the Shule SMS logo, role-filtered nav items with lucide icons, collapsible groups (Fees, Examinations, Academics, Student Services), an Admin Panel group for admin roles, and the signed-in user at the bottom. The active item gets a darker band and a 3px brand-blue left bar.

Its items come from the signed-in user's role and enabled modules, and the active item from the current route, so render it inside `ShulePreviewProvider` (set `path` to highlight an item and `role` to change what is visible). Usually you get it via AppLayout.

- `collapsed`: icon-only 75px rail. `onExpand`: called when a group is clicked while collapsed.
- `onClose`: shows a close (X) button, used for the mobile drawer.

```jsx
<ShulePreviewProvider path="/fees/reports" role="BURSAR">
  <div className="h-[640px] flex"><Sidebar /></div>
</ShulePreviewProvider>
```
