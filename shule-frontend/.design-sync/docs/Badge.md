---
category: Data display
---
Small rounded status pill. Pass a `status` code and it picks the label and colour; this is how every status in Shule SMS is shown (student status, invoice status, attendance, approvals).

- `status`: one of `ACTIVE`, `SUSPENDED`, `EXPELLED`, `TRANSFERRED`, `GRADUATED` (students); `PAID`, `PARTIAL`, `UNPAID`, `OVERDUE` (fees); `PRESENT`, `ABSENT`, `LATE`, `EXCUSED` (attendance); `PENDING`, `APPROVED`, `REJECTED` (approvals). Green = good, amber = partial/pending, red = bad, blue = informational.
- `label`: overrides the text (colour still comes from `status`).
- `colorClass`: fully manual Tailwind colour pair, e.g. `"bg-purple-100 text-purple-700"`. Unknown status with no `colorClass` renders gray.

```jsx
<Badge status="PAID" />
<Badge status="OVERDUE" />
<Badge status="ACTIVE" label="Enrolled" />
<Badge label="Form 2" colorClass="bg-blue-100 text-blue-700" />
```
