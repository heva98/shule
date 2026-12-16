---
category: Layout
---
Context wrapper for the app-shell components (AppLayout, Sidebar, UserMenu, NotificationBell, QuickSearch) and StreamSelect. It supplies an in-memory router, a data cache seeded with sample notifications and streams, and a signed-in sample user, so those components render with no backend. UI-kit components (Button, Card, Badge, KpiCard and the rest) don't need it.

- `path`: current route (default `/dashboard`). It drives the active sidebar item and the AppLayout title.
- `role`: the user's role, which drives which sidebar items show. One of `OWNER`, `SYSTEM_ADMIN`, `HEADTEACHER` (default), `ACADEMIC_TEACHER`, `DISCIPLINE_TEACHER`, `CLASS_TEACHER`, `SUBJECT_TEACHER`, `TEACHER`, `BURSAR`, `PARENT`, `STUDENT`.
- `fullName`, `email`: the sample user.
- `enabledModules`: which optional modules are on (default all: `fees`, `attendance`, `timetable`, `boarding`, `library`, `transport`, `homepackages`, `exams`, `reports`, `analytics`, `communications`, `sms`, `school_calendar`).
- `notifications`, `streams`: override the seeded sample data.

Wrap the whole tree once, at the root of the design.

```jsx
<ShulePreviewProvider path="/students" role="HEADTEACHER">
  <Routes>
    <Route element={<AppLayout />}>
      <Route path="/students" element={<Card>...</Card>} />
    </Route>
  </Routes>
</ShulePreviewProvider>
```
