---
category: Layout
---
Top-bar bell with a red unread-count badge (shows `9+` past nine) and a dropdown list of notifications, each with a category dot (exam = light blue, class assignment = orange, discipline = red, leave = green, general = gray), title, message and relative time. Unread rows are tinted blue, and "Mark all read" appears while any are unread.

Notifications come from the API, so render it inside `ShulePreviewProvider`, which seeds sample notifications. Pass its `notifications` prop (`{ unread_count, results: [{ id, category, is_read, title, message, created_at }] }`) to change them. It takes no props itself.

```jsx
<ShulePreviewProvider><NotificationBell /></ShulePreviewProvider>
```
