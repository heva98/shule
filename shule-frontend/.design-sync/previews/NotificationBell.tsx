import { NotificationBell, ShulePreviewProvider } from 'shule-frontend'

const TopBar = ({ children }) => (
  <div className="flex items-center justify-end h-14 px-4 w-[320px] bg-white border-b border-gray-100 shadow-[0_1px_8px_rgba(69,65,78,0.06)]">
    {children}
  </div>
)

export const Unread = () => (
  <ShulePreviewProvider>
    <TopBar><NotificationBell /></TopBar>
  </ShulePreviewProvider>
)

export const ManyUnread = () => (
  <ShulePreviewProvider notifications={{ unread_count: 14, results: [] }}>
    <TopBar><NotificationBell /></TopBar>
  </ShulePreviewProvider>
)

export const AllRead = () => (
  <ShulePreviewProvider notifications={{ unread_count: 0, results: [] }}>
    <TopBar><NotificationBell /></TopBar>
  </ShulePreviewProvider>
)
