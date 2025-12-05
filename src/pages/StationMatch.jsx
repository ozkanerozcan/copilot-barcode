import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useNotification } from '../contexts/NotificationContext';
import { supabase } from '../config/supabase';
import { validateScanSequence } from '../services/routeService';
import { useConfirm } from '../contexts/ConfirmDialogContext';
import { Boxes, CheckCircle, Clock, Package, Scan, Trash2, Search, RotateCcw, Calendar } from 'lucide-react';

export default function StationMatch() {
    const { id } = useParams();
    const { showSuccess, showError, showWarning } = useNotification();
    const { confirm } = useConfirm();
    const [station, setStation] = useState(null);
    const [mainSerial, setMainSerial] = useState('');
    const [scannedSubs, setScannedSubs] = useState([]);
    const [currentInput, setCurrentInput] = useState('');
    const [status, setStatus] = useState('WAITING_MAIN'); // WAITING_MAIN, SCANNING_SUBS, COMPLETED
    const [searchTerm, setSearchTerm] = useState('');
    const [completedMatches, setCompletedMatches] = useState([]);
    const [historySearchTerm, setHistorySearchTerm] = useState('');
    const inputRef = useRef(null);

    useEffect(() => {
        fetchStation();
        fetchCompletedMatches();
        inputRef.current?.focus();
    }, [id]);

    const fetchStation = async () => {
        const { data } = await supabase.from('stations').select('*').eq('id', id).single();
        setStation(data);
    };

    const fetchCompletedMatches = async () => {
        const { data } = await supabase
            .from('records')
            .select('*')
            .eq('station_id', id)
            .eq('status', 'MATCH_OK')
            .order('created_at', { ascending: false });

        setCompletedMatches(data || []);
    };

    const handleScan = async (e) => {
        if (e && e.key && e.key !== 'Enter') return;
        if (!currentInput) return;

        if (status === 'WAITING_MAIN' || status === 'COMPLETED') {
            // Check if this barcode was already completed (all 4 subparts scanned)
            const { data: alreadyCompleted, error: duplicateError } = await supabase
                .from('records')
                .select('*')
                .eq('serial_number', currentInput.trim())
                .eq('station_id', id)
                .eq('status', 'MATCH_OK')
                .maybeSingle();

            if (duplicateError && duplicateError.code !== 'PGRST116') {
                showError('Database error: ' + duplicateError.message);
                setCurrentInput('');
                return;
            }

            if (alreadyCompleted) {
                showError('This barcode has already been completed with all subparts. Cannot process again.');
                setCurrentInput('');
                return;
            }

            // Validate Sequence
            try {
                const sequenceCheck = await validateScanSequence(currentInput.trim(), id);
                if (!sequenceCheck.valid) {
                    showError(sequenceCheck.message);
                    setCurrentInput('');
                    return;
                }
            } catch (err) {
                showError('Validation error: ' + err.message);
                setCurrentInput('');
                return;
            }

            // Start new session
            setMainSerial(currentInput);
            setScannedSubs([]);
            setStatus('SCANNING_SUBS');
            showSuccess('Main barcode scanned. Scan 4 sub-parts.');
            setCurrentInput('');
        } else if (status === 'SCANNING_SUBS') {
            // Check if it is a sub part
            if (!currentInput.startsWith(mainSerial + '-')) {
                showError('Barcode does not match main serial pattern.');
                setCurrentInput('');
                return;
            }

            if (scannedSubs.some(s => s.barcode === currentInput)) {
                showWarning('Already scanned this part.');
                setCurrentInput('');
                return;
            }

            const newSub = {
                barcode: currentInput,
                scannedAt: new Date().toLocaleTimeString()
            };
            const newSubs = [...scannedSubs, newSub];
            setScannedSubs(newSubs);
            setCurrentInput('');

            if (newSubs.length >= 4) {
                await completeMatch(mainSerial, newSubs);
            } else {
                showSuccess(`Scanned ${newSubs.length}/4. Keep scanning.`);
            }
        }
    };

    const completeMatch = async (main, subs) => {
        const recordData = {
            serial_number: main,
            station_id: id,
            status: 'MATCH_OK',
            data: { sub_barcodes: subs.map(s => s.barcode) },
            created_by: (await supabase.auth.getUser()).data.user?.id
        };

        const { error } = await supabase.from('records').insert(recordData);

        if (error) {
            showError('Error saving match: ' + error.message);
        } else {
            setStatus('COMPLETED');
            showSuccess('MATCH SUCCESS! Ready for next main barcode.');
            setMainSerial('');
            setScannedSubs([]);
            fetchCompletedMatches(); // Refresh history
        }
    };

    const deleteSub = (barcode) => {
        setScannedSubs(prev => prev.filter(s => s.barcode !== barcode));
        showSuccess(`Removed ${barcode} from scanned parts.`);
    };

    const handleDeleteMatch = async (record) => {
        const confirmed = await confirm({
            title: 'Delete Match Record',
            message: `Delete match record for ${record.serial_number}?`,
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

            showSuccess('Match record deleted');
            fetchCompletedMatches();
        } catch (error) {
            console.error('Error deleting record:', error);
            showError(error.message);
        }
    };

    const resetSession = () => {
        setMainSerial('');
        setScannedSubs([]);
        setStatus('WAITING_MAIN');
        showSuccess('Session reset. Ready for new main barcode.');
        setCurrentInput('');
    };

    const getStatusColor = () => {
        switch (status) {
            case 'COMPLETED':
                return 'users-stat-supervisors';
            case 'SCANNING_SUBS':
                return 'users-stat-admins';
            default:
                return 'users-stat-operators';
        }
    };

    const filteredSubs = scannedSubs.filter(sub =>
        sub.barcode.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredHistory = completedMatches.filter(match =>
        match.serial_number.toLowerCase().includes(historySearchTerm.toLowerCase())
    );

    return (
        <div className="users-container">
            {/* Header Section */}
            <div className="users-header">
                <div className="users-header-content">
                    <div className="users-title-section">
                        <div className="users-title-icon">
                            <Boxes size={32} />
                        </div>
                        <div>
                            <h1 className="users-title">{station?.name || 'Match Station'}</h1>
                            <p className="users-subtitle">Scan main barcode and match 4 sub-parts</p>
                        </div>
                    </div>
                    {status === 'SCANNING_SUBS' && (
                        <button
                            onClick={resetSession}
                            className="users-add-btn"
                            style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' }}
                        >
                            <RotateCcw size={20} />
                            Reset Session
                        </button>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <div className="users-stats">
                <div className={`users-stat-card ${getStatusColor()}`}>
                    <div className="users-stat-icon">
                        {status === 'COMPLETED' ? <CheckCircle size={24} /> :
                            status === 'SCANNING_SUBS' ? <Scan size={24} /> : <Clock size={24} />}
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">Status</p>
                        <p className="users-stat-value" style={{ fontSize: '1.25rem' }}>
                            {status === 'WAITING_MAIN' && 'Waiting'}
                            {status === 'SCANNING_SUBS' && 'Scanning'}
                            {status === 'COMPLETED' && 'Complete'}
                        </p>
                    </div>
                </div>
                <div className="users-stat-card users-stat-total">
                    <div className="users-stat-icon">
                        <Package size={24} />
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">Scanned Parts</p>
                        <p className="users-stat-value">{scannedSubs.length}/4</p>
                    </div>
                </div>
                <div className="users-stat-card users-stat-admins">
                    <div className="users-stat-icon">
                        <Boxes size={24} />
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">Main Serial</p>
                        <p className="users-stat-value" style={{ fontSize: '1rem', fontFamily: 'monospace' }}>
                            {mainSerial || '-'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Scanning Interface */}
            <div className="users-table-container" style={{ marginBottom: '2rem' }}>
                <div style={{ padding: '2rem' }}>
                    {/* Status Banner */}
                    <div style={{
                        padding: '1.5rem',
                        borderRadius: '0.75rem',
                        textAlign: 'center',
                        fontWeight: '700',
                        fontSize: '1.125rem',
                        marginBottom: '2rem',
                        background: status === 'COMPLETED'
                            ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.05) 100%)'
                            : status === 'SCANNING_SUBS'
                                ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(147, 51, 234, 0.05) 100%)'
                                : 'linear-gradient(135deg, rgba(20, 184, 166, 0.15) 0%, rgba(13, 148, 136, 0.05) 100%)',
                        color: status === 'COMPLETED'
                            ? '#10b981'
                            : status === 'SCANNING_SUBS'
                                ? '#a855f7'
                                : 'var(--color-primary)',
                        border: `2px solid ${status === 'COMPLETED'
                            ? 'rgba(16, 185, 129, 0.3)'
                            : status === 'SCANNING_SUBS'
                                ? 'rgba(168, 85, 247, 0.3)'
                                : 'rgba(20, 184, 166, 0.3)'}`
                    }}>
                        {status === 'WAITING_MAIN' && 'WAITING FOR MAIN BARCODE'}
                        {status === 'SCANNING_SUBS' && `SCANNING SUB-PARTS (${scannedSubs.length}/4)`}
                        {status === 'COMPLETED' && 'MATCH COMPLETED ✓'}
                    </div>

                    {/* Input Section */}
                    <div style={{ marginBottom: '2rem' }}>
                        <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                            <Scan size={16} style={{ display: 'inline-block', marginRight: '0.5rem', verticalAlign: 'middle' }} />
                            {status === 'WAITING_MAIN' ? 'Scan Main Barcode' : 'Scan Sub-Part Barcode'}
                        </label>
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <input
                                ref={inputRef}
                                type="text"
                                value={currentInput}
                                onChange={(e) => setCurrentInput(e.target.value)}
                                onKeyDown={handleScan}
                                placeholder={status === 'WAITING_MAIN' ? "Enter main barcode..." : `Enter sub-part barcode (${mainSerial}-X)...`}
                                className="input"
                                style={{ fontSize: '1.125rem', padding: '1rem', flex: 1 }}
                            />
                            <button
                                onClick={() => handleScan()}
                                className="users-add-btn"
                                style={{ flexShrink: 0 }}
                            >
                                <Scan size={20} />
                                Submit
                            </button>
                        </div>
                    </div>

                    {/* Sub-Parts Visual Grid */}
                    <div style={{ marginBottom: '2rem' }}>
                        <h3 style={{
                            fontSize: '1rem',
                            fontWeight: '600',
                            marginBottom: '1rem',
                            color: 'var(--text-primary)'
                        }}>
                            Sub-Parts Status
                        </h3>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, 1fr)',
                            gap: '1rem'
                        }}>
                            {[1, 2, 3, 4].map(i => {
                                const scannedItem = scannedSubs.find(s => s.barcode === `${mainSerial}-${i}`);
                                return (
                                    <div
                                        key={i}
                                        style={{
                                            padding: '1.5rem',
                                            borderRadius: '0.75rem',
                                            textAlign: 'center',
                                            fontWeight: '600',
                                            fontSize: '1rem',
                                            background: scannedItem
                                                ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.05) 100%)'
                                                : 'var(--bg-secondary)',
                                            color: scannedItem ? '#10b981' : 'var(--text-secondary)',
                                            border: `2px solid ${scannedItem ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-color)'}`,
                                            transition: 'all 0.2s ease'
                                        }}
                                    >
                                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                                            {scannedItem ? '✓' : i}
                                        </div>
                                        <div style={{ fontSize: '0.875rem' }}>
                                            Sub-Part {i}
                                        </div>
                                        {scannedItem && (
                                            <div style={{
                                                fontSize: '0.75rem',
                                                marginTop: '0.25rem',
                                                fontFamily: 'monospace',
                                                opacity: 0.8
                                            }}>
                                                {scannedItem.barcode}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Scanned Parts Table */}
                    {scannedSubs.length > 0 && (
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3 style={{
                                    fontSize: '1rem',
                                    fontWeight: '600',
                                    color: 'var(--text-primary)',
                                    margin: 0
                                }}>
                                    Scanned Sub-Parts ({scannedSubs.length})
                                </h3>
                                <div className="users-search-wrapper" style={{ maxWidth: '250px' }}>
                                    <Search className="users-search-icon" size={16} />
                                    <input
                                        type="text"
                                        placeholder="Search parts..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="users-search-input"
                                        style={{ padding: '0.5rem 0.75rem 0.5rem 2.25rem' }}
                                    />
                                </div>
                            </div>
                            <table className="users-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Barcode</th>
                                        <th>Scanned At</th>
                                        <th style={{ textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredSubs.map((sub, index) => (
                                        <tr key={sub.barcode} className="users-table-row">
                                            <td>{index + 1}</td>
                                            <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{sub.barcode}</td>
                                            <td>{sub.scannedAt}</td>
                                            <td>
                                                <div className="users-table-actions">
                                                    <button
                                                        onClick={() => deleteSub(sub.barcode)}
                                                        className="users-action-btn users-action-delete"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Completed Matches History */}
            <div className="users-table-container">
                <div style={{ padding: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{
                            fontSize: '1.125rem',
                            fontWeight: '700',
                            color: 'var(--text-primary)',
                            margin: 0
                        }}>
                            Completed Matches ({completedMatches.length})
                        </h3>
                        <div className="users-search-wrapper" style={{ maxWidth: '300px' }}>
                            <Search className="users-search-icon" size={16} />
                            <input
                                type="text"
                                placeholder="Search by main barcode..."
                                value={historySearchTerm}
                                onChange={(e) => setHistorySearchTerm(e.target.value)}
                                className="users-search-input"
                                style={{ padding: '0.5rem 0.75rem 0.5rem 2.25rem' }}
                            />
                        </div>
                    </div>
                    {filteredHistory.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                            <Package size={48} style={{ opacity: 0.3, margin: '0 auto 1rem' }} />
                            <p>No completed matches found</p>
                        </div>
                    ) : (
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>Main Barcode</th>
                                    <th>Sub-Parts</th>
                                    <th>Completed At</th>
                                    <th>Status</th>
                                    <th className="users-table-actions-header">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredHistory.map((match) => (
                                    <tr key={match.id} className="users-table-row">
                                        <td>
                                            <div className="users-table-user">
                                                <div className="users-table-avatar">
                                                    <Boxes size={20} />
                                                </div>
                                                <span className="users-table-username font-mono">{match.serial_number}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                {match.data?.sub_barcodes?.map((sub, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="users-badge users-badge-operator"
                                                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                                                    >
                                                        {sub}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2 text-sm text-secondary">
                                                <Calendar size={14} />
                                                {new Date(match.created_at).toLocaleString()}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="users-badge users-badge-active">
                                                <CheckCircle size={14} />
                                                Complete
                                            </span>
                                        </td>
                                        <td>
                                            <div className="users-table-actions">
                                                <button
                                                    onClick={() => handleDeleteMatch(match)}
                                                    className="users-action-btn users-action-delete"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
