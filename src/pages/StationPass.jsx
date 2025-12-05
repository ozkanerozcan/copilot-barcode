import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNotification } from '../contexts/NotificationContext';
import { useConfirm } from '../contexts/ConfirmDialogContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { Scan, Search, Trash2, Barcode, Calendar, CheckCircle, Clock } from 'lucide-react';
import { validateScanSequence } from '../services/routeService';

export default function StationPass() {
    const { id } = useParams();
    const { t } = useTranslation();
    const { showSuccess, showError } = useNotification();
    const { confirm } = useConfirm();
    const { profile } = useAuth();
    const inputRef = useRef(null);

    const [station, setStation] = useState(null);
    const [serial, setSerial] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [records, setRecords] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchStation();
        fetchRecords();
    }, [id]);

    // Focus input on load and after operations
    useEffect(() => {
        if (!loading && !saving) {
            inputRef.current?.focus();
        }
    }, [loading, saving]);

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
                .eq('status', 'PASS')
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

            setSaving(true);
            try {
                // 1. Check if already scanned at this station
                const { data: duplicateCheck, error: duplicateError } = await supabase
                    .from('records')
                    .select('*')
                    .eq('serial_number', serial.trim())
                    .eq('station_id', id)
                    .eq('status', 'PASS')
                    .single();

                if (duplicateCheck) {
                    throw new Error('Barcode already scanned at this station!');
                }

                // 2. Validate Route Sequence
                const sequenceCheck = await validateScanSequence(serial.trim(), id);
                if (!sequenceCheck.valid) {
                    throw new Error(sequenceCheck.message);
                }

                // 3. Check if barcode exists in database (created status)
                const { data: existingBarcode, error: searchError } = await supabase
                    .from('records')
                    .select('*')
                    .eq('serial_number', serial.trim())
                    .eq('status', 'CREATED')
                    .single();

                if (searchError || !existingBarcode) {
                    throw new Error('Barcode not found in database. Please create it first.');
                }

                // 2. Record the pass
                const recordData = {
                    serial_number: serial.trim(),
                    station_id: id,
                    status: 'PASS',
                    created_by: profile?.id
                };

                const { error } = await supabase.from('records').insert(recordData);

                if (error) throw error;

                showSuccess('Scan recorded successfully');
                setSerial('');
                fetchRecords();
            } catch (error) {
                console.error('Error recording scan:', error);
                showError(error.message);
            } finally {
                setSaving(false);
            }
        }
    };

    const handleDelete = async (record) => {
        const confirmed = await confirm({
            title: 'Delete Scan Record',
            message: `Delete scan record for ${record.serial_number}?`,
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
        today: records.filter(r => {
            const today = new Date().toDateString();
            return new Date(r.created_at).toDateString() === today;
        }).length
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
                            <h1 className="users-title">{station?.name || 'Pass Station'}</h1>
                            <p className="users-subtitle">Record product passage</p>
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
                        <p className="users-stat-label">Total Scans</p>
                        <p className="users-stat-value">{stats.total}</p>
                    </div>
                </div>
                <div className="users-stat-card users-stat-admins">
                    <div className="users-stat-icon">
                        <Clock size={24} />
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">Scanned Today</p>
                        <p className="users-stat-value">{stats.today}</p>
                    </div>
                </div>
            </div>

            {/* Scan Input */}
            <div className="bg-white p-6 rounded-lg shadow mb-6">
                <h2 className="text-lg font-semibold mb-4">Scan Barcode</h2>
                <div className="flex gap-2">
                    <input
                        ref={inputRef}
                        type="text"
                        value={serial}
                        onChange={(e) => setSerial(e.target.value)}
                        onKeyDown={handleScan}
                        placeholder="Scan Serial Number..."
                        className="flex-1 border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                        disabled={saving}
                    />
                    <button
                        onClick={handleScan}
                        disabled={saving}
                        className="users-add-btn"
                    >
                        <Scan size={20} />
                        {saving ? 'Saving...' : 'Scan'}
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
                        Scan History ({records.length})
                    </h3>
                    <div className="users-search-wrapper" style={{ maxWidth: '300px' }}>
                        <Search className="users-search-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Search scans..."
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
                            <th>Scanned At</th>
                            <th className="users-table-actions-header">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRecords.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="users-table-empty">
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
                                        <span className="users-badge users-badge-active">
                                            <CheckCircle size={14} />
                                            PASS
                                        </span>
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
