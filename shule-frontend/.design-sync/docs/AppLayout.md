---
category: Layout
---
The full Shule SMS application shell: dark navy Sidebar on the left (collapsible to an icon rail on desktop, a drawer on mobile), a white top bar with the page title, QuickSearch, NotificationBell and UserMenu, and a scrolling `bg-surface` content area. Use it for any full-screen app mock-up.

The page content renders through a react-router `<Outlet/>`, and the shell reads the signed-in user, so compose it inside `ShulePreviewProvider` with `Routes`/`Route` (all exported from the bundle). The top-bar title comes from the `path` (e.g. `/fees` gives "Invoices", `/students` gives "Students").

```jsx
<ShulePreviewProvider path="/dashboard">
  <Routes>
    <Route element={<AppLayout />}>
      <Route path="/dashboard" element={<div className="space-y-6">...page content...</div>} />
    </Route>
  </Routes>
</ShulePreviewProvider>
```
