import { UserMenu, ShulePreviewProvider } from 'shule-frontend'

const TopBar = ({ children }) => (
  <div className="flex items-center justify-end h-14 px-4 w-[420px] bg-white border-b border-gray-100 shadow-[0_1px_8px_rgba(69,65,78,0.06)]">
    {children}
  </div>
)

export const Headteacher = () => (
  <ShulePreviewProvider>
    <TopBar><UserMenu /></TopBar>
  </ShulePreviewProvider>
)

export const Bursar = () => (
  <ShulePreviewProvider fullName="Juma Bakari" email="bursar@shule.ac.tz" role="BURSAR">
    <TopBar><UserMenu /></TopBar>
  </ShulePreviewProvider>
)
