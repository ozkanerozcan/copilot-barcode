import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useNotification } from '../contexts/NotificationContext'
import { useConfirm } from '../contexts/ConfirmDialogContext'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../config/supabase'
import { Edit, Trash2, Search, UserCircle, Shield, Users as UsersIcon, CheckCircle, XCircle, UserPlus } from 'lucide-react'

const Users = () => {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { showSuccess, showError } = useNotification()
  const { confirm } = useConfirm()
  const { profile } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select(`
          *,
          user_stations(
            station:stations(id, name)
          )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error

      // Flatten the stations array
      const processedUsers = (data || []).map(user => ({
        ...user,
        stations: user.user_stations?.map(us => us.station) || []
      }))

      setUsers(processedUsers)
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (userId) => {
    navigate(`/users/${userId}/edit`)
  }

  const handleDelete = async (userId) => {
    // Check if user is protected
    const userToDelete = users.find(u => u.id === userId)
    if (userToDelete?.is_protected) {
      showError(t('users.cannotDeleteProtected'))
      return
    }

    const confirmed = await confirm({
      title: t('users.deleteUser'),
      message: t('users.deleteConfirm'),
      confirmText: t('common.delete'),
      cancelText: t('common.cancel'),
      type: 'danger'
    })

    if (!confirmed) return

    try {
      const { error: profileError } = await supabase
        .from('user_profiles')
        .delete()
        .eq('id', userId)

      if (profileError) {
        if (profileError.message.includes('protected')) {
          showError(t('users.cannotDeleteProtected'))
        } else {
          throw profileError
        }
        return
      }

      fetchUsers()
      showSuccess(t('users.userDeleted'))
    } catch (error) {
      console.error('Error deleting user:', error)
      showError(error.message)
    }
  }

  const handleCreateUser = () => {
    navigate('/users/create')
  }

  const filteredUsers = users.filter(user => {
    const searchLower = searchTerm.toLowerCase()
    const matchesUsername = user.username?.toLowerCase().includes(searchLower)
    const matchesFullName = user.full_name?.toLowerCase().includes(searchLower)
    const matchesStation = user.stations?.some(s =>
      s?.name?.toLowerCase().includes(searchLower)
    )

    return matchesUsername || matchesFullName || matchesStation
  })

  const stats = {
    admins: users.filter(u => u.role === 'admin').length,
    supervisors: users.filter(u => u.role === 'supervisor').length,
    operators: users.filter(u => u.role === 'operator').length,
    active: users.filter(u => u.is_active).length,
    inactive: users.filter(u => !u.is_active).length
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
              <UsersIcon size={32} />
            </div>
            <div>
              <h1 className="users-title">{t('users.title')}</h1>
              <p className="users-subtitle">{t('users.manageAllUsers')}</p>
            </div>
          </div>
          <button
            onClick={handleCreateUser}
            className="users-add-btn"
          >
            <UserPlus size={20} />
            {t('users.createUser')}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="users-stats">
        <div className="users-stat-card users-stat-admins">
          <div className="users-stat-icon">
            <Shield size={24} />
          </div>
          <div className="users-stat-content">
            <p className="users-stat-label">{t('common.admin')}</p>
            <p className="users-stat-value">{stats.admins}</p>
          </div>
        </div>
        <div className="users-stat-card users-stat-supervisors">
          <div className="users-stat-icon">
            <Shield size={24} />
          </div>
          <div className="users-stat-content">
            <p className="users-stat-label">{t('common.supervisor')}</p>
            <p className="users-stat-value">{stats.supervisors}</p>
          </div>
        </div>
        <div className="users-stat-card users-stat-operators">
          <div className="users-stat-icon">
            <UserCircle size={24} />
          </div>
          <div className="users-stat-content">
            <p className="users-stat-label">{t('common.operator')}</p>
            <p className="users-stat-value">{stats.operators}</p>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="users-table-container">
        <div style={{ padding: '1.5rem', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{
            fontSize: '1.125rem',
            fontWeight: '700',
            color: 'var(--text-primary)',
            margin: 0
          }}>
            {t('users.title')} ({users.length})
          </h3>
          <div className="users-search-wrapper" style={{ maxWidth: '300px' }}>
            <Search className="users-search-icon" size={20} />
            <input
              type="text"
              placeholder={t('users.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="users-search-input"
            />
          </div>
        </div>
        <table className="users-table">
          <thead>
            <tr>
              <th>{t('common.username')}</th>
              <th>{t('common.fullName')}</th>
              <th>{t('common.station')}</th>
              <th>{t('common.role')}</th>
              <th>{t('users.status')}</th>
              <th className="users-table-actions-header">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="6" className="users-table-empty">
                  <UsersIcon size={48} className="users-table-empty-icon" />
                  <p>{t('users.noUsers')}</p>
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id} className="users-table-row">
                  <td>
                    <div className="users-table-user">
                      <div className="users-table-avatar">
                        <UserCircle size={20} />
                      </div>
                      <span className="users-table-username">{user.username}</span>
                    </div>
                  </td>
                  <td className="users-table-fullname">{user.full_name}</td>
                  <td>
                    <span className="users-table-station">
                      {(user.role === 'admin' || user.role === 'supervisor')
                        ? (i18n.language === 'tr' ? 'Hepsi' : 'All Stations')
                        : user.stations && user.stations.length > 0
                          ? user.stations.map(s => s.name).join(', ')
                          : '-'}
                    </span>
                  </td>
                  <td>
                    <span className={`users-badge ${user.role === 'admin' ? 'users-badge-admin' :
                      user.role === 'supervisor' ? 'users-badge-supervisor' :
                        'users-badge-operator'
                      }`}>
                      <Shield size={14} />
                      <span>
                        {user.role === 'admin'
                          ? t('common.admin')
                          : user.role === 'supervisor'
                            ? t('common.supervisor')
                            : t('common.operator')}
                      </span>
                    </span>
                  </td>
                  <td>
                    <span className={`users-badge ${user.is_active ? 'users-badge-active' : 'users-badge-inactive'}`}>
                      {user.is_active ? (
                        <>
                          <CheckCircle size={14} />
                          <span>{t('users.active')}</span>
                        </>
                      ) : (
                        <>
                          <XCircle size={14} />
                          <span>{t('users.inactive')}</span>
                        </>
                      )}
                    </span>
                  </td>
                  <td>
                    <div className="users-table-actions">
                      <button
                        onClick={() => handleEdit(user.id)}
                        className="users-action-btn users-action-edit"
                        title={t('common.edit')}
                      >
                        <Edit size={18} />
                      </button>
                      {profile?.role === 'admin' && (
                        <button
                          onClick={() => handleDelete(user.id)}
                          className={`users-action-btn users-action-delete ${user.is_protected ? 'disabled' : ''}`}
                          title={user.is_protected ? t('users.protectedUser') : t('common.delete')}
                          disabled={user.is_protected}
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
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

export default Users
