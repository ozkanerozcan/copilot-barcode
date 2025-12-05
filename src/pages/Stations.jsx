import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useNotification } from '../contexts/NotificationContext'
import { useConfirm } from '../contexts/ConfirmDialogContext'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../config/supabase'
import {
  Edit,
  Trash2,
  Search,
  MapPin,
  Users as UsersIcon,
  Plus,
  Building2,
  Calendar
} from 'lucide-react'

const Stations = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { showSuccess, showError } = useNotification()
  const { confirm } = useConfirm()
  const { profile } = useAuth()
  const [stations, setStations] = useState([])
  const [stationsWithUsers, setStationsWithUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedStationId, setExpandedStationId] = useState(null)

  useEffect(() => {
    fetchStations()
  }, [])

  const fetchStations = async () => {
    try {
      const { data: stationsData, error: stationsError } = await supabase
        .from('stations')
        .select('*')
        .order('name', { ascending: true })

      if (stationsError) throw stationsError

      // Get user counts for each station using the junction table
      const { data: userStationsData, error: userStationsError } = await supabase
        .from('user_stations')
        .select(`
          station_id,
          user_profiles!inner(
            id,
            username,
            full_name,
            role
          )
        `)

      if (userStationsError) throw userStationsError

      // Process stations with user counts
      const processedStations = (stationsData || []).map(station => {
        const stationUsers = userStationsData
          .filter(us => us.station_id === station.id)
          .map(us => us.user_profiles)
          .filter(Boolean)

        return {
          ...station,
          users: stationUsers,
          userCount: stationUsers.length
        }
      })

      setStations(processedStations)
      setStationsWithUsers(processedStations.filter(s => s.userCount > 0))
    } catch (error) {
      console.error('Error fetching stations:', error)
      showError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    navigate('/stations/create')
  }

  const handleEdit = (stationId) => {
    navigate(`/stations/${stationId}/edit`)
  }

  const handleDelete = async (station) => {
    const confirmed = await confirm({
      title: t('stations.deleteStation'),
      message: station.userCount > 0
        ? `${t('stations.deleteConfirm')} (${station.userCount} ${t('stations.usersCount')})`
        : t('stations.deleteConfirm'),
      confirmText: t('common.delete'),
      cancelText: t('common.cancel'),
      type: 'danger'
    })

    if (!confirmed) return

    try {
      // First delete user associations if any (if not handled by cascade)
      if (station.userCount > 0) {
        const { error: linkError } = await supabase
          .from('user_stations')
          .delete()
          .eq('station_id', station.id)

        if (linkError) throw linkError
      }

      const { error } = await supabase
        .from('stations')
        .delete()
        .eq('id', station.id)

      if (error) throw error

      fetchStations()
      showSuccess(t('stations.stationDeleted'))
    } catch (error) {
      console.error('Error deleting station:', error)
      showError(error.message)
    }
  }

  const filteredStations = stations.filter(station => {
    const searchLower = searchTerm.toLowerCase()
    const matchesName = station.name?.toLowerCase().includes(searchLower)
    const matchesDescription = station.description?.toLowerCase().includes(searchLower)
    const matchesUsers = station.users?.some(user =>
      user.username?.toLowerCase().includes(searchLower) ||
      user.full_name?.toLowerCase().includes(searchLower)
    )

    return matchesName || matchesDescription || matchesUsers
  })

  const stats = {
    total: stations.length,
    active: stations.length, // All stations are active by default
    withUsers: stationsWithUsers.length,
    empty: stations.filter(s => s.userCount === 0).length
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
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
      {/* Header Section */}
      <div className="users-header">
        <div className="users-header-content">
          <div className="users-title-section">
            <div className="users-title-icon">
              <Building2 size={32} />
            </div>
            <div>
              <h1 className="users-title">{t('stations.title')}</h1>
              <p className="users-subtitle">{t('stations.subtitle')}</p>
            </div>
          </div>
          {profile?.role === 'admin' && (
            <button
              onClick={handleCreate}
              className="users-add-btn"
            >
              <Plus size={20} />
              {t('stations.createStation')}
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="users-stats">
        <div className="users-stat-card users-stat-total">
          <div className="users-stat-icon">
            <Building2 size={24} />
          </div>
          <div className="users-stat-content">
            <p className="users-stat-label">{t('stations.totalStations')}</p>
            <p className="users-stat-value">{stats.total}</p>
          </div>
        </div>
        <div className="users-stat-card users-stat-admins">
          <div className="users-stat-icon">
            <MapPin size={24} />
          </div>
          <div className="users-stat-content">
            <p className="users-stat-label">{t('stations.activeStations')}</p>
            <p className="users-stat-value">{stats.active}</p>
          </div>
        </div>
        <div className="users-stat-card users-stat-supervisors">
          <div className="users-stat-icon">
            <UsersIcon size={24} />
          </div>
          <div className="users-stat-content">
            <p className="users-stat-label">{t('stations.stationsWithUsers')}</p>
            <p className="users-stat-value">{stats.withUsers}</p>
          </div>
        </div>
        <div className="users-stat-card users-stat-operators">
          <div className="users-stat-icon">
            <Building2 size={24} />
          </div>
          <div className="users-stat-content">
            <p className="users-stat-label">{t('stations.emptyStations')}</p>
            <p className="users-stat-value">{stats.empty}</p>
          </div>
        </div>
      </div>

      {/* Stations Table */}
      <div className="users-table-container">
        <div style={{ padding: '1.5rem', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{
            fontSize: '1.125rem',
            fontWeight: '700',
            color: 'var(--text-primary)',
            margin: 0
          }}>
            {t('stations.title')} ({stations.length})
          </h3>
          <div className="users-search-wrapper" style={{ maxWidth: '300px' }}>
            <Search className="users-search-icon" size={20} />
            <input
              type="text"
              placeholder={t('stations.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="users-search-input"
            />
          </div>
        </div>
        <table className="users-table">
          <thead>
            <tr>
              <th>{t('stations.stationName')}</th>
              <th>{t('stations.description')}</th>
              <th>Type</th>
              <th>{t('stations.usersCount')}</th>
              <th>{t('stations.lastUpdated')}</th>
              {profile?.role === 'admin' && (
                <th className="users-table-actions-header">{t('common.actions')}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {filteredStations.length === 0 ? (
              <tr>
                <td colSpan={profile?.role === 'admin' ? 6 : 5} className="users-table-empty">
                  <Building2 size={48} className="users-table-empty-icon" />
                  <p>{t('stations.noStations')}</p>
                </td>
              </tr>
            ) : (
              filteredStations.map((station) => (
                <>
                  <tr key={station.id} className="users-table-row">
                    <td>
                      <div className="users-table-user">
                        <div className="users-table-avatar">
                          <MapPin size={20} />
                        </div>
                        <Link to={`/station/${station.id}`} className="users-table-username hover:text-blue-600 hover:underline">
                          {station.name}
                        </Link>
                      </div>
                    </td>
                    <td className="users-table-fullname">
                      {station.description || '-'}
                    </td>
                    <td>
                      <span className="users-badge users-badge-operator">
                        {station.type || 'STANDARD'}
                      </span>
                    </td>
                    <td>
                      <div
                        className="flex items-center gap-2"
                        onClick={() => setExpandedStationId(expandedStationId === station.id ? null : station.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        {station.userCount > 0 ? (
                          <div className="flex -space-x-2">
                            {station.users.slice(0, 2).map((user, index) => (
                              <div
                                key={user.id}
                                className="users-table-avatar"
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  fontSize: '10px',
                                  zIndex: 3 - index
                                }}
                                title={user.full_name || user.username}
                              >
                                {(user.full_name || user.username).charAt(0).toUpperCase()}
                              </div>
                            ))}
                            {station.userCount > 2 && (
                              <div
                                className="users-table-avatar"
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  fontSize: '10px',
                                  backgroundColor: 'var(--color-warning)',
                                  zIndex: 0
                                }}
                                title={`+${station.userCount - 2} more`}
                              >
                                +{station.userCount - 2}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2 text-sm text-secondary">
                        <Calendar size={14} />
                        {formatDate(station.updated_at)}
                      </div>
                    </td>
                    {profile?.role === 'admin' && (
                      <td>
                        <div className="users-table-actions">
                          <button
                            onClick={() => handleEdit(station.id)}
                            className="users-action-btn users-action-edit"
                            title={t('common.edit')}
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(station)}
                            className="users-action-btn users-action-delete"
                            title={t('common.delete')}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                  {expandedStationId === station.id && (
                    <tr>
                      <td colSpan={profile?.role === 'admin' ? 6 : 5} style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem' }}>
                        <div style={{ padding: '0.5rem' }}>
                          <h4 style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                            {t('stations.assignedUsers')}
                          </h4>
                          {station.users && station.users.length > 0 ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                              {station.users.map(user => (
                                <div
                                  key={user.id}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.25rem 0.75rem',
                                    backgroundColor: 'var(--bg-primary)',
                                    borderRadius: '9999px',
                                    border: '1px solid var(--border-color)',
                                    fontSize: '0.875rem'
                                  }}
                                >
                                  <div
                                    className="users-table-avatar"
                                    style={{
                                      width: '20px',
                                      height: '20px',
                                      fontSize: '10px'
                                    }}
                                  >
                                    {(user.full_name || user.username).charAt(0).toUpperCase()}
                                  </div>
                                  <span>{user.full_name || user.username}</span>
                                  <span className="text-xs text-gray-500">({user.role})</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">{t('stations.noUsersAssigned')}</p>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Stations