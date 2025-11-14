import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../contexts/ThemeContext'
import { supabase } from '../config/supabase'
import { usernameToEmail, getEmailDomain, isValidUsername } from '../utils/authHelpers'
import { LogIn, Package, Globe, Moon, Sun, Eye, EyeOff, UserPlus } from 'lucide-react'

const Login = () => {
  const { t, i18n } = useTranslation()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!isValidUsername(formData.username)) {
      setError('Invalid username format')
      return
    }

    setLoading(true)

    try {
      const email = usernameToEmail(formData.username, getEmailDomain())
      
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: formData.password
      })

      if (authError) throw authError

      // Check if user is active
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('is_active')
        .eq('id', data.user.id)
        .single()

      if (profileError || !profileData?.is_active) {
        await supabase.auth.signOut()
        setError(t('auth.accountInactive'))
        return
      }

      navigate('/')
    } catch (err) {
      setError(t('auth.invalidCredentials'))
    } finally {
      setLoading(false)
    }
  }

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'tr' : 'en'
    i18n.changeLanguage(newLang)
    localStorage.setItem('language', newLang)
  }

  return (
    <div className="login-container">
      {/* Background Pattern */}
      <div className="login-background"></div>
      
      {/* Top Controls */}
      <div className="login-controls">
        <button 
          onClick={toggleLanguage}
          className="control-button"
          title={i18n.language === 'en' ? 'Türkçe' : 'English'}
        >
          <Globe size={20} />
          <span>{i18n.language === 'en' ? 'TR' : 'EN'}</span>
        </button>
        
        <button 
          onClick={toggleTheme}
          className="control-button"
          title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
      </div>

      {/* Login Card */}
      <div className="login-card">
        {/* Logo Section */}
        <div className="login-header">
          <div className="login-logo">
            <Package size={48} />
          </div>
          <h1 className="login-title">Barcode Tracking</h1>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="login-alert">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
              </svg>
              <span>{error}</span>
            </div>
          )}
          
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              {t('common.username')}
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              className="form-input"
              placeholder={t('auth.enterUsername')}
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              {t('common.password')}
            </label>
            <div className="password-input-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                className="form-input"
                placeholder={t('auth.enterPassword')}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="login-submit-button"
          >
            {loading ? (
              <>
                <div className="button-spinner"></div>
                <span>{t('common.loading')}</span>
              </>
            ) : (
              <>
                <LogIn size={20} />
                <span>{t('auth.loginButton')}</span>
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="login-footer">
          <Link to="/register" className="register-link">
            <UserPlus size={16} />
            {t('auth.createAccount')}
          </Link>
          <p className="login-copyright">© 2025 Barcode Tracking System</p>
        </div>
      </div>
    </div>
  )
}

export default Login
