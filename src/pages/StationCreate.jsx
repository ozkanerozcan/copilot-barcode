import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useNotification } from '../contexts/NotificationContext'
import { useConfirm } from '../contexts/ConfirmDialogContext'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../config/supabase'
import { Plus, Search, Trash2, Barcode, Calendar, Package, Printer } from 'lucide-react'

const StationCreate = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { showSuccess, showError } = useNotification()
  const { confirm } = useConfirm()
  const { profile } = useAuth()

  const [station, setStation] = useState(null)
  const [serial, setSerial] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [records, setRecords] = useState([])
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchStation()
    fetchRecords()
  }, [id])

  const fetchStation = async () => {
    try {
      const { data, error } = await supabase
        .from('stations')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      setStation(data)
    } catch (error) {
      console.error('Error fetching station:', error)
      showError(error.message)
    }
  }

  const fetchRecords = async () => {
    try {
      const { data, error } = await supabase
        .from('records')
        .select('*')
        .eq('station_id', id)
        .eq('status', 'CREATED')
        .order('created_at', { ascending: false })

      if (error) throw error
      setRecords(data || [])
    } catch (error) {
      console.error('Error fetching records:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateBarcodes = async () => {
    if (!serial.trim()) {
      showError('Please enter a serial number')
      return
    }

    // Check if serial already exists
    const exists = records.some(r => r.serial_number === serial.trim())
    if (exists) {
      showError('This serial number already exists')
      return
    }

    setSaving(true)
    try {
      const subBarcodes = [
        `${serial}-1`,
        `${serial}-2`,
        `${serial}-3`,
        `${serial}-4`
      ]

      const { error } = await supabase
        .from('records')
        .insert({
          serial_number: serial.trim(),
          station_id: id,
          status: 'CREATED',
          data: { sub_barcodes: subBarcodes },
          created_by: profile?.id
        })

      if (error) throw error

      showSuccess('Barcode generated successfully')
      setSerial('')
      fetchRecords()
    } catch (error) {
      console.error('Error generating barcode:', error)
      showError(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (record) => {
    const confirmed = await confirm({
      title: 'Delete Barcode',
      message: `Delete barcode ${record.serial_number}?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      type: 'danger'
    })

    if (!confirmed) return

    try {
      const { error } = await supabase
        .from('records')
        .delete()
        .eq('id', record.id)

      if (error) throw error

      showSuccess('Barcode deleted')
      fetchRecords()
    } catch (error) {
      console.error('Error deleting barcode:', error)
      showError(error.message)
    }
  }

  const handlePrint = (record) => {
    navigate(`/station/${id}/layout?recordId=${record.id}&serial=${record.serial_number}`)
  }

  const filteredRecords = records.filter(record =>
    record.serial_number?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: records.length,
    today: records.filter(r => {
      const today = new Date().toDateString()
      return new Date(r.created_at).toDateString() === today
    }).length
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString() + ' ' + new Date(dateString).toLocaleTimeString()
  }

  if (loading) {
    return (
      <div className="users-loading">
        <div className="spinner"></div>
        <p>{t('common.loading')}</p>
      </div>
    )
  }

  return (
    <div className="users-container">
      {/* Header */}
      <div className="users-header">
        <div className="users-header-content">
          <div className="users-title-section">
            <div className="users-title-icon">
              <Barcode size={32} />
            </div>
            <div>
              <h1 className="users-title">{station?.name || 'Barcode Generation'}</h1>
              <p className="users-subtitle">Generate and manage product barcodes</p>
            </div>
          </div>
          <button
            onClick={() => navigate(`/station/${id}/layout`)}
            className="users-add-btn"
          >
            <Printer size={20} />
            Layout Settings
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="users-stats">
        <div className="users-stat-card users-stat-total">
          <div className="users-stat-icon">
            <Package size={24} />
          </div>
          <div className="users-stat-content">
            <p className="users-stat-label">Total Generated</p>
            <p className="users-stat-value">{stats.total}</p>
          </div>
        </div>
        <div className="users-stat-card users-stat-admins">
          <div className="users-stat-icon">
            <Calendar size={24} />
          </div>
          <div className="users-stat-content">
            <p className="users-stat-label">Generated Today</p>
            <p className="users-stat-value">{stats.today}</p>
          </div>
        </div>
      </div>

      {/* Generate Form */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h2 className="text-lg font-semibold mb-4">Generate New Barcode</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={serial}
            onChange={(e) => setSerial(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && generateBarcodes()}
            placeholder="Enter Serial Number (e.g., PROD-001)"
            className="flex-1 border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={saving}
          />
          <button
            onClick={generateBarcodes}
            disabled={saving}
            className="users-add-btn"
          >
            <Plus size={20} />
            {saving ? 'Generating...' : 'Generate'}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="users-table-container">
        <div style={{ padding: '1.5rem', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{
            fontSize: '1.125rem',
            fontWeight: '700',
            color: 'var(--text-primary)',
            margin: 0
          }}>
            Generated Barcodes ({records.length})
          </h3>
          <div className="users-search-wrapper" style={{ maxWidth: '300px' }}>
            <Search className="users-search-icon" size={20} />
            <input
              type="text"
              placeholder="Search barcodes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="users-search-input"
            />
          </div>
        </div>
        <table className="users-table">
          <thead>
            <tr>
              <th>Serial Number</th>
              <th>Sub-Barcodes</th>
              <th>Created</th>
              <th className="users-table-actions-header">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan="4" className="users-table-empty">
                  <Barcode size={48} className="users-table-empty-icon" />
                  <p>{searchTerm ? 'No barcodes found' : 'No barcodes generated yet'}</p>
                </td>
              </tr>
            ) : (
              filteredRecords.map((record) => (
                <tr key={record.id} className="users-table-row">
                  <td>
                    <div className="users-table-user">
                      <div className="users-table-avatar">
                        <Barcode size={20} />
                      </div>
                      <span className="users-table-username font-mono">{record.serial_number}</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {(record.data?.sub_barcodes || []).map((sub, idx) => (
                        <span key={idx} className="px-2 py-1 bg-gray-100 rounded text-xs font-mono">
                          {sub}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2 text-sm text-secondary">
                      <Calendar size={14} />
                      {formatDate(record.created_at)}
                    </div>
                  </td>
                  <td>
                    <div className="users-table-actions">
                      <button
                        onClick={() => handlePrint(record)}
                        className="users-action-btn users-action-edit"
                        title="Print Labels"
                      >
                        <Package size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(record)}
                        className="users-action-btn users-action-delete"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default StationCreate
