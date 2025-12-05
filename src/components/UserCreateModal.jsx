import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import { adminUserService } from '../services/adminUserService'
import { UserPlus, Eye, EyeOff, X } from 'lucide-react'
import './UserCreateModal.css'

const UserCreateModal = ({ isOpen, onClose, onSuccess }) => {
  const { t } = useTranslation()
  const { profile } = useAuth()
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    is_active: false // New users should be inactive by default
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)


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

      // User creation successful
      onSuccess && onSuccess()
      handleClose()

    } catch (err) {
      console.error('User creation error:', err)
      setError(err.message || t('auth.registrationFailed'))
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setFormData({
      username: '',
      password: '',
      confirmPassword: '',
      full_name: ''
    })
    setError('')
    setShowPassword(false)
    setShowConfirmPassword(false)
    onClose()
  }


  if (!isOpen) return null

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">{t('auth.registerTitle')}</h2>
          <button 
            onClick={handleClose}
            className="modal-close-btn"
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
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

          <div className="modal-actions">
            <button 
              type="button" 
              onClick={handleClose}
              className="btn btn-secondary"
              disabled={loading}
            >
              {t('common.cancel')}
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  {t('auth.registering')}
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  {t('auth.registerButton')}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UserCreateModal