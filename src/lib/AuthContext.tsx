
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from './supabase'

type AuthState = {
  user: User | null
  isAdmin: boolean
  // True until the session and (for signed-in users) the role are known.
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

// One place that knows who is signed in. Layout, AdminRoute and Login all read
// from here instead of each running their own admin check.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [sessionReady, setSessionReady] = useState(false)
  const [role, setRole] = useState<{
    userId: string
    isAdmin: boolean
  } | null>(null)

  useEffect(() => {
    if (!supabase) {
      setSessionReady(true)
      return
    }

    const client = supabase
    let active = true
    let settled = false

    // Keep this callback synchronous. Calling other Supabase methods inside it
    // can dead-lock the auth client, so the role lookup lives in its own effect.
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return

      settled = true
      setUser(session?.user ?? null)
      setSessionReady(true)
    })

    // Fallback in case the listener does not report the initial session.
    void client.auth.getSession().then(({ data: result }) => {
      if (!active || settled) return

      setUser(result.session?.user ?? null)
      setSessionReady(true)
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const userId = user?.id ?? null

  useEffect(() => {
    if (!supabase || !userId) return

    const client = supabase
    const id = userId
    let active = true

    async function loadRole() {
      const { data, error } = await client
        .from('profiles')
        .select('role')
        .eq('id', id)
        .maybeSingle()

      if (!active) return

      setRole({ userId: id, isAdmin: !error && data?.role === 'admin' })
    }

    void loadRole()

    return () => {
      active = false
    }
  }, [userId])

  const signOut = useCallback(async () => {
    if (!supabase) return

    const { error } = await supabase.auth.signOut()

    if (error) console.error('Sign out failed:', error)

    setRole(null)
  }, [])

  const isAdmin = Boolean(
    userId && role && role.userId === userId && role.isAdmin,
  )

  const loading =
    !sessionReady || (userId !== null && role?.userId !== userId)

  const value = useMemo(
    () => ({ user, isAdmin, loading, signOut }),
    [user, isAdmin, loading, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)

  if (!value) {
    throw new Error('useAuth must be used inside <AuthProvider>.')
  }

  return value
}
