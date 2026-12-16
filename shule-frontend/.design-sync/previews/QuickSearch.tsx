import { QuickSearch, ShulePreviewProvider } from 'shule-frontend'

export const InTopBar = () => (
  <ShulePreviewProvider path="/students">
  <div className="flex items-center justify-between h-14 px-4 w-[720px] bg-white border-b border-gray-100 shadow-[0_1px_8px_rgba(69,65,78,0.06)]">
    <h1 className="text-base font-semibold text-ink">Students</h1>
    <QuickSearch />
  </div>
  </ShulePreviewProvider>
)
