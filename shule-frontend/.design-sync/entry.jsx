// Bundle entry for the Claude Design sync (window.ShuleSMS). Re-exports the
// app's reusable UI kit and layout shell, plus ShulePreviewProvider: the
// context the layout pieces need (router, react-query, signed-in user) with
// sample data and no backend. Not imported by the app.

export { default as Badge } from '../src/components/ui/Badge'
export { default as Button } from '../src/components/ui/Button'
export { default as Card } from '../src/components/ui/Card'
export { default as EmptyState } from '../src/components/ui/EmptyState'
export { default as KpiCard } from '../src/components/ui/KpiCard'
export { default as LoadingSkeleton } from '../src/components/ui/LoadingSkeleton'
export { default as Modal } from '../src/components/ui/Modal'
export { default as Skeleton } from '../src/components/ui/Skeleton'
export { default as StatCard } from '../src/components/ui/StatCard'
export { default as StreamSelect } from '../src/components/ui/StreamSelect'
export { default as TZSAmount } from '../src/components/ui/TZSAmount'
export { default as Tabs } from '../src/components/ui/Tabs'

export { default as AppLayout } from '../src/components/layout/AppLayout'
export { default as Sidebar } from '../src/components/layout/Sidebar'
export { default as UserMenu } from '../src/components/layout/UserMenu'
export { default as NotificationBell } from '../src/components/layout/NotificationBell'
export { default as QuickSearch } from '../src/components/layout/QuickSearch'

// Routing primitives, so AppLayout (which renders its page through <Outlet/>)
// can be composed with page content inside ShulePreviewProvider.
export { Routes, Route, Outlet } from 'react-router-dom'

export { ShulePreviewProvider } from './layout/ShulePreviewProvider'

// The app's icon set (lucide-react), namespaced so icon names like `Badge`
// can't collide with components: window.ShuleSMS.Icons.Plus, etc.
export * as Icons from 'lucide-react'
