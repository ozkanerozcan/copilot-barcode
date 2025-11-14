import { useTranslation } from 'react-i18next'

const Settings = () => {
  const { t } = useTranslation()

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>
        {t('navigation.settings')}
      </h1>
      <div className="card">
        <p style={{ color: 'var(--text-secondary)' }}>
          Settings page - Coming soon
        </p>
      </div>
    </div>
  )
}

export default Settings
