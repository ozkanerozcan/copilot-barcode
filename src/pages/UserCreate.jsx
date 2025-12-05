import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useNotification } from '../contexts/NotificationContext'
import { useAuth } from '../contexts/AuthContext'
import { adminUserService } from '../services/adminUserService'
import { ArrowLeft, Save, User, Eye, EyeOff } from 'lucide-react'
import './UserCreate.css'

const UserCreate = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { showSuccess, showError } = useNotification()
  const { user, profile } = useAuth()
  
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    is_active: false // New users should be inactive by default
  })
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  useEffect(() => {
    // Check admin service status
    const initializeComponent = async () => {
      const serviceStatus = adminUserService.getServiceStatus()
      if (!serviceStatus.configured) {
        showError('Admin service not configured. Please contact administrator.')
        return
      }
    }

    initializeComponent()
  }, [showError])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Use admin service to create user
      const result = await adminUserService.createUser(formData, profile)

      if (!result.success) {
        setError(result.error)
        return
      }

      showSuccess(t('users.userCreated'))
      navigate('/users')

    } catch (err) {
      console.error('User creation error:', err)
      setError(err.message || t('auth.registrationFailed'))
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }


  const handleBack = () => {
    navigate('/users')
  }

  if (loading && !formData.username) {
    return (
      <div className="user-edit-loading">
        <div className="spinner"></div>
        <p>{t('common.loading')}</p>
      </div>
    )
  }

  return (
    <div className="user-edit-container">
      {/* Header */}
      <div className="user-edit-header">
        <button 
          onClick={handleBack}
          className="user-edit-back-button"
        >
          <ArrowLeft size={20} />
          <span>{t('common.back')}</span>
        </button>
      </div>

      {/* Form Card */}
      <div className="user-edit-card">
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="error-message" style={{ marginBottom: '1.5rem' }}>
              {error}
            </div>
          )}

          {/* Basic Information Section */}
          <div className="user-edit-section">
            <div className="user-edit-section-header">
              <User size={20} />
              <h2 className="user-edit-section-title">{t('users.basicInformation')}</h2>
            </div>
            
            <div className="user-edit-form-grid">
              {/* Username */}
              <div className="user-edit-form-group">
                <label className="user-edit-label">
                  {t('common.username')}
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="user-edit-input"
                  placeholder={t('auth.enterUsername')}
                  disabled={loading}
                  required
                />
                <p className="user-edit-help-text">{t('auth.usernameHint')}</p>
              </div>

              {/* Full Name */}
              <div className="user-edit-form-group">
                <label className="user-edit-label">
                  {t('common.fullName')}
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className="user-edit-input"
                  placeholder={t('profile.enterFullName')}
                  disabled={loading}
                  required
                />
              </div>


              {/* Password */}
              <div className="user-edit-form-group">
                <label className="user-edit-label">
                  {t('common.password')}
                </label>
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="user-edit-input"
                    placeholder={t('auth.enterPassword')}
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
                <p className="user-edit-help-text">{t('auth.passwordHint')}</p>
              </div>

              {/* Confirm Password */}
              <div className="user-edit-form-group">
                <label className="user-edit-label">
                  {t('auth.confirmPassword')}
                </label>
                <div className="password-input-wrapper">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="user-edit-input"
                    placeholder={t('auth.enterPasswordAgain')}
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
            </div>
          </div>

          {/* Action Buttons */}
          <div className="user-edit-actions">
            <button
              type="button"
              onClick={handleBack}
              className="user-edit-button user-edit-button-cancel"
              disabled={loading}
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className="user-edit-button user-edit-button-save"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="button-spinner"></div>
                  <span>{t('auth.registering')}</span>
                </>
              ) : (
                <>
                  <Save size={20} />
                  <span>{t('users.createUser')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UserCreate