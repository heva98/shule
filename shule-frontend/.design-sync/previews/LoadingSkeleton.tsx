import { LoadingSkeleton, Card } from 'shule-frontend'

export const Stats = () => (
  <div className="p-4 w-[1000px]">
    <LoadingSkeleton variant="stat" count={4} />
  </div>
)

export const Cards = () => (
  <div className="p-4 w-[360px]">
    <LoadingSkeleton variant="card" count={2} />
  </div>
)

export const TableRows = () => (
  <div className="p-4 w-[560px]">
    <Card padding="p-0" className="overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-xs uppercase text-gray-400">
          <tr><th className="px-4 py-3 text-left">Pupil</th><th className="px-4 py-3 text-left">Class</th><th className="px-4 py-3 text-left">Amount</th><th className="px-4 py-3 text-left">Status</th></tr>
        </thead>
        <tbody>
          <LoadingSkeleton variant="table-row" count={4} cols={4} />
        </tbody>
      </table>
    </Card>
  </div>
)
