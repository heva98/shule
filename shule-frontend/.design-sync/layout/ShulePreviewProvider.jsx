// Preview context for the layout components (see entry.jsx).
import { useState } from 'react'
import { MemoryRouter, useInRouterContext } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthContext } from '../../src/context/AuthContext'

// Every optional module, so the sidebar shows the full navigation.
const ALL_MODULES = [
  'fees', 'attendance', 'timetable', 'boarding', 'library', 'transport',
  'homepackages', 'exams', 'reports', 'analytics', 'communications', 'sms',
  'school_calendar',
]

const SAMPLE_USER = {
  id: 1,
  full_name: 'Neema Mwakyusa',
  email: 'headteacher@shule.ac.tz',
  role: 'HEADTEACHER',
}

const SAMPLE_NOTIFICATIONS = {
  unread_count: 3,
  results: [
    { id: 1, category: 'EXAM', is_read: false, title: 'Mid-term marks submitted', message: 'Form 2 Mathematics marks are ready for review.', created_at: new Date(Date.now() - 12 * 60000).toISOString() },
    { id: 2, category: 'LEAVE', is_read: false, title: 'Leave request approved', message: 'Mr. Juma’s leave for 24–26 November was approved.', created_at: new Date(Date.now() - 3 * 3600000).toISOString() },
    { id: 3, category: 'DISCIPLINE', is_read: false, title: 'Discipline case opened', message: 'A new case was logged for a Standard 6 pupil.', created_at: new Date(Date.now() - 26 * 3600000).toISOString() },
    { id: 4, category: 'GENERAL', is_read: true, title: 'Term 2 calendar published', message: 'The school calendar for Term 2 is now available.', created_at: new Date(Date.now() - 4 * 86400000).toISOString() },
  ],
}

const SAMPLE_STREAMS = [{ name: 'A' }, { name: 'B' }, { name: 'BLUE' }, { name: 'GREEN' }]

/**
 * Wraps layout components (AppLayout, Sidebar, UserMenu, NotificationBell,
 * QuickSearch, StreamSelect) with what they read from context: an in-memory
 * router at `path`, a react-query cache seeded with sample notifications and
 * streams, and a signed-in user. UI-kit components need no wrapper.
 */
export function ShulePreviewProvider({
  children,
  path = '/dashboard',
  role = SAMPLE_USER.role,
  fullName = SAMPLE_USER.full_name,
  email = SAMPLE_USER.email,
  enabledModules = ALL_MODULES,
  notifications = SAMPLE_NOTIFICATIONS,
  streams = SAMPLE_STREAMS,
}) {
  // Nested inside another router (e.g. an outer ShulePreviewProvider): reuse it
  // rather than throw - react-router forbids a <Router> inside a <Router>.
  const inRouter = useInRouterContext()
  const [queryClient] = useState(() => {
    const qc = new QueryClient({
      defaultOptions: { queries: { staleTime: Infinity, retry: false, refetchInterval: false, refetchOnWindowFocus: false } },
    })
    qc.setQueryData(['auth-notifications'], notifications)
    qc.setQueryData(['streams'], streams)
    return qc
  })
  const user = { ...SAMPLE_USER, role, full_name: fullName, email, enabled_modules: enabledModules }
  const auth = {
    user,
    accessToken: 'preview',
    loading: false,
    enabledModules,
    login: async () => user,
    logout: () => {},
    refreshUser: async () => user,
  }
  return (
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={auth}>
        {inRouter ? children : <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>}
      </AuthContext.Provider>
    </QueryClientProvider>
  )
}
