import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useNotification } from '../contexts/NotificationContext'
import { supabase } from '../config/supabase'
import { ArrowLeft, Save, User, CheckCircle, Shield, MapPin, XCircle } from 'lucide-react'
import RoleSelector from '../components/RoleSelector'
import StationSelector from '../components/StationSelector'

const UserEdit = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { id } = useParams()
  const { showSuccess, showError } = useNotification()
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [user, setUser] = useState(null)
  const [stations, setStations] = useState([])
  const [selectedStations, setSelectedStations] = useState([])
  const [formData, setFormData] = useState({
    username: '',
    full_name: '',
    role: 'operator',
    is_active: true
  })

  useEffect(() => {
    fetchUser()
    fetchStations()
  }, [id])

  const fetchUser = async () => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select(`
          *,
          user_stations(
            station_id,
            stations(id, name)
          )
        `)
        .eq('id', id)
        .single()

      if (error) throw error
      
      setUser(data)
      setFormData({
        username: data.username || '',
        full_name: data.full_name || '',
        role: data.role || 'operator',
        is_active: data.is_active !== undefined ? data.is_active : true
      })
      
      // Set selected stations
      const userStationIds = data.user_stations?.map(us => us.station_id) || []
      setSelectedStations(userStationIds)
    } catch (error) {
      console.error('Error fetching user:', error)
      showError(t('users.errorLoadingUser'))
      navigate('/users')
    } finally {
      setLoading(false)
    }
  }

  const fetchStations = async () => {
    try {
      const { data, error } = await supabase
        .from('stations')
        .select('*')
        .order('name')

      if (error) throw error
      setStations(data || [])
    } catch (error) {
      console.error('Error fetching stations:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      // Update user profile
      const { error: profileError } = await supabase
        .from('user_profiles')
        .update({
          full_name: formData.full_name,
          role: formData.role,
          is_active: formData.is_active
        })
        .eq('id', id)

      if (profileError) throw profileError

      // Only update stations if user is operator (admin/supervisor get all stations automatically)
      if (formData.role === 'operator') {
        // Delete existing station assignments
        await supabase
          .from('user_stations')
          .delete()
          .eq('user_id', id)

        // Insert new station assignments
        if (selectedStations.length > 0) {
          const stationAssignments = selectedStations.map(stationId => ({
            user_id: id,
            station_id: stationId
          }))

          const { error: stationError } = await supabase
            .from('user_stations')
            .insert(stationAssignments)

          if (stationError) throw stationError
        }
      }

      showSuccess(t('users.userUpdated'))
      navigate('/users')
    } catch (error) {
      console.error('Error updating user:', error)
      showError(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleStationToggle = (stationId) => {
    setSelectedStations(prev => 
      prev.includes(stationId)
        ? prev.filter(id => id !== stationId)
        : [...prev, stationId]
    )
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  if (loading) {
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
          onClick={() => navigate('/users')}
          className="user-edit-back-button"
        >
          <ArrowLeft size={20} />
          <span>{t('common.back')}</span>
        </button>
      </div>

      {/* Form Card */}
      <div className="user-edit-card">
        <form onSubmit={handleSubmit}>
          {/* Basic Information Section */}
          <div className="user-edit-section">
            <div className="user-edit-section-header">
              <User size={20} />
              <h2 className="user-edit-section-title">{t('users.basicInformation')}</h2>
            </div>
            
            <div className="user-edit-form-grid">
              {/* Username (Read-only) */}
              <div className="user-edit-form-group">
                <label className="user-edit-label">
                  {t('common.username')}
                </label>
                <input
                  type="text"
                  value={formData.username}
                  disabled
                  className="user-edit-input user-edit-input-disabled"
                />
                <p className="user-edit-help-text">{t('users.usernameCannotChange')}</p>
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
                  placeholder={t('users.enterFullName')}
                />
              </div>
            </div>
          </div>

          {/* Role Selection */}
          <div className="user-edit-section">
            <div className="user-edit-section-header">
              <Shield size={20} />
              <h2 className="user-edit-section-title">{t('users.permissions')}</h2>
            </div>
            
            <div className="user-edit-form-group">
              <RoleSelector
                value={formData.role}
                onChange={(role) => setFormData({ ...formData, role })}
                disabled={user?.is_protected || formData.role === 'admin'}
                isAdmin={formData.role === 'admin'}
              />
              {user?.is_protected && (
                <p className="user-edit-help-text" style={{ color: 'var(--color-warning)', marginTop: '0.5rem' }}>
                  🛡️ {t('users.protectedUser')}
                </p>
              )}
            </div>
          </div>

          {/* Station Assignment (only for operators) */}
          {formData.role === 'operator' && (
            <div className="user-edit-section">
              <div className="user-edit-section-header">
                <MapPin size={20} />
                <h2 className="user-edit-section-title">{t('users.assignment')}</h2>
              </div>
              
              <div className="user-edit-form-group">
                <StationSelector
                  stations={stations}
                  selectedStations={selectedStations}
                  onChange={setSelectedStations}
                  disabled={false}
                />
                {selectedStations.length === 0 && (
                  <p className="user-edit-help-text" style={{ color: 'var(--color-warning)', marginTop: '0.5rem' }}>
                    ⚠️ {t('users.noStationsWarning')}
                  </p>
                )}
              </div>
            </div>
          )}

          {(formData.role === 'admin' || formData.role === 'supervisor') && (
            <div className="user-edit-section">
              <div className="privilege-info-banner">
                <div className="privilege-icon">
                  {formData.role === 'admin' ? '👑' : '🌟'}
                </div>
                <div className="privilege-content">
                  <h4>{formData.role === 'admin' ? t('common.admin') : t('common.supervisor')}</h4>
                  <p>{formData.role === 'admin' ? t('users.adminDescription') : t('users.supervisorDescription')}</p>
                  <span className="privilege-note">
                    {t('users.allStationsAutoAssigned')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Permissions Section */}
          <div className="user-edit-section">
            <div className="user-edit-section-header">
              <CheckCircle size={20} />
              <h2 className="user-edit-section-title">{t('users.accountStatus')}</h2>
            </div>
            
            <div className="user-edit-toggles">

              {/* Active Toggle */}
              <div className="user-edit-toggle-item">
                <div className="user-edit-toggle-info">
                  <div className={`user-edit-toggle-icon ${formData.is_active ? 'user-edit-toggle-icon-active' : 'user-edit-toggle-icon-inactive'}`}>
                    {formData.is_active ? <CheckCircle size={20} /> : <XCircle size={20} />}
                  </div>
                  <div>
                    <h3 className="user-edit-toggle-title">{t('users.accountStatus')}</h3>
                    <p className="user-edit-toggle-description">
                      {formData.is_active ? t('users.accountActive') : t('users.accountInactive')}
                    </p>
                  </div>
                </div>
                <label className="user-edit-switch">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                  />
                  <span className="user-edit-switch-slider"></span>
                </label>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="user-edit-actions">
            <button
              type="button"
              onClick={() => navigate('/users')}
              className="user-edit-button user-edit-button-cancel"
              disabled={saving}
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className="user-edit-button user-edit-button-save"
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="button-spinner"></div>
                  <span>{t('common.saving')}</span>
                </>
              ) : (
                <>
                  <Save size={20} />
                  <span>{t('common.save')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UserEdit
