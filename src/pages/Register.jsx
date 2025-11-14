import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../contexts/ThemeContext'
import { supabase } from '../config/supabase'
import { usernameToEmail, getEmailDomain, isValidUsername } from '../utils/authHelpers'
import { UserPlus, Package, Globe, Moon, Sun, Eye, EyeOff, ArrowLeft } from 'lucide-react'

const Register = () => {
  const { t, i18n } = useTranslation()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ 
    username: '', 
    password: '',
    confirmPassword: '',
    full_name: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validation
    if (!isValidUsername(formData.username)) {
      setError(t('auth.invalidUsernameFormat'))
      return
    }

    if (formData.password.length < 6) {
      setError(t('auth.passwordTooShort'))
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError(t('auth.passwordsDoNotMatch'))
      return
    }

    if (!formData.full_name.trim()) {
      setError(t('auth.fullNameRequired'))
      return
    }

    setLoading(true)

    try {
      const email = usernameToEmail(formData.username, getEmailDomain())
      
      // Sign up user with Supabase Auth
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password: formData.password,
        options: {
          data: {
            username: formData.username,
            full_name: formData.full_name,
            role: 'operator'
          }
        }
      })

      if (authError) {
        if (authError.message.includes('already registered')) {
          setError(t('auth.usernameAlreadyExists'))
        } else {
          setError(authError.message)
        }
        return
      }

      // Registration successful
      setSuccess(true)
      setTimeout(() => {
        navigate('/login')
      }, 3000)

    } catch (err) {
      console.error('Registration error:', err)
      setError(t('auth.registrationFailed'))
    } finally {
      setLoading(false)
    }
  }

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'tr' : 'en'
    i18n.changeLanguage(newLang)
    localStorage.setItem('language', newLang)
  }

  if (success) {
    return (
      <div className="login-container">
        <div className="login-background"></div>
        <div className="login-card">
          <div className="login-header">
            <div className="login-icon">
              <Package size={48} strokeWidth={1.5} />
            </div>
            <h1 className="login-title">{t('auth.registrationSuccess')}</h1>
          </div>
          <div className="success-message">
            <p>{t('auth.registrationSuccessMessage')}</p>
            <p className="text-secondary">{t('auth.redirectingToLogin')}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="login-container">
      <div className="login-background"></div>
      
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

      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">
            <Package size={48} strokeWidth={1.5} />
          </div>
          <h1 className="login-title">{t('auth.registerTitle')}</h1>
          <p className="login-subtitle">{t('auth.registerSubtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="username" className="form-label">
              {t('common.username')}
            </label>
            <input
              id="username"
              type="text"
              className="form-input"
              placeholder={t('auth.enterUsername')}
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              disabled={loading}
              required
            />
            <small className="form-hint">{t('auth.usernameHint')}</small>
          </div>

          <div className="form-group">
            <label htmlFor="full_name" className="form-label">
              {t('common.fullName')}
            </label>
            <input
              id="full_name"
              type="text"
              className="form-input"
              placeholder={t('profile.enterFullName')}
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              {t('common.password')}
            </label>
            <div className="password-input-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder={t('auth.enterPassword')}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                disabled={loading}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <small className="form-hint">{t('auth.passwordHint')}</small>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword" className="form-label">
              {t('auth.confirmPassword')}
            </label>
            <div className="password-input-wrapper">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                className="form-input"
                placeholder={t('auth.enterPasswordAgain')}
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                disabled={loading}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={loading}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className="login-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                {t('auth.registering')}
              </>
            ) : (
              <>
                <UserPlus size={20} />
                {t('auth.registerButton')}
              </>
            )}
          </button>

          <div className="login-footer">
            <Link to="/login" className="register-link">
              <ArrowLeft size={16} />
              {t('auth.backToLogin')}
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Register
