import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useNotification } from '../contexts/NotificationContext'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../config/supabase'
import StationTypeSelector from '../components/StationTypeSelector'
import {
  ArrowLeft,
  Save,
  X,
  Building2
} from 'lucide-react'

const StationEdit = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { id } = useParams()
  const { showSuccess, showError } = useNotification()
  const { profile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'STANDARD',
    config: {}
  })
  const [errors, setErrors] = useState({})

  const isEdit = id && id !== 'create'

  useEffect(() => {
    if (isEdit) {
      fetchStation()
    } else {
      setLoading(false)
    }
  }, [id])

  const fetchStation = async () => {
    try {
      const { data, error } = await supabase
        .from('stations')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error

      setFormData({
        name: data.name || '',
        description: data.description || '',
        type: data.type || 'STANDARD',
        config: data.config || {}
      })
    } catch (error) {
      console.error('Error fetching station:', error)
      showError(error.message)
      navigate('/stations')
    } finally {
      setLoading(false)
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = t('stations.nameRequired')
    } else if (formData.name.trim().length < 2) {
      newErrors.name = t('stations.nameTooShort')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleConfigChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      config: {
        ...prev.config,
        [key]: value
      }
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    setSaving(true)

    try {
      const stationData = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        type: formData.type,
        config: formData.config
      }

      let result
      if (isEdit) {
        result = await supabase
          .from('stations')
          .update(stationData)
          .eq('id', id)
      } else {
        result = await supabase
          .from('stations')
          .insert(stationData)
      }

      if (result.error) throw result.error
      showSuccess(isEdit ? t('stations.stationUpdated') : t('stations.stationCreated'))
      navigate('/stations')
    } catch (error) {
      console.error('Error saving station:', error)
      showError(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleBack = () => {
    navigate('/stations')
  }

  if (loading) return <div className="p-6">Loading...</div>

  return (
    <div className="user-edit-container">
      <div className="user-edit-header">
        <button onClick={handleBack} className="user-edit-back-button">
          <ArrowLeft size={18} />
          {t('stations.backToStations')}
        </button>
      </div>

      <div className="user-edit-card">
        <div className="user-edit-section">
          <div className="user-edit-section-header">
            <Building2 size={20} />
            <h2 className="user-edit-section-title">
              {isEdit ? t('stations.editStation') : t('stations.createStation')}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="user-edit-form-grid">
            <div className="user-edit-form-group">
              <label className="user-edit-label">Type</label>
              <StationTypeSelector
                value={formData.type}
                onChange={(type) => setFormData({ ...formData, type })}
                disabled={saving}
              />
            </div>

            <div className="user-edit-form-group">
              <label className="user-edit-label">{t('stations.stationName')}</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="user-edit-input"
                disabled={saving}
              />
              {errors.name && <p className="text-danger text-sm">{errors.name}</p>}
            </div>

            <div className="user-edit-form-group">
              <label className="user-edit-label">{t('stations.description')}</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="user-edit-input"
                disabled={saving}
                rows={3}
              />
            </div>

            {/* Dynamic Config Fields */}
            {formData.type === 'WAIT' && (
              <div className="user-edit-form-group">
                <label className="user-edit-label">Waiting Time (minutes)</label>
                <input
                  type="number"
                  value={formData.config.waiting_time_minutes || 0}
                  onChange={(e) => handleConfigChange('waiting_time_minutes', parseInt(e.target.value))}
                  className="user-edit-input"
                />
              </div>
            )}

            {formData.type === 'MATCH' && (
              <div className="user-edit-form-group">
                <label className="user-edit-label">Match Count</label>
                <input
                  type="number"
                  value={formData.config.match_count || 4}
                  onChange={(e) => handleConfigChange('match_count', parseInt(e.target.value))}
                  className="user-edit-input"
                />
              </div>
            )}
          </form>
        </div>

        <div className="user-edit-actions">
          <button type="button" onClick={handleBack} className="user-edit-button user-edit-button-cancel">
            <X size={18} /> {t('common.cancel')}
          </button>
          <button type="submit" onClick={handleSubmit} className="user-edit-button user-edit-button-save" disabled={saving}>
            <Save size={18} /> {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  )
}

export default StationEdit