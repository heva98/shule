import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api, { setUnauthorizedHandler } from '../lib/axios'

// Exported so the design-sync preview provider (.design-sync/entry.jsx) can
// supply a sample signed-in user without a backend. App code uses useAuth().
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null)

// Stable reference so `enabledModules` doesn't churn the context useMemo below
// on every render when the user payload has no list yet.
const NO_MODULES = []

function decodeJwt(token) {
  try {
    return JSON.parse(atob(token.split('.')[1]))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('shule_access'))
  const [loading, setLoading] = useState(!!localStorage.getItem('shule_access'))

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null)
      setAccessToken(null)
    })
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('shule_access')
    if (!token) return

    api
      .get('/auth/me/')
      .then(({ data }) => setUser(data))
      .catch((err) => {
        if (err.response?.status === 404) {
          const payload = decodeJwt(token)
          if (payload) {
            setUser({ id: payload.user_id, role: payload.role ?? 'TEACHER' })
          } else {
            localStorage.removeItem('shule_access')
            localStorage.removeItem('shule_refresh')
            setAccessToken(null)
          }
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login/', { email, password })
    localStorage.setItem('shule_access', data.access)
    if (data.refresh) localStorage.setItem('shule_refresh', data.refresh)
    setAccessToken(data.access)

    let profile = data.user ?? null
    if (!profile) {
      const { data: me } = await api.get('/auth/me/')
      profile = me
    }
    setUser(profile)
    return profile
  }, [])

  // Re-reads the signed-in user, e.g. after an admin changes which modules
  // are on, so the sidebar and route guards follow without a reload.
  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/auth/me/')
    setUser(data)
    return data
  }, [])

  // `user.enabled_modules` rides along on /auth/login/ and /auth/me/ (see
  // UserSerializer) so module-gated dashboard queries don't have to wait on
  // a separate /api/config/ round trip before they can even start.
  const enabledModules = user?.enabled_modules ?? NO_MODULES

  const logout = useCallback(async () => {
    const refresh = localStorage.getItem('shule_refresh')
    // Revoke the refresh token server-side so it can't be reused (stolen
    // token, shared/public computer, etc.) — awaited so the request completes
    // before the redirect below unloads the page. Client state is cleared
    // either way; a failed revoke shouldn't trap the user in a logged-in UI.
    if (refresh) {
      await api.post('/auth/logout/', { refresh }).catch(() => {})
    }
    localStorage.removeItem('shule_access')
    localStorage.removeItem('shule_refresh')
    setUser(null)
    setAccessToken(null)
    window.location.href = '/login'
  }, [])

  // login/logout/refreshUser are already stable (useCallback with no deps), so this only
  // changes reference when user/accessToken/loading actually change —
  // without it, every consumer of useAuth() re-renders on every AuthProvider
  // render since the object literal would be a new reference each time.
  const value = useMemo(
    () => ({ user, accessToken, loading, login, logout, refreshUser, enabledModules }),
    [user, accessToken, loading, login, logout, refreshUser, enabledModules]
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Standard context + hook pairing; splitting into two files for HMR ergonomics
// only would just add indirection for every one of this hook's many call sites.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
