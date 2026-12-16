import { TZSAmount } from 'shule-frontend'

export const States = () => (
  <div className="space-y-2 p-4 text-sm">
    <div className="flex justify-between w-64"><span className="text-gray-500">Term fee</span><TZSAmount amount={1250000} /></div>
    <div className="flex justify-between w-64"><span className="text-gray-500">Balance cleared</span><TZSAmount amount={0} /></div>
    <div className="flex justify-between w-64"><span className="text-gray-500">Overdue</span><TZSAmount amount={-350000} /></div>
  </div>
)

export const Headline = () => (
  <div className="p-4">
    <p className="text-xs text-gray-500 mb-1">Outstanding balance</p>
    <TZSAmount amount="-1840500.00" className="text-2xl font-bold" />
  </div>
)

export const StatementColumn = () => (
  <div className="p-4 w-72">
    <table className="w-full text-sm">
      <tbody className="divide-y divide-gray-100">
        <tr><td className="py-2 text-gray-600">Tuition, Term 1</td><td className="py-2 text-right"><TZSAmount amount={900000} /></td></tr>
        <tr><td className="py-2 text-gray-600">Transport</td><td className="py-2 text-right"><TZSAmount amount={180000} /></td></tr>
        <tr><td className="py-2 text-gray-600">Payment received</td><td className="py-2 text-right"><TZSAmount amount={-1080000} /></td></tr>
        <tr><td className="py-2 font-semibold text-ink">Balance</td><td className="py-2 text-right"><TZSAmount amount={0} className="font-semibold" /></td></tr>
      </tbody>
    </table>
  </div>
)
