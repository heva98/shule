import { Button, Icons } from 'shule-frontend'

const { Plus, Trash2, Download, Save } = Icons

export const Variants = () => (
  <div className="flex flex-wrap items-center gap-3 p-4">
    <Button icon={Plus}>New Student</Button>
    <Button variant="outline">Cancel</Button>
    <Button variant="danger" icon={Trash2}>Delete invoice</Button>
    <Button variant="ghost" icon={Download}>Export</Button>
  </div>
)

export const Small = () => (
  <div className="flex flex-wrap items-center gap-2 p-4">
    <Button size="sm" icon={Plus}>Add subject</Button>
    <Button size="sm" variant="outline">View</Button>
    <Button size="sm" variant="danger">Remove</Button>
    <Button size="sm" variant="ghost" icon={Download}>CSV</Button>
  </div>
)

export const Disabled = () => (
  <div className="flex flex-wrap items-center gap-3 p-4">
    <Button icon={Save} disabled>Saving…</Button>
    <Button variant="outline" disabled>Cancel</Button>
  </div>
)

export const ModalFooter = () => (
  <div className="w-[420px] bg-white rounded-xl border border-gray-100 shadow-card">
    <div className="px-6 py-4 text-sm text-gray-600">Record a payment of TZS 450,000 for Amani Mushi (Form 2A)?</div>
    <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
      <Button variant="outline">Cancel</Button>
      <Button icon={Save}>Save payment</Button>
    </div>
  </div>
)
