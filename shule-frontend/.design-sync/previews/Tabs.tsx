import { useState } from 'react'
import { Tabs, Card } from 'shule-frontend'

const STUDENT_TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'fees', label: 'Fees' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'results', label: 'Exam results' },
  { id: 'discipline', label: 'Discipline' },
]

export const StudentProfile = () => {
  const [tab, setTab] = useState('fees')
  return (
    <div className="p-4 w-[640px]">
      <Card padding="p-0">
        <div className="px-5 pt-2"><Tabs tabs={STUDENT_TABS} active={tab} onChange={setTab} /></div>
        <div className="p-5 text-sm text-gray-500">Showing the <span className="font-medium text-gray-800">{STUDENT_TABS.find((t) => t.id === tab)?.label}</span> panel.</div>
      </Card>
    </div>
  )
}

export const TwoTabs = () => {
  const [tab, setTab] = useState('invoices')
  return (
    <div className="p-4 w-[420px]">
      <Tabs tabs={[{ id: 'invoices', label: 'Invoices' }, { id: 'payments', label: 'Payments' }]} active={tab} onChange={setTab} />
    </div>
  )
}
