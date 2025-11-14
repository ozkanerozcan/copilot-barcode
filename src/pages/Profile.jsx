import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import { supabase } from '../config/supabase'
import { getEmailDomain } from '../utils/authHelpers'
import { User, Mail, Shield, Calendar, Edit2, X, Save, MapPin, Building } from 'lucide-react'

const Profile = () => {
  const { t, i18n } = useTranslation()
  const { profile, user, refreshProfile } = useAuth()
  const { showSuccess, showError } = useNotification()
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || ''
  })
  const [loading, setLoading] = useState(false)

  // Update form data when profile loads
  useEffect(() => {
    if (profile?.full_name) {
      setFormData({ full_name: profile.full_name })
    }
  }, [profile])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({ full_name: formData.full_name })
        .eq('id', user.id)

      if (error) throw error

      await refreshProfile()
      showSuccess(t('profile.profileUpdated'))
      setEditing(false)
    } catch (error) {
      console.error('Error updating profile:', error)
      showError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const email = profile?.username ? `${profile.username}@${getEmailDomain()}` : 'Loading...'
  
  // Use current language for date formatting
  const locale = i18n.language === 'tr' ? 'tr-TR' : 'en-US'
  const memberSince = profile?.created_at 
    ? new Date(profile.created_at).toLocaleDateString(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'N/A'

  if (!profile) {
    return (
      <div className="profile-container">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '400px',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-secondary)' }}>{t('common.loading')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="profile-container">
      {/* Header */}
      <div className="profile-header">
        <div className="profile-header-content">
          <h1 className="profile-title">{t('profile.title')}</h1>
          <p className="profile-subtitle">{t('profile.manageYourProfile')}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="profile-content">
        {/* Profile Card */}
        <div className="profile-card">
          {/* Avatar Section */}
          <div className="profile-avatar-section">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar">
                <User size={48} />
              </div>
              <div className="profile-avatar-badge">
                {profile?.role === 'admin' || profile?.role === 'supervisor' ? (
                  <Shield size={16} className="profile-avatar-badge-icon" />
                ) : (
                  <User size={16} className="profile-avatar-badge-icon" />
                )}
              </div>
            </div>
            <div className="profile-avatar-info">
              <h2 className="profile-avatar-name">
                {profile?.full_name || profile?.username}
              </h2>
              <p className="profile-avatar-username">@{profile?.username}</p>
              <span className={`profile-role-badge ${profile?.role === 'admin' ? 'admin' : profile?.role === 'supervisor' ? 'supervisor' : 'operator'}`}>
                {profile?.role === 'admin' 
                  ? t('common.admin') 
                  : profile?.role === 'supervisor' 
                  ? t('common.supervisor') 
                  : t('common.operator')}
              </span>
            </div>
          </div>

          {/* Divider */}
          <div className="profile-divider"></div>

          {/* Info Section */}
          {!editing ? (
            <div className="profile-info-section">
              <div className="profile-info-grid">
                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <Mail size={20} />
                  </div>
                  <div className="profile-info-content">
                    <p className="profile-info-label">{t('common.email')}</p>
                    <p className="profile-info-value">{email}</p>
                  </div>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <Shield size={20} />
                  </div>
                  <div className="profile-info-content">
                    <p className="profile-info-label">{t('common.role')}</p>
                    <p className="profile-info-value">
                      {profile?.role === 'admin' 
                        ? t('common.admin') 
                        : profile?.role === 'supervisor' 
                        ? t('common.supervisor') 
                        : t('common.operator')}
                    </p>
                  </div>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <Calendar size={20} />
                  </div>
                  <div className="profile-info-content">
                    <p className="profile-info-label">{t('profile.memberSince')}</p>
                    <p className="profile-info-value">{memberSince}</p>
                  </div>
                </div>

                {profile?.stations && profile.stations.length > 0 && (
                  <div className="profile-info-item">
                    <div className="profile-info-icon">
                      <Building size={20} />
                    </div>
                    <div className="profile-info-content">
                      <p className="profile-info-label">{t('common.stations')}</p>
                      <p className="profile-info-value">
                        {profile.stations.map(s => s.name).join(', ')}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="profile-actions">
                <button
                  onClick={() => setEditing(true)}
                  className="profile-btn profile-btn-primary"
                >
                  <Edit2 size={18} />
                  <span>{t('profile.editProfile')}</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="profile-edit-form">
              <div className="profile-form-group">
                <label className="profile-form-label">
                  {t('common.username')}
                </label>
                <input
                  type="text"
                  disabled
                  value={profile?.username}
                  className="profile-form-input profile-form-input-disabled"
                />
                <p className="profile-form-help">{t('profile.usernameCannotChange')}</p>
              </div>

              <div className="profile-form-group">
                <label className="profile-form-label">
                  {t('common.email')}
                </label>
                <input
                  type="text"
                  disabled
                  value={email}
                  className="profile-form-input profile-form-input-disabled"
                />
                <p className="profile-form-help">{t('profile.emailCannotChange')}</p>
              </div>

              <div className="profile-form-group">
                <label className="profile-form-label">
                  {t('common.fullName')} <span className="profile-form-required">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="profile-form-input"
                  placeholder={t('profile.enterFullName')}
                />
              </div>

              <div className="profile-form-actions">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false)
                    setFormData({ full_name: profile?.full_name || '' })
                  }}
                  className="profile-btn profile-btn-secondary"
                >
                  <X size={18} />
                  <span>{t('common.cancel')}</span>
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="profile-btn profile-btn-primary"
                >
                  <Save size={18} />
                  <span>{loading ? t('common.loading') : t('common.save')}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Additional Info Cards */}
        <div className="profile-stats-grid">
          <div className="profile-stat-card">
            <div className="profile-stat-icon profile-stat-icon-success">
              <User size={24} />
            </div>
            <div className="profile-stat-content">
              <p className="profile-stat-label">{t('profile.accountStatus')}</p>
              <p className="profile-stat-value">{t('profile.active')}</p>
            </div>
          </div>

          <div className="profile-stat-card">
            <div className="profile-stat-icon profile-stat-icon-info">
              <Shield size={24} />
            </div>
            <div className="profile-stat-content">
              <p className="profile-stat-label">{t('profile.accessLevel')}</p>
              <p className="profile-stat-value">
                {profile?.role === 'admin' || profile?.role === 'supervisor'
                  ? t('profile.fullAccess') 
                  : t('profile.standardAccess')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
