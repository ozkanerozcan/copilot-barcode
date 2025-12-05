import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Barcode, CheckCircle, Share2, Clock, GitMerge, X } from 'lucide-react'
import './StationTypeSelector.css'

const StationTypeSelector = ({ value, onChange, disabled }) => {
    const { t } = useTranslation()
    const [isOpen, setIsOpen] = useState(false)

    const stationTypes = [
        {
            value: 'CREATE',
            label: 'Create',
            icon: Barcode,
            description: 'Barcode Generation Station',
            color: 'create'
        },
        {
            value: 'STANDARD',
            label: 'Standard',
            icon: CheckCircle,
            description: 'Good/Reject Station',
            color: 'standard'
        },
        {
            value: 'PASS',
            label: 'Pass-through',
            icon: Share2,
            description: 'Pass-through Station',
            color: 'pass'
        },
        {
            value: 'WAIT',
            label: 'Waiting Time',
            icon: Clock,
            description: 'Waiting Time Station',
            color: 'wait'
        },
        {
            value: 'MATCH',
            label: 'Matching',
            icon: GitMerge,
            description: 'Matching Station',
            color: 'match'
        }
    ]

    const selectedType = stationTypes.find(t => t.value === value)

    const handleSelect = (typeValue) => {
        if (!disabled) {
            onChange(typeValue)
            setIsOpen(false)
        }
    }

    return (
        <div className="role-selector-wrapper">
            <div
                className={`role-selector-input ${disabled ? 'disabled' : ''}`}
                onClick={() => !disabled && setIsOpen(true)}
            >
                {selectedType ? (
                    <div className="role-selector-selected">
                        <selectedType.icon size={20} />
                        <span>{selectedType.label}</span>
                    </div>
                ) : (
                    <span className="role-selector-placeholder">Select Station Type</span>
                )}
                <div className={`role-selector-arrow ${isOpen ? 'open' : ''}`}>▼</div>
            </div>

            {isOpen && (
                <div className="modal-overlay" onClick={() => setIsOpen(false)}>
                    <div className="role-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="role-modal-header">
                            <h3>Select Station Type</h3>
                            <button
                                className="role-modal-close"
                                onClick={() => setIsOpen(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="role-modal-content">
                            {stationTypes.map(type => {
                                const Icon = type.icon
                                const isSelected = type.value === value

                                return (
                                    <div
                                        key={type.value}
                                        className={`role-option ${isSelected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
                                        onClick={() => !disabled && handleSelect(type.value)}
                                    >
                                        <div className={`role-option-icon station-type-icon-${type.color}`}>
                                            <Icon size={24} />
                                        </div>
                                        <div className="role-option-content">
                                            <h4 className="role-option-title">{type.label}</h4>
                                            <p className="role-option-description">{type.description}</p>
                                        </div>
                                        {isSelected && (
                                            <div className="role-option-check">✓</div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default StationTypeSelector
