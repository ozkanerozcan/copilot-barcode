import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { MapPin, Search, X, Check } from 'lucide-react'
import './StationSelector.css'

const StationSelector = ({ stations, selectedStations, onChange, disabled }) => {
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const filteredStations = useMemo(() => {
    if (!searchTerm) return stations
    const lower = searchTerm.toLowerCase()
    return stations.filter(s => 
      s.name?.toLowerCase().includes(lower) ||
      s.description?.toLowerCase().includes(lower)
    )
  }, [stations, searchTerm])

  const handleToggle = (stationId) => {
    if (disabled) return
    
    const newSelection = selectedStations.includes(stationId)
      ? selectedStations.filter(id => id !== stationId)
      : [...selectedStations, stationId]
    
    onChange(newSelection)
  }

  const handleSelectAll = () => {
    if (disabled) return
    onChange(filteredStations.map(s => s.id))
  }

  const handleClearAll = () => {
    if (disabled) return
    onChange([])
  }

  const selectedStationNames = useMemo(() => {
    return selectedStations
      .map(id => stations.find(s => s.id === id)?.name)
      .filter(Boolean)
  }, [selectedStations, stations])

  return (
    <div className="station-selector-wrapper">
      <div
        className={`station-selector-input ${disabled ? 'disabled' : ''}`}
        onClick={() => !disabled && setIsOpen(true)}
      >
        {selectedStations.length > 0 ? (
          <div className="station-selector-selected">
            <MapPin size={20} />
            <span className="station-count">
              {selectedStations.length} {t('users.selected')}
            </span>
            {selectedStations.length <= 2 && (
              <span className="station-names">
                {selectedStationNames.join(', ')}
              </span>
            )}
          </div>
        ) : (
          <span className="station-selector-placeholder">
            {t('users.selectStations')}
          </span>
        )}
        <div className={`station-selector-arrow ${isOpen ? 'open' : ''}`}>▼</div>
      </div>

      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="station-modal" onClick={(e) => e.stopPropagation()}>
            <div className="station-modal-header">
              <h3>{t('users.selectStations')}</h3>
              <button
                className="station-modal-close"
                onClick={() => setIsOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            {/* Search Bar */}
            <div className="station-modal-search">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder={t('users.searchStations')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
                autoFocus
              />
              {searchTerm && (
                <button
                  className="search-clear"
                  onClick={() => setSearchTerm('')}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Action Buttons */}
            <div className="station-modal-actions">
              <button
                className="station-action-btn select-all"
                onClick={handleSelectAll}
                disabled={filteredStations.length === 0}
              >
                <Check size={16} />
                {t('users.selectAll')}
              </button>
              <button
                className="station-action-btn clear-all"
                onClick={handleClearAll}
                disabled={selectedStations.length === 0}
              >
                <X size={16} />
                {t('users.clearAll')}
              </button>
              <div className="selection-count">
                {selectedStations.length} / {stations.length}
              </div>
            </div>

            {/* Stations List */}
            <div className="station-modal-content">
              {filteredStations.length === 0 ? (
                <div className="station-empty-state">
                  <MapPin size={48} />
                  <p>{searchTerm ? t('users.noStationsFound') : t('users.noStationsAvailable')}</p>
                </div>
              ) : (
                <div className="station-list">
                  {filteredStations.map(station => {
                    const isSelected = selectedStations.includes(station.id)
                    
                    return (
                      <div
                        key={station.id}
                        className={`station-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleToggle(station.id)}
                      >
                        <div className="station-checkbox">
                          {isSelected ? (
                            <div className="checkbox-checked">
                              <Check size={16} />
                            </div>
                          ) : (
                            <div className="checkbox-unchecked"></div>
                          )}
                        </div>
                        <div className="station-content">
                          <h4 className="station-name">{station.name}</h4>
                          {station.description && (
                            <p className="station-description">{station.description}</p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="station-modal-footer">
              <button
                className="station-modal-done"
                onClick={() => setIsOpen(false)}
              >
                {t('common.done')} ({selectedStations.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default StationSelector
