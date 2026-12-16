---
category: Feedback
---
Dialog over a dimmed backdrop, with a title bar and close button. Closes on backdrop click and Escape. It renders nothing when `isOpen` is false, so control it with state.

- `isOpen`, `onClose` (required together), `title`.
- `size`: `sm` (max-w-md), `md` (default, max-w-lg), `lg` (max-w-2xl), `xl` (max-w-4xl).
- `hideHeader`: drop the title bar (for custom headers).
- Children render directly under the header with no padding: wrap the body in `<div className="p-6 space-y-4">` and put actions in a footer `<div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">`.

```jsx
<Modal isOpen={open} onClose={() => setOpen(false)} title="Record payment" size="md">
  <div className="p-6 space-y-4">...form fields...</div>
  <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
    <Button>Save payment</Button>
  </div>
</Modal>
```
