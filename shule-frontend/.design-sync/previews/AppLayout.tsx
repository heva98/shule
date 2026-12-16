import { ShulePreviewProvider, AppLayout, Routes, Route, KpiCard, StatCard, Card, Badge, TZSAmount, Icons } from 'shule-frontend'

const { Wallet, CalendarCheck, GraduationCap, Users, AlertTriangle } = Icons

const PAYMENTS = [
  { name: 'Amani Mushi', cls: 'Form 2A', amount: 450000, status: 'PAID' },
  { name: 'Zawadi Komba', cls: 'Std 5B', amount: 200000, status: 'PARTIAL' },
  { name: 'Baraka Lyimo', cls: 'Form 4A', amount: 0, status: 'UNPAID' },
  { name: 'Rehema Said', cls: 'Std 7A', amount: 380000, status: 'PAID' },
]

function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard title="Collected" value="TZS 48.2M" icon={Wallet} tone="primary" percent={72.4} />
        <KpiCard title="Attendance" value="612 / 640" icon={CalendarCheck} tone="success" percent={95.6} />
        <StatCard title="Students" value="1,248" icon={GraduationCap} color="bg-primary" />
        <StatCard title="Staff" value="86" icon={Users} color="bg-purple" />
      </div>
      <Card padding="p-0" className="overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-ink">Recent payments</h3>
          <span className="text-xs text-gray-400 flex items-center gap-1"><AlertTriangle size={12} /> 143 defaulters</span>
        </div>
        <table className="data-table w-full text-sm">
          <thead><tr><th className="text-left">Pupil</th><th className="text-left">Class</th><th className="text-right">Amount</th><th className="text-left">Status</th></tr></thead>
          <tbody>
            {PAYMENTS.map((p) => (
              <tr key={p.name}>
                <td className="font-medium text-gray-800">{p.name}</td>
                <td className="text-gray-500">{p.cls}</td>
                <td className="text-right"><TZSAmount amount={p.amount} /></td>
                <td><Badge status={p.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

// AppLayout's root is h-screen; the [&>div]:!h-full frame pins it to a fixed
// box so the card's padding can't push the shell past the viewport.
export const Dashboard = () => (
  <ShulePreviewProvider path="/dashboard">
    <div className="w-[1240px] h-[720px] overflow-hidden [&>div]:!h-full">
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
        </Route>
      </Routes>
    </div>
  </ShulePreviewProvider>
)
