import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import { BarChart3, Users, Package } from 'lucide-react'

const Dashboard = () => {
  const { t } = useTranslation()
  const { profile } = useAuth()

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          {t('dashboard.title')}
        </h1>
        <p className="mt-2" style={{ color: 'var(--text-secondary)' }}>
          {t('dashboard.welcome')}, {profile?.full_name || profile?.username}
        </p>
      </div>

      <div className="grid grid-cols-1 grid-cols-md-3">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="stat-icon stat-icon-blue">
              <BarChart3 size={24} color="var(--color-primary)" />
            </div>
            <div className="ml-4">
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total Scans</p>
              <p className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>0</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="stat-icon stat-icon-green">
              <Package size={24} color="var(--color-success)" />
            </div>
            <div className="ml-4">
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Active Items</p>
              <p className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>0</p>
            </div>
          </div>
        </div>

        {profile?.is_admin && (
          <div className="stat-card">
            <div className="flex items-center">
              <div className="stat-icon stat-icon-purple">
                <Users size={24} color="#7c3aed" />
              </div>
              <div className="ml-4">
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total Users</p>
                <p className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>0</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
