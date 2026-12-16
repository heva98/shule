import { Card, Button, Badge, TZSAmount, Icons } from 'shule-frontend'

const { Plus } = Icons

export const Default = () => (
  <div className="p-4 bg-surface w-[420px]">
    <Card>
      <h3 className="font-semibold text-ink">Term 1 fee structure</h3>
      <p className="mt-1 text-sm text-gray-500">Form 1 to Form 4, day scholars</p>
      <div className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between"><span className="text-gray-600">Tuition</span><TZSAmount amount={900000} /></div>
        <div className="flex justify-between"><span className="text-gray-600">Examination fee</span><TZSAmount amount={50000} /></div>
        <div className="flex justify-between"><span className="text-gray-600">Development levy</span><TZSAmount amount={100000} /></div>
      </div>
    </Card>
  </div>
)

export const WithHeaderAction = () => (
  <div className="p-4 bg-surface w-[420px]">
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-ink">Guardians</h3>
        <Button size="sm" variant="outline" icon={Plus}>Add</Button>
      </div>
      <div className="flex items-center justify-between text-sm">
        <div><p className="font-medium text-gray-800">Joseph Mushi</p><p className="text-xs text-gray-400">Father, +255 754 123 456</p></div>
        <Badge label="Primary" colorClass="bg-blue-100 text-blue-700" />
      </div>
      <div className="flex items-center justify-between text-sm">
        <div><p className="font-medium text-gray-800">Grace Mushi</p><p className="text-xs text-gray-400">Mother, +255 713 987 654</p></div>
      </div>
    </Card>
  </div>
)

export const TableCard = () => (
  <div className="p-4 bg-surface w-[520px]">
    <Card padding="p-0" className="overflow-hidden">
      <table className="data-table w-full text-sm">
        <thead><tr><th className="text-left">Class</th><th className="text-left">Teacher</th><th className="text-right">Pupils</th></tr></thead>
        <tbody>
          <tr><td>Form 1A</td><td>Mr. Juma Bakari</td><td className="text-right">42</td></tr>
          <tr><td>Form 1B</td><td>Ms. Neema Lyimo</td><td className="text-right">40</td></tr>
          <tr><td>Form 2A</td><td>Mr. Peter Mollel</td><td className="text-right">45</td></tr>
        </tbody>
      </table>
    </Card>
  </div>
)
