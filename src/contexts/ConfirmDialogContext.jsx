import { createContext, useContext, useState, useCallback } from 'react'
import { AlertTriangle, X } from 'lucide-react'

const ConfirmDialogContext = createContext()

export const useConfirm = () => {
  const context = useContext(ConfirmDialogContext)
  if (!context) {
    throw new Error('useConfirm must be used within ConfirmDialogProvider')
  }
  return context
}

export const ConfirmDialogProvider = ({ children }) => {
  const [dialog, setDialog] = useState(null)

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      setDialog({
        ...options,
        onConfirm: () => {
          setDialog(null)
          resolve(true)
        },
        onCancel: () => {
          setDialog(null)
          resolve(false)
        }
      })
    })
  }, [])

  return (
    <ConfirmDialogContext.Provider value={{ confirm }}>
      {children}
      {dialog && <ConfirmDialog {...dialog} />}
    </ConfirmDialogContext.Provider>
  )
}

const ConfirmDialog = ({
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger',
  onConfirm,
  onCancel
}) => {
  return (
    <div className="confirm-dialog-overlay" onClick={onCancel}>
      <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-dialog-header">
          <div className={`confirm-dialog-icon confirm-dialog-icon-${type}`}>
            <AlertTriangle size={24} />
          </div>
          <button onClick={onCancel} className="confirm-dialog-close">
            <X size={20} />
          </button>
        </div>

        <div className="confirm-dialog-content">
          <h3 className="confirm-dialog-title">{title}</h3>
          <p className="confirm-dialog-message">{message}</p>
        </div>

        <div className="confirm-dialog-actions">
          <button onClick={onCancel} className="confirm-dialog-btn confirm-dialog-btn-cancel">
            {cancelText}
          </button>
          <button onClick={onConfirm} className={`confirm-dialog-btn confirm-dialog-btn-${type}`}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
