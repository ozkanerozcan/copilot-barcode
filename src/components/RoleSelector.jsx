import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Shield, UserCircle, Users as UsersIcon, X } from 'lucide-react'
import './RoleSelector.css'

const RoleSelector = ({ value, onChange, disabled, isAdmin }) => {
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)

  const roles = [
    {
      value: 'operator',
      label: t('common.operator'),
      icon: UserCircle,
      description: t('users.operatorDescription'),
      color: 'operator'
    },
    {
      value: 'supervisor',
      label: t('common.supervisor'),
      icon: UsersIcon,
      description: t('users.supervisorDescription'),
      color: 'supervisor'
    }
  ]

  // Add admin if current user is admin (read-only)
  if (isAdmin) {
    roles.push({
      value: 'admin',
      label: t('common.admin'),
      icon: Shield,
      description: t('users.adminDescription'),
      color: 'admin'
    })
  }

  const selectedRole = roles.find(r => r.value === value)

  const handleSelect = (roleValue) => {
    if (!disabled) {
      onChange(roleValue)
      setIsOpen(false)
    }
  }

  return (
    <div className="role-selector-wrapper">
      <div
        className={`role-selector-input ${disabled ? 'disabled' : ''}`}
        onClick={() => !disabled && setIsOpen(true)}
      >
        {selectedRole ? (
          <div className="role-selector-selected">
            <selectedRole.icon size={20} />
            <span>{selectedRole.label}</span>
          </div>
        ) : (
          <span className="role-selector-placeholder">{t('users.selectRole')}</span>
        )}
        <div className={`role-selector-arrow ${isOpen ? 'open' : ''}`}>▼</div>
      </div>

      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="role-modal" onClick={(e) => e.stopPropagation()}>
            <div className="role-modal-header">
              <h3>{t('users.selectRole')}</h3>
              <button
                className="role-modal-close"
                onClick={() => setIsOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="role-modal-content">
              {roles.map(role => {
                const Icon = role.icon
                const isSelected = role.value === value
                const isDisabled = disabled || (role.value === 'admin' && isAdmin)

                return (
                  <div
                    key={role.value}
                    className={`role-option ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
                    onClick={() => !isDisabled && handleSelect(role.value)}
                  >
                    <div className={`role-option-icon role-option-icon-${role.color}`}>
                      <Icon size={24} />
                    </div>
                    <div className="role-option-content">
                      <h4 className="role-option-title">{role.label}</h4>
                      <p className="role-option-description">{role.description}</p>
                    </div>
                    {isSelected && (
                      <div className="role-option-check">✓</div>
                    )}
                    {isDisabled && role.value === 'admin' && (
                      <div className="role-option-badge">
                        {t('users.dashboardOnly')}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {isAdmin && (
              <div className="role-modal-footer">
                <span className="role-modal-info">
                  ℹ️ {t('users.adminRoleInfo')}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default RoleSelector
