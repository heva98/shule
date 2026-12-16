import { useState } from 'react'
import { StreamSelect, ShulePreviewProvider } from 'shule-frontend'

const field = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary'

export const InForm = () => {
  const [stream, setStream] = useState('BLUE')
  return (
    <ShulePreviewProvider>
    <div className="p-4 w-[320px] space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
        <select className={field} defaultValue="FORM2"><option value="FORM2">Form 2</option></select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Stream</label>
        <StreamSelect value={stream} onChange={(e) => setStream(e.target.value)} className={field} />
      </div>
    </div>
    </ShulePreviewProvider>
  )
}

export const Empty = () => (
  <ShulePreviewProvider>
  <div className="p-4 w-[320px]">
    <label className="block text-sm font-medium text-gray-700 mb-1">Stream</label>
    <StreamSelect value="" onChange={() => {}} emptyLabel="All streams" className={field} />
  </div>
  </ShulePreviewProvider>
)
