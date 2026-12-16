import { Badge } from 'shule-frontend'

const Row = ({ label, children }) => (
  <div className="flex items-center gap-3">
    <span className="w-24 text-xs font-medium text-gray-500">{label}</span>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
)

export const Fees = () => (
  <div className="flex flex-wrap gap-2 p-4">
    <Badge status="PAID" />
    <Badge status="PARTIAL" />
    <Badge status="UNPAID" />
    <Badge status="OVERDUE" />
  </div>
)

export const AllStatuses = () => (
  <div className="space-y-3 p-4">
    <Row label="Students">
      <Badge status="ACTIVE" /><Badge status="SUSPENDED" /><Badge status="EXPELLED" /><Badge status="TRANSFERRED" /><Badge status="GRADUATED" />
    </Row>
    <Row label="Attendance">
      <Badge status="PRESENT" /><Badge status="ABSENT" /><Badge status="LATE" /><Badge status="EXCUSED" />
    </Row>
    <Row label="Approvals">
      <Badge status="PENDING" /><Badge status="APPROVED" /><Badge status="REJECTED" />
    </Row>
  </div>
)

export const CustomLabels = () => (
  <div className="flex flex-wrap gap-2 p-4">
    <Badge status="PAID" label="Cleared" />
    <Badge label="Form 2" colorClass="bg-blue-100 text-blue-700" />
    <Badge label="Boarder" colorClass="bg-violet-100 text-violet-700" />
    <Badge label="Day scholar" />
  </div>
)
