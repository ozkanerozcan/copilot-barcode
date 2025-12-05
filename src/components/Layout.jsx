import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import {
  LayoutDashboard,
  Users,
  User,
  Settings,
  LogOut,
  Moon,
  Sun,
  Globe,
  Building2,
  MapPin,
  Menu,
  X
} from 'lucide-react'

const Layout = ({ children }) => {
  const { t, i18n } = useTranslation()
  const { profile, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogout = async () => {
    try {
      console.log('Logging out...')
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout error:', error)
      navigate('/login', { replace: true })
    }
  }

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'tr' : 'en'
    i18n.changeLanguage(newLang)
    localStorage.setItem('language', newLang)
  }

  const menuItems = [
    {
      path: '/',
      icon: LayoutDashboard,
      label: t('navigation.dashboard'),
      requiresPrivilege: false
    },
    {
      path: '/stations',
      icon: MapPin,
      label: t('navigation.stations'),
      requiresPrivilege: true
    },
    {
      path: '/users',
      icon: Users,
      label: t('navigation.users'),
      requiresPrivilege: true
    },
    {
      path: '/routes',
      icon: MapPin, // Using MapPin as placeholder, ideally use Route or GitMerge
      label: t('navigation.routes'), // Ensure translation exists or use literal string for now
      requiresPrivilege: true
    },
    {
      path: '/settings',
      icon: Settings,
      label: t('navigation.settings'),
      requiresPrivilege: false
    }
  ]

  const visibleMenuItems = menuItems.filter(item =>
    !item.requiresPrivilege || profile?.role === 'admin' || profile?.role === 'supervisor'
  )

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        {/* Header with Toggle */}
        <div className="sidebar-header">
          <div className="sidebar-header-content">
            {sidebarOpen ? (
              <>
                <div className="flex items-center" style={{ flex: 1 }}>
                  <Building2 size={28} color="var(--color-primary)" style={{ marginRight: '0.75rem' }} />
                  <span className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    Barcode Track
                  </span>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="sidebar-toggle-btn"
                  title={t('common.collapse')}
                >
                  <X size={20} />
                </button>
              </>
            ) : (
              <button
                onClick={() => setSidebarOpen(true)}
                className="sidebar-toggle-btn-collapsed"
                title={t('common.expand')}
              >
                <Menu size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Brand Icon (when collapsed) */}
        {!sidebarOpen && (
          <div className="sidebar-brand-collapsed">
            <Building2 size={32} color="var(--color-primary)" />
          </div>
        )}

        {/* Navigation */}
        <nav className="sidebar-nav">
          {visibleMenuItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                title={!sidebarOpen ? item.label : ''}
              >
                <Icon size={20} className="sidebar-link-icon" />
                {sidebarOpen && <span className="sidebar-link-text">{item.label}</span>}
                {isActive && sidebarOpen && <div className="sidebar-link-indicator" />}
              </Link>
            )
          })}
        </nav>

        {/* User Section */}
        <div className="sidebar-footer">
          {sidebarOpen && (
            <Link to="/profile" className="sidebar-user-info" style={{ textDecoration: 'none' }}>
              <div className="sidebar-user-avatar">
                <User size={20} />
              </div>
              <div className="sidebar-user-details">
                <p className="sidebar-user-name">
                  {profile?.full_name || profile?.username}
                </p>
                <p className="sidebar-user-role">
                  {profile?.role === 'admin'
                    ? t('common.admin')
                    : profile?.role === 'supervisor'
                      ? t('common.supervisor')
                      : t('common.operator')}
                </p>
              </div>
            </Link>
          )}

          {!sidebarOpen && (
            <Link to="/profile" className="sidebar-user-avatar-collapsed" title={t('navigation.profile')}>
              <User size={20} />
            </Link>
          )}

          {/* Controls */}
          <div className="sidebar-controls">
            <button
              onClick={toggleTheme}
              className="sidebar-control-btn"
              title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <button
              onClick={toggleLanguage}
              className="sidebar-control-btn"
              title={i18n.language === 'en' ? 'Türkçe' : 'English'}
            >
              <Globe size={18} />
              {sidebarOpen && (
                <span className="sidebar-control-text">
                  {i18n.language.toUpperCase()}
                </span>
              )}
            </button>

            <button
              onClick={handleLogout}
              className="sidebar-control-btn sidebar-logout-btn"
              title={t('common.logout')}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`main-content ${sidebarOpen ? 'main-content-expanded' : 'main-content-collapsed'}`}>
        <main className="main-content-wrapper">
          {children}
        </main>
      </div>
    </div>
  )
}

export default Layout
