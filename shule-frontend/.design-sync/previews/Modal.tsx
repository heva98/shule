import { Modal, Button, TZSAmount, Icons } from 'shule-frontend'

const { Save } = Icons

// Modal is position:fixed; a transformed frame becomes its containing block,
// so the open dialog renders inside the preview cell.
const Frame = ({ h, children }) => (
  <div className={`relative w-[640px] ${h} overflow-hidden bg-surface [transform:translateZ(0)]`}>{children}</div>
)

const field = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary'

export const RecordPayment = () => (
  <Frame h="h-[520px]">
  <Modal isOpen onClose={() => {}} title="Record payment" size="md">
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between rounded-lg bg-surface px-4 py-3 text-sm">
        <div><p className="font-medium text-gray-800">Amani Mushi</p><p className="text-xs text-gray-400">Form 2A · ADM 2023/0147</p></div>
        <div className="text-right"><p className="text-xs text-gray-400">Balance</p><TZSAmount amount={-450000} className="font-semibold" /></div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Amount (TZS)</label>
        <input className={field} defaultValue="450,000" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Method</label>
        <select className={field} defaultValue="MOBILE"><option value="MOBILE">M-Pesa</option><option>Bank deposit</option><option>Cash</option></select>
      </div>
    </div>
    <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
      <Button variant="outline">Cancel</Button>
      <Button icon={Save}>Save payment</Button>
    </div>
  </Modal>
  </Frame>
)

export const Confirm = () => (
  <Frame h="h-[300px]">
  <Modal isOpen onClose={() => {}} title="Delete invoice?" size="sm">
    <div className="p-6 text-sm text-gray-600">
      Invoice INV-2025-0381 for Baraka Lyimo will be removed. Payments already recorded against it are kept.
    </div>
    <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
      <Button variant="outline">Keep invoice</Button>
      <Button variant="danger">Delete</Button>
    </div>
  </Modal>
  </Frame>
)
