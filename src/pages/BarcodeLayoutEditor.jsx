import React, { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import Barcode from 'react-barcode'
import { useReactToPrint } from 'react-to-print'
import { Save, Printer, ArrowLeft, Layout, Type, Settings, X } from 'lucide-react'
import { useNotification } from '../contexts/NotificationContext'
import { supabase } from '../config/supabase'
import './BarcodeLayoutEditor.css'

const PAPER_SIZES = {
    custom: { name: 'Custom', width: 100, height: 50 },
    a4: { name: 'A4', width: 210, height: 297 },
    letter: { name: 'Letter', width: 216, height: 279 },
    label_small: { name: 'Small Label (50x30)', width: 50, height: 30 },
    label_medium: { name: 'Medium Label (80x50)', width: 80, height: 50 },
    label_large: { name: 'Large Label (100x150)', width: 100, height: 150 }
}

const BarcodeLayoutEditor = () => {
    const { id } = useParams()
    const [searchParams] = useSearchParams()
    const recordId = searchParams.get('recordId')
    const serialParam = searchParams.get('serial')

    const navigate = useNavigate()
    const { showSuccess, showError } = useNotification()

    const [layout, setLayout] = useState({
        paperSize: 'label_medium',
        width: 80,
        height: 50,
        text: 'COMPANY NAME',
        fontSize: 14,
        fontWeight: 'bold',
        barcodeWidth: 2,
        barcodeHeight: 40,
        showText: true,
        marginTop: 5
    })

    const [record, setRecord] = useState(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const containerRef = useRef(null)

    // Convert mm to pixels (approx 3.78 px per mm)
    const mmToPx = (mm) => mm * 3.78

    useEffect(() => {
        fetchLayout()
        if (recordId) {
            fetchRecord()
        } else {
            setLoading(false)
        }
    }, [id, recordId])

    const fetchLayout = () => {
        const saved = localStorage.getItem(`station_layout_${id}`)
        if (saved) {
            setLayout(JSON.parse(saved))
        }
    }

    const fetchRecord = async () => {
        try {
            const { data, error } = await supabase
                .from('records')
                .select('*')
                .eq('id', recordId)
                .single()

            if (error) throw error
            setRecord(data)
        } catch (error) {
            console.error('Error fetching record:', error)
            if (serialParam) {
                setRecord({ serial_number: serialParam, data: { sub_barcodes: [] } })
            }
        } finally {
            setLoading(false)
        }
    }

    const handlePrintClick = useReactToPrint({
        contentRef: containerRef,
        documentTitle: `Barcode-${record?.serial_number || 'Layout'}`,
        pageStyle: `
      @page {
        size: ${layout.width}mm ${layout.height}mm;
        margin: 0;
      }
      body {
        margin: 0;
      }
    `
    })

    const handlePrint = () => {
        if (containerRef.current) {
            handlePrintClick()
        } else {
            showError('Unable to print: content not ready')
        }
    }

    const saveLayout = async () => {
        setSaving(true)
        try {
            localStorage.setItem(`station_layout_${id}`, JSON.stringify(layout))
            showSuccess('Layout saved successfully')
            // Navigate back to Station Create page
            setTimeout(() => navigate(-1), 500)
        } catch (error) {
            console.error('Error saving layout:', error)
            showError('Failed to save layout')
        } finally {
            setSaving(false)
        }
    }

    const handlePaperSizeChange = (sizeKey) => {
        const size = PAPER_SIZES[sizeKey]
        setLayout(prev => ({
            ...prev,
            paperSize: sizeKey,
            width: size.width,
            height: size.height
        }))
    }

    const getPreviewData = () => {
        if (record) return record
        return {
            serial_number: 'SAMPLE-12345',
            data: { sub_barcodes: ['SUB-001', 'SUB-002'] }
        }
    }

    const previewData = getPreviewData()
    const barcodesToPrint = recordId
        ? [previewData.serial_number, ...(previewData.data?.sub_barcodes || [])]
        : [previewData.serial_number]

    return (
        <div className="layout-editor-container">
            {/* Header */}
            <div className="users-header layout-editor-header no-print">
                <div className="users-header-content">
                    <div className="users-title-section">
                        <div className="users-title-icon">
                            <Layout size={32} />
                        </div>
                        <div>
                            <h1 className="users-title">
                                {record ? `Print Label: ${record.serial_number}` : 'Layout Configuration'}
                            </h1>
                            <p className="users-subtitle">
                                {record ? 'Preview and print barcodes' : 'Configure default barcode layout'}
                            </p>
                        </div>
                    </div>
                    {recordId && (
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button
                                onClick={() => navigate(-1)}
                                className="layout-cancel-btn"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.75rem 1.5rem',
                                    borderRadius: '0.5rem',
                                    fontWeight: '600',
                                    fontSize: '0.875rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    backgroundColor: 'var(--bg-primary)',
                                    color: 'var(--text-primary)',
                                    border: '1px solid var(--border-color)'
                                }}
                            >
                                <X size={20} />
                                Close
                            </button>
                            <button
                                onClick={handlePrint}
                                className="users-add-btn"
                            >
                                <Printer size={20} />
                                Print Labels
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="layout-editor-content">
                {/* Sidebar Configuration */}
                <div className="layout-sidebar no-print">


                    {/* Paper Settings */}
                    <div className="settings-section">
                        <div className="settings-header">
                            <Layout size={20} />
                            <h3>Paper Settings</h3>
                        </div>

                        <div className="grid grid-cols-md-2 gap-2">
                            <div className="form-field">
                                <label className="form-label">Width (mm)</label>
                                <input
                                    type="number"
                                    value={layout.width}
                                    onChange={(e) => setLayout({ ...layout, width: Number(e.target.value) })}
                                    className="form-input"
                                />
                            </div>
                            <div className="form-field">
                                <label className="form-label">Height (mm)</label>
                                <input
                                    type="number"
                                    value={layout.height}
                                    onChange={(e) => setLayout({ ...layout, height: Number(e.target.value) })}
                                    className="form-input"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Text Settings */}
                    <div className="settings-section">
                        <div className="settings-header">
                            <Type size={20} />
                            <h3>Text Settings</h3>
                        </div>

                        <div className="form-checkbox-group">
                            <input
                                type="checkbox"
                                id="showText"
                                checked={layout.showText}
                                onChange={(e) => setLayout({ ...layout, showText: e.target.checked })}
                                className="form-checkbox"
                            />
                            <label htmlFor="showText" className="form-label" style={{ marginBottom: 0 }}>Show Header Text</label>
                        </div>

                        {layout.showText && (
                            <>
                                <div className="form-field">
                                    <label className="form-label">Header Text</label>
                                    <input
                                        type="text"
                                        value={layout.text}
                                        onChange={(e) => setLayout({ ...layout, text: e.target.value })}
                                        className="form-input"
                                        placeholder="Enter header text"
                                    />
                                </div>

                                <div className="grid grid-cols-md-2 gap-2">
                                    <div className="form-field">
                                        <label className="form-label">Font Size</label>
                                        <input
                                            type="number"
                                            value={layout.fontSize}
                                            onChange={(e) => setLayout({ ...layout, fontSize: Number(e.target.value) })}
                                            className="form-input"
                                        />
                                    </div>
                                    <div className="form-field">
                                        <label className="form-label">Weight</label>
                                        <select
                                            value={layout.fontWeight}
                                            onChange={(e) => setLayout({ ...layout, fontWeight: e.target.value })}
                                            className="form-select"
                                        >
                                            <option value="normal">Normal</option>
                                            <option value="bold">Bold</option>
                                        </select>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Barcode Settings */}
                    <div className="settings-section">
                        <div className="settings-header">
                            <Settings size={20} />
                            <h3>Barcode Settings</h3>
                        </div>

                        <div className="grid grid-cols-md-2 gap-2">
                            <div className="form-field">
                                <label className="form-label">Bar Width</label>
                                <input
                                    type="number"
                                    value={layout.barcodeWidth}
                                    onChange={(e) => setLayout({ ...layout, barcodeWidth: Number(e.target.value) })}
                                    className="form-input"
                                />
                            </div>
                            <div className="form-field">
                                <label className="form-label">Height</label>
                                <input
                                    type="number"
                                    value={layout.barcodeHeight}
                                    onChange={(e) => setLayout({ ...layout, barcodeHeight: Number(e.target.value) })}
                                    className="form-input"
                                />
                            </div>
                        </div>

                        <div className="form-field">
                            <label className="form-label">Top Margin (px)</label>
                            <input
                                type="number"
                                value={layout.marginTop}
                                onChange={(e) => setLayout({ ...layout, marginTop: Number(e.target.value) })}
                                className="form-input"
                            />
                        </div>
                    </div>
                </div>

                {/* Preview Area */}
                <div className="layout-preview-area">
                    <div className="preview-content-wrapper">
                        <div ref={containerRef}>
                            {barcodesToPrint.map((code, index) => (
                                <div
                                    key={index}
                                    className="preview-page"
                                    style={{
                                        width: `${mmToPx(layout.width)}px`,
                                        height: `${mmToPx(layout.height)}px`,
                                    }}
                                >
                                    <div className="preview-content">
                                        {layout.showText && (
                                            <div
                                                style={{
                                                    fontSize: `${layout.fontSize}px`,
                                                    fontWeight: layout.fontWeight,
                                                    marginBottom: `${layout.marginTop}px`,
                                                    width: '100%',
                                                    wordBreak: 'break-word'
                                                }}
                                            >
                                                {layout.text}
                                            </div>
                                        )}

                                        <Barcode
                                            value={code}
                                            width={layout.barcodeWidth}
                                            height={layout.barcodeHeight}
                                            fontSize={12}
                                            margin={0}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Fixed Action Buttons */}
                        {!recordId && (
                            <div className="layout-actions no-print">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="layout-cancel-btn"
                                    style={{
                                        padding: '0.75rem 1.5rem',
                                        borderRadius: '0.5rem',
                                        fontWeight: '600',
                                        fontSize: '0.875rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        backgroundColor: 'var(--bg-primary)',
                                        color: 'var(--text-primary)',
                                        border: '1px solid var(--border-color)'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={saveLayout}
                                    disabled={saving}
                                    className="users-add-btn"
                                >
                                    <Save size={20} />
                                    {saving ? 'Saving...' : 'Save Configuration'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BarcodeLayoutEditor
