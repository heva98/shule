---
category: Navigation
---
Underlined tab bar for switching between views on one page. The active tab gets a brand-blue underline and text. It is controlled: you own the active id and render the matching panel yourself.

- `tabs`: `[{ id, label }]`.
- `active`: the selected `id`. `onChange(id)`: called on click.

```jsx
const [tab, setTab] = useState('invoices')
<Tabs
  tabs={[{ id: 'invoices', label: 'Invoices' }, { id: 'payments', label: 'Payments' }, { id: 'statement', label: 'Statement' }]}
  active={tab}
  onChange={setTab}
/>
```
