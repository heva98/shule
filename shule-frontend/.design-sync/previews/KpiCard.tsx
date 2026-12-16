import { KpiCard, Icons } from 'shule-frontend'

const { Wallet, CalendarCheck, AlertTriangle, GraduationCap } = Icons

export const DashboardRow = () => (
  <div className="grid grid-cols-2 gap-4 p-4 w-[640px]">
    <KpiCard title="Fees collected" value="TZS 48,250,000" icon={Wallet} tone="primary" percent={72.4} percentLabel="of billed" />
    <KpiCard title="Attendance today" value="612 / 640" icon={CalendarCheck} tone="success" percent={95.6} percentLabel="present" />
    <KpiCard title="Outstanding balance" value="TZS 18,410,000" icon={AlertTriangle} tone="danger" subtitle="143 pupils with unpaid fees" />
    <KpiCard title="Enrolled pupils" value="1,248" icon={GraduationCap} tone="purple" subtitle="Nursery to Form 6" />
  </div>
)

export const Tones = () => (
  <div className="grid grid-cols-3 gap-4 p-4 w-[720px]">
    <KpiCard title="Primary" value="TZS 12,500,000" tone="primary" />
    <KpiCard title="Purple" value="TZS 8,200,000" tone="purple" />
    <KpiCard title="Success" value="TZS 3,900,000" tone="success" />
    <KpiCard title="Warning" value="TZS 2,150,000" tone="warning" />
    <KpiCard title="Danger" value="TZS 950,000" tone="danger" />
    <KpiCard title="Info" value="TZS 640,000" tone="info" />
  </div>
)

export const WithProgress = () => (
  <div className="p-4 w-[320px]">
    <KpiCard title="Term 1 collection" value="TZS 31,780,000" icon={Wallet} tone="info" percent={58.3} percentLabel="of TZS 54.5M" subtitle="Due date: 31 January" />
  </div>
)
