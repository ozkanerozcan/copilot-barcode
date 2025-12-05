import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNotification } from '../contexts/NotificationContext';
import { useConfirm } from '../contexts/ConfirmDialogContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { Scan, Search, Trash2, Barcode, Calendar, CheckCircle, XCircle, Save, Edit2 } from 'lucide-react';
import { validateScanSequence } from '../services/routeService';

export default function StationStandard() {
    const { id } = useParams();
    const { t } = useTranslation();
    const { showSuccess, showError } = useNotification();
    const { confirm } = useConfirm();
    const { profile } = useAuth();
    const inputRef = useRef(null);

    const [station, setStation] = useState(null);
    const [serial, setSerial] = useState('');
    const [status, setStatus] = useState('GOOD');
    const [explanation, setExplanation] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [records, setRecords] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchStation();
        fetchRecords();
    }, [id]);

    useEffect(() => {
        if (!loading && !saving && !editingId) {
            inputRef.current?.focus();
        }
    }, [loading, saving, editingId]);

    const fetchStation = async () => {
        try {
            const { data, error } = await supabase
                .from('stations')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            setStation(data);
        } catch (error) {
            console.error('Error fetching station:', error);
            showError(error.message);
        }
    };

    const fetchRecords = async () => {
        try {
            const { data, error } = await supabase
                .from('records')
                .select('*')
                .eq('station_id', id)
                .in('status', ['GOOD', 'REJECT'])
                .order('created_at', { ascending: false });

            if (error) throw error;
            setRecords(data || []);
        } catch (error) {
            console.error('Error fetching records:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleScan = async (e) => {
        if (e.key === 'Enter' || e.type === 'click') {
            if (!serial.trim()) return;

            const existing = records.find(r => r.serial_number === serial.trim());
            if (existing) {
                loadForEdit(existing);
            } else {
                setEditingId(null);
                setStatus('GOOD');
                setExplanation('');
            }
        }
    };

    const loadForEdit = (record) => {
        setSerial(record.serial_number);
        setStatus(record.status);
        setExplanation(record.data?.explanation || '');
        setEditingId(record.id);
        showSuccess('Loaded record for editing');
    };

    const handleSave = async () => {
        if (!serial.trim()) {
            showError('Please enter a serial number');
            return;
        }

        if (status === 'REJECT' && !explanation.trim()) {
            showError('Please provide an explanation for rejection');
            return;
        }

        setSaving(true);
        try {
            if (!editingId) {
                // 1. Check if this barcode has already been scanned at this station
                const { data: alreadyScanned, error: duplicateError } = await supabase
                    .from('records')
                    .select('*')
                    .eq('serial_number', serial.trim())
                    .eq('station_id', id)
                    .in('status', ['GOOD', 'REJECT'])
                    .maybeSingle();

                if (duplicateError && duplicateError.code !== 'PGRST116') {
                    throw duplicateError;
                }

                if (alreadyScanned) {
                    throw new Error('This barcode has already been scanned at this station. Status: ' + alreadyScanned.status);
                }

                // 2. Validate Route Sequence
                const sequenceCheck = await validateScanSequence(serial.trim(), id);
                if (!sequenceCheck.valid) {
                    throw new Error(sequenceCheck.message);
                }

                // 3. Check if barcode exists in CREATED status
                const { data: existingBarcode, error: searchError } = await supabase
                    .from('records')
                    .select('*')
                    .eq('serial_number', serial.trim())
                    .eq('status', 'CREATED')
                    .single();

                if (searchError || !existingBarcode) {
                    throw new Error('Barcode not found in database. Please create it first.');
                }
            }

            const recordData = {
                serial_number: serial.trim(),
                station_id: id,
                status: status,
                data: { explanation },
                created_by: profile?.id
            };

            let error;
            if (editingId) {
                const { error: err } = await supabase
                    .from('records')
                    .update(recordData)
                    .eq('id', editingId);
                error = err;
            } else {
                const { error: err } = await supabase
                    .from('records')
                    .insert(recordData);
                error = err;
            }

            if (error) throw error;

            showSuccess(editingId ? 'Record updated' : 'Scan recorded');
            resetForm();
            fetchRecords();
        } catch (error) {
            console.error('Error saving record:', error);
            showError(error.message);
        } finally {
            setSaving(false);
        }
    };

    const resetForm = () => {
        setSerial('');
        setStatus('GOOD');
        setExplanation('');
        setEditingId(null);
    };

    const handleDelete = async (record) => {
        const confirmed = await confirm({
            title: 'Delete Record',
            message: `Delete record for ${record.serial_number}?`,
            confirmText: 'Delete',
            cancelText: 'Cancel',
            type: 'danger'
        });

        if (!confirmed) return;

        try {
            const { error } = await supabase
                .from('records')
                .delete()
                .eq('id', record.id);

            if (error) throw error;

            showSuccess('Record deleted');
            if (editingId === record.id) resetForm();
            fetchRecords();
        } catch (error) {
            console.error('Error deleting record:', error);
            showError(error.message);
        }
    };

    const filteredRecords = records.filter(record =>
        record.serial_number?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const stats = {
        total: records.length,
        good: records.filter(r => r.status === 'GOOD').length,
        reject: records.filter(r => r.status === 'REJECT').length
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString() + ' ' + new Date(dateString).toLocaleTimeString();
    };

    if (loading) {
        return (
            <div className="users-loading">
                <div className="spinner"></div>
                <p>{t('common.loading')}</p>
            </div>
        );
    }

    return (
        <div className="users-container">
            {/* Header */}
            <div className="users-header">
                <div className="users-header-content">
                    <div className="users-title-section">
                        <div className="users-title-icon">
                            <Scan size={32} />
                        </div>
                        <div>
                            <h1 className="users-title">{station?.name || 'Standard Station'}</h1>
                            <p className="users-subtitle">Quality control and assembly check</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="users-stats">
                <div className="users-stat-card users-stat-total">
                    <div className="users-stat-icon">
                        <CheckCircle size={24} />
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">Good Units</p>
                        <p className="users-stat-value text-green-600">{stats.good}</p>
                    </div>
                </div>
                <div className="users-stat-card users-stat-admins">
                    <div className="users-stat-icon">
                        <XCircle size={24} />
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">Rejected Units</p>
                        <p className="users-stat-value text-red-600">{stats.reject}</p>
                    </div>
                </div>
            </div>

            {/* Input Form */}
            <div style={{
                background: 'var(--bg-primary)',
                padding: '1.5rem',
                borderRadius: '1rem',
                border: '1px solid var(--border-color)',
                marginBottom: '2rem',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)'
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1.5rem'
                }}>
                    <h2 style={{
                        fontSize: '1.125rem',
                        fontWeight: '600',
                        color: 'var(--text-primary)',
                        margin: 0
                    }}>
                        {editingId ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Edit2 size={20} />
                                Edit Record
                            </span>
                        ) : (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Scan size={20} />
                                New Scan
                            </span>
                        )}
                    </h2>
                    {editingId && (
                        <button
                            onClick={resetForm}
                            style={{
                                padding: '0.5rem 1rem',
                                backgroundColor: 'var(--bg-tertiary)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '0.5rem',
                                color: 'var(--text-secondary)',
                                cursor: 'pointer',
                                fontSize: '0.875rem',
                                fontWeight: '500',
                                transition: 'all 0.2s ease'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.borderColor = 'var(--color-primary)';
                                e.currentTarget.style.color = 'var(--color-primary)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.borderColor = 'var(--border-color)';
                                e.currentTarget.style.color = 'var(--text-secondary)';
                            }}
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {/* Serial Input */}
                    <div>
                        <label style={{
                            display: 'block',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            color: 'var(--text-primary)',
                            marginBottom: '0.5rem'
                        }}>
                            Serial Number
                        </label>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                ref={inputRef}
                                type="text"
                                value={serial}
                                onChange={(e) => setSerial(e.target.value)}
                                onKeyDown={handleScan}
                                placeholder="Scan Serial Number..."
                                style={{
                                    flex: 1,
                                    padding: '0.875rem 1rem',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '0.75rem',
                                    backgroundColor: 'var(--bg-primary)',
                                    color: 'var(--text-primary)',
                                    fontSize: '1rem',
                                    transition: 'all 0.2s ease',
                                    fontFamily: 'monospace'
                                }}
                                disabled={saving || editingId}
                                onFocus={(e) => {
                                    e.currentTarget.style.borderColor = 'var(--color-primary)';
                                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(20, 184, 166, 0.1)';
                                }}
                                onBlur={(e) => {
                                    e.currentTarget.style.borderColor = 'var(--border-color)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            />
                            {!editingId && (
                                <button
                                    onClick={handleScan}
                                    style={{
                                        padding: '0.875rem 1rem',
                                        backgroundColor: 'var(--bg-tertiary)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '0.75rem',
                                        color: 'var(--text-secondary)',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                    title="Check Serial"
                                    onMouseOver={(e) => {
                                        e.currentTarget.style.backgroundColor = 'var(--border-color)';
                                        e.currentTarget.style.color = 'var(--color-primary)';
                                    }}
                                    onMouseOut={(e) => {
                                        e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
                                        e.currentTarget.style.color = 'var(--text-secondary)';
                                    }}
                                >
                                    <Search size={20} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Status Selection */}
                    <div>
                        <label style={{
                            display: 'block',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            color: 'var(--text-primary)',
                            marginBottom: '0.5rem'
                        }}>
                            Quality Check Result
                        </label>
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button
                                type="button"
                                onClick={() => setStatus('GOOD')}
                                style={{
                                    flex: 1,
                                    padding: '0.875rem 1rem',
                                    borderRadius: '0.75rem',
                                    border: status === 'GOOD' ? '2px solid #10b981' : '2px solid var(--border-color)',
                                    backgroundColor: status === 'GOOD' ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-primary)',
                                    color: status === 'GOOD' ? '#059669' : 'var(--text-secondary)',
                                    fontWeight: '700',
                                    fontSize: '0.9375rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem'
                                }}
                                onMouseOver={(e) => {
                                    if (status !== 'GOOD') {
                                        e.currentTarget.style.borderColor = '#d1d5db';
                                        e.currentTarget.style.backgroundColor = 'var(--bg-secondary)';
                                    }
                                }}
                                onMouseOut={(e) => {
                                    if (status !== 'GOOD') {
                                        e.currentTarget.style.borderColor = 'var(--border-color)';
                                        e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
                                    }
                                }}
                            >
                                <CheckCircle size={18} />
                                GOOD
                            </button>
                            <button
                                type="button"
                                onClick={() => setStatus('REJECT')}
                                style={{
                                    flex: 1,
                                    padding: '0.875rem 1rem',
                                    borderRadius: '0.75rem',
                                    border: status === 'REJECT' ? '2px solid #ef4444' : '2px solid var(--border-color)',
                                    backgroundColor: status === 'REJECT' ? 'rgba(239, 68, 68, 0.1)' : 'var(--bg-primary)',
                                    color: status === 'REJECT' ? '#dc2626' : 'var(--text-secondary)',
                                    fontWeight: '700',
                                    fontSize: '0.9375rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem'
                                }}
                                onMouseOver={(e) => {
                                    if (status !== 'REJECT') {
                                        e.currentTarget.style.borderColor = '#d1d5db';
                                        e.currentTarget.style.backgroundColor = 'var(--bg-secondary)';
                                    }
                                }}
                                onMouseOut={(e) => {
                                    if (status !== 'REJECT') {
                                        e.currentTarget.style.borderColor = 'var(--border-color)';
                                        e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
                                    }
                                }}
                            >
                                <XCircle size={18} />
                                REJECT
                            </button>
                        </div>
                    </div>

                    {/* Explanation (if Reject) */}
                    {status === 'REJECT' && (
                        <div>
                            <label style={{
                                display: 'block',
                                fontSize: '0.875rem',
                                fontWeight: '500',
                                color: 'var(--text-primary)',
                                marginBottom: '0.5rem'
                            }}>
                                Rejection Reason
                            </label>
                            <textarea
                                value={explanation}
                                onChange={(e) => setExplanation(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.875rem 1rem',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '0.75rem',
                                    backgroundColor: 'var(--bg-primary)',
                                    color: 'var(--text-primary)',
                                    fontSize: '0.9375rem',
                                    transition: 'all 0.2s ease',
                                    resize: 'vertical',
                                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif'
                                }}
                                rows="3"
                                placeholder="Enter reason for rejection..."
                                onFocus={(e) => {
                                    e.currentTarget.style.borderColor = '#ef4444';
                                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.1)';
                                }}
                                onBlur={(e) => {
                                    e.currentTarget.style.borderColor = 'var(--border-color)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            />
                        </div>
                    )}

                    {/* Save Button */}
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="users-add-btn w-full"
                        style={status === 'REJECT' ? {
                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                            justifyContent: 'center'
                        } : {
                            justifyContent: 'center'
                        }}
                    >
                        <Save size={20} />
                        {saving ? 'Saving...' : (editingId ? 'Update Record' : 'Save Result')}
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
                        Scan Records ({records.length})
                    </h3>
                    <div className="users-search-wrapper" style={{ maxWidth: '300px' }}>
                        <Search className="users-search-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Search records..."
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
                            <th>Status</th>
                            <th>Details</th>
                            <th>Date</th>
                            <th className="users-table-actions-header">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRecords.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="users-table-empty">
                                    <Barcode size={48} className="users-table-empty-icon" />
                                    <p>{searchTerm ? 'No records found' : 'No scans recorded yet'}</p>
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
                                        <span className={`users-badge ${record.status === 'GOOD'
                                            ? 'users-badge-active'
                                            : 'users-badge-inactive'
                                            }`}>
                                            {record.status === 'GOOD' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                                            {record.status}
                                        </span>
                                    </td>
                                    <td>
                                        {record.status === 'REJECT' && (
                                            <span className="text-sm text-gray-600 italic">
                                                {record.data?.explanation || 'No reason provided'}
                                            </span>
                                        )}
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
                                                onClick={() => loadForEdit(record)}
                                                className="users-action-btn users-action-edit"
                                                title="Edit"
                                            >
                                                <Edit2 size={18} />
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
    );
}
