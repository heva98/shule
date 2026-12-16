import { Sidebar, ShulePreviewProvider } from 'shule-frontend'

export const Headteacher = () => (
  <ShulePreviewProvider path="/dashboard">
    <div className="h-[680px] flex">
      <Sidebar />
    </div>
  </ShulePreviewProvider>
)

export const BursarOnFeeReports = () => (
  <ShulePreviewProvider path="/fees/reports" role="BURSAR" fullName="Juma Bakari">
    <div className="h-[680px] flex">
      <Sidebar />
    </div>
  </ShulePreviewProvider>
)

export const Collapsed = () => (
  <ShulePreviewProvider path="/students">
    <div className="h-[680px] flex">
      <Sidebar collapsed />
    </div>
  </ShulePreviewProvider>
)
