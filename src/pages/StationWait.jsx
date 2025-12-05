import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNotification } from '../contexts/NotificationContext';
import { useConfirm } from '../contexts/ConfirmDialogContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { Scan, Search, Trash2, Clock, Calendar, CheckCircle, AlertTriangle, Play } from 'lucide-react';
import { validateScanSequence } from '../services/routeService';

export default function StationWait() {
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
    const [activeRoute, setActiveRoute] = useState(null);
    const [routeError, setRouteError] = useState(null);

    useEffect(() => {
        fetchStation();
        fetchRecords();
        fetchActiveRoute();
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

    const fetchActiveRoute = async () => {
        try {
            // Get the active route
            const { data: route, error } = await supabase
                .from('routes')
                .select(`
                    *,
                    route_steps (
                        id,
                        station_id,
                        step_order
                    )
                `)
                .eq('is_active', true)
                .maybeSingle();

            if (error) throw error;

            if (!route) {
                setRouteError('No active route found in the system.');
                return;
            }

            // Check if this station is in the route
            const currentStep = route.route_steps.find(step => step.station_id === id);
            if (!currentStep) {
                setRouteError('This station is not part of the currently active route.');
                return;
            }

            setActiveRoute({
                ...route,
                currentStep
            });
            setRouteError(null);

        } catch (error) {
            console.error('Error fetching active route:', error);
            setRouteError('Error checking route configuration.');
        }
    };

    const fetchRecords = async () => {
        try {
            const { data, error } = await supabase
                .from('records')
                .select('*')
                .eq('station_id', id)
                .eq('status', 'WAIT_OK')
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

            // Basic validation
            if (routeError) {
                showError(routeError);
                return;
            }

            if (!activeRoute) {
                showError('System is initializing route data. Please try again.');
                fetchActiveRoute(); // Retry fetching
                return;
            }

            setSaving(true);
            try {
                // 1. Check if already scanned at this station
                const { data: duplicateCheck } = await supabase
                    .from('records')
                    .select('*')
                    .eq('serial_number', serial.trim())
                    .eq('station_id', id)
                    .eq('status', 'WAIT_OK')
                    .maybeSingle();

                if (duplicateCheck) {
                    throw new Error('Barcode already processed at this station.');
                }

                // 2. Validate Route Sequence
                const sequenceCheck = await validateScanSequence(serial.trim(), id);
                if (!sequenceCheck.valid) {
                    throw new Error(sequenceCheck.message);
                }

                // 3. Check Time Difference
                const prevRecord = sequenceCheck.prevRecord;

                if (prevRecord) {
                    const lastTime = new Date(prevRecord.created_at).getTime();
                    const now = new Date().getTime();
                    const diffMinutes = (now - lastTime) / 60000;
                    const requiredWait = station.config?.waiting_time_minutes || 0;

                    if (diffMinutes < requiredWait) {
                        const remaining = Math.ceil(requiredWait - diffMinutes);
                        throw new Error(`Wait time not met. Please wait ${remaining} more minutes.`);
                    }
                }

                // 3. Record the scan
                const recordData = {
                    serial_number: serial.trim(),
                    station_id: id,
                    status: 'WAIT_OK',
                    created_by: profile?.id,
                    data: {
                        route_id: activeRoute.id,
                        checked_wait_time: station.config?.waiting_time_minutes || 0
                    }
                };

                const { error } = await supabase.from('records').insert(recordData);

                if (error) throw error;

                showSuccess('Wait check passed. Recorded successfully.');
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
                            <Clock size={32} />
                        </div>
                        <div>
                            <h1 className="users-title">{station?.name || 'Wait Station'}</h1>
                            <p className="users-subtitle">Time-controlled process check</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Route Status Alert */}
            {routeError && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700">
                    <AlertTriangle size={24} />
                    <span className="font-medium">{routeError}</span>
                </div>
            )}

            {/* Active Route Info */}
            {!routeError && activeRoute && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between text-blue-800">
                    <div className="flex items-center gap-3">
                        <Play size={24} />
                        <div>
                            <p className="font-bold text-sm uppercase tracking-wider">Active Route</p>
                            <p className="font-medium">{activeRoute.name}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-sm opacity-75">Required Wait</p>
                        <p className="font-bold text-xl">{station?.config?.waiting_time_minutes || 0} min</p>
                    </div>
                </div>
            )}

            {/* Stats */}
            <div className="users-stats">
                <div className="users-stat-card users-stat-total">
                    <div className="users-stat-icon">
                        <CheckCircle size={24} />
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">Total Processed</p>
                        <p className="users-stat-value">{stats.total}</p>
                    </div>
                </div>
                <div className="users-stat-card users-stat-admins">
                    <div className="users-stat-icon">
                        <Clock size={24} />
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">Processed Today</p>
                        <p className="users-stat-value">{stats.today}</p>
                    </div>
                </div>
            </div>

            {/* Scan Input */}
            <div className="bg-white p-6 rounded-lg shadow mb-6">
                <h2 className="text-lg font-semibold mb-4">Check Process Time</h2>
                <div className="flex gap-2">
                    <input
                        ref={inputRef}
                        type="text"
                        value={serial}
                        onChange={(e) => setSerial(e.target.value)}
                        onKeyDown={handleScan}
                        placeholder="Scan Serial Number..."
                        className="flex-1 border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                        disabled={saving || !!routeError}
                    />
                    <button
                        onClick={handleScan}
                        disabled={saving || !!routeError}
                        className={`users-add-btn ${!!routeError ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <Clock size={20} />
                        {saving ? 'Checking...' : 'Check'}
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
                        Processed Items ({records.length})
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
                            <th>Processed At</th>
                            <th className="users-table-actions-header">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRecords.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="users-table-empty">
                                    <Clock size={48} className="users-table-empty-icon" />
                                    <p>{searchTerm ? 'No records found' : 'No items processed yet'}</p>
                                </td>
                            </tr>
                        ) : (
                            filteredRecords.map((record) => (
                                <tr key={record.id} className="users-table-row">
                                    <td>
                                        <div className="users-table-user">
                                            <div className="users-table-avatar">
                                                <Clock size={20} />
                                            </div>
                                            <span className="users-table-username font-mono">{record.serial_number}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="users-badge users-badge-active">
                                            <CheckCircle size={14} />
                                            PASSED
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
