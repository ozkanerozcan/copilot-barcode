import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { supabase } from '../config/supabase'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [initialized, setInitialized] = useState(false)

  // Function to fetch profile for a specific user ID
  const fetchProfile = async (userId) => {
    try {
      console.log('Fetching profile for user:', userId)

      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select(`
          *,
          stations:user_stations(
            station:stations(*)
          )
        `)
        .eq('id', userId)
        .single()

      // Flatten stations array
      if (profileData && profileData.stations) {
        profileData.stations = profileData.stations.map(us => us.station)
      }

      if (profileError) {
        console.error('Profile fetch error:', profileError)
        // If RLS policy error, sign out
        if (profileError.code === '42P17' || profileError.code === 'PGRST116') {
          console.log('Access denied or not found, signing out')
          await supabase.auth.signOut()
          setUser(null)
          setProfile(null)
        }
        return null
      }

      console.log('Profile loaded successfully:', profileData)
      return profileData
    } catch (err) {
      console.error('Profile fetch exception:', err)
      return null
    }
  }

  const initializedRef = useRef(false)

  useEffect(() => {
    let isMounted = true

    // Check for existing session on mount
    const initializeAuth = async () => {
      try {
        console.log('Initializing auth...')
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()

        if (sessionError) {
          console.error('Session error:', sessionError)
          if (isMounted) {
            setLoading(false)
            setInitialized(true)
            initializedRef.current = true
          }
          return
        }

        if (session?.user) {
          console.log('Session found for user:', session.user.id)
          if (isMounted) {
            setUser(session.user)
          }

          const profileData = await fetchProfile(session.user.id)
          if (profileData && isMounted) {
            // Check if user account is active
            if (profileData.is_active === false) {
              console.log('User account is inactive - signing out')
              await supabase.auth.signOut()
              setUser(null)
              setProfile(null)
              setLoading(false)
              setInitialized(true)
              initializedRef.current = true
              return
            }
            setProfile(profileData)
          } else if (isMounted) {
            console.warn('Profile not found for user, signing out')
            await supabase.auth.signOut()
            setUser(null)
            setProfile(null)
            setLoading(false)
            setInitialized(true)
            initializedRef.current = true
          }
        } else {
          console.log('No active session found')
        }

        if (isMounted) {
          setLoading(false)
          setInitialized(true)
          initializedRef.current = true
        }
      } catch (error) {
        console.error('Error initializing auth:', error)
        if (isMounted) {
          setLoading(false)
          setInitialized(true)
          initializedRef.current = true
        }
      }
    }

    initializeAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.id)

        if (!initializedRef.current) {
          console.log('Skipping auth state change, not initialized yet')
          return
        }

        if (session?.user) {
          if (isMounted) {
            setUser(session.user)
          }

          const profileData = await fetchProfile(session.user.id)
          if (profileData && isMounted) {
            // Check if user account is active
            if (profileData.is_active === false) {
              console.log('User account is inactive')
              await supabase.auth.signOut()
              setUser(null)
              setProfile(null)
              return
            }
            setProfile(profileData)
          } else if (isMounted && event !== 'SIGNED_OUT') {
            console.warn('Profile not found during state change')
            setProfile(null)
          }
        } else {
          if (isMounted) {
            setUser(null)
            setProfile(null)
          }
        }
      }
    )

    const forceTimeout = setTimeout(() => {
      if (isMounted && loading) {
        console.warn('Force stopping loading after timeout')
        setLoading(false)
        setInitialized(true)
        initializedRef.current = true
      }
    }, 3000) // Reduced from 5000ms to 3000ms for better UX

    return () => {
      isMounted = false
      clearTimeout(forceTimeout)
      subscription.unsubscribe()
    }
  }, [])

  // Function to manually refresh profile
  const refreshProfile = async () => {
    if (user?.id) {
      const profileData = await fetchProfile(user.id)
      if (profileData) {
        setProfile(profileData)
      }
    }
  }

  const value = {
    user,
    profile,
    loading,
    isAdmin: profile?.role === 'admin' || false,
    isSupervisor: profile?.role === 'supervisor' || false,
    isPrivileged: profile?.role === 'admin' || profile?.role === 'supervisor' || false,
    refreshProfile,
    signOut: async () => {
      try {
        console.log('Signing out user...')
        const { error } = await supabase.auth.signOut()
        if (error) {
          console.error('Sign out error:', error)
        }
      } catch (err) {
        console.error('Sign out exception:', err)
      } finally {
        setUser(null)
        setProfile(null)
        localStorage.clear()
      }
    }
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: 'var(--bg-primary)',
        flexDirection: 'column',
        gap: '1.5rem'
      }}>
        <div style={{
          width: '60px',
          height: '60px',
          border: '4px solid var(--color-border)',
          borderTop: '4px solid var(--color-primary)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <div style={{
          fontSize: '1.25rem',
          color: 'var(--text-secondary)',
          fontWeight: '500'
        }}>
          {initialized ? 'Initializing...' : 'Loading...'}
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}


