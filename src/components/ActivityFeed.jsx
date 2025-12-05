import { useState, useEffect, useCallback } from 'react';
import { Clock, Barcode, Activity, ExternalLink } from 'lucide-react';
import { getRecentActivity } from '../services/dashboardService';

const ActivityFeed = ({ onBarcodeClick, autoRefresh = true }) => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdate, setLastUpdate] = useState(new Date());

    const fetchActivities = useCallback(async () => {
        try {
            const data = await getRecentActivity(15);
            setActivities(data);
            setLastUpdate(new Date());
        } catch (error) {
            console.error('Error fetching activities:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchActivities();

        // Auto-refresh every 30 seconds if enabled
        if (autoRefresh) {
            const interval = setInterval(fetchActivities, 30000);
            return () => clearInterval(interval);
        }
    }, [fetchActivities, autoRefresh]);

    const getStatusColor = (status) => {
        const colors = {
            'CREATED': '#14b8a6',
            'GOOD': '#10b981',
            'REJECT': '#ef4444',
            'PASS': '#8b5cf6',
            'MATCH_OK': '#ec4899',
            'WAIT': '#f59e0b'
        };
        return colors[status] || '#6b7280';
    };

    const getStatusBadgeClass = (status) => {
        const classes = {
            'GOOD': 'users-badge-active',
            'CREATED': 'users-badge-operator',
            'REJECT': 'users-badge-inactive',
            'PASS': 'users-badge-admin',
            'MATCH_OK': 'users-badge-supervisor',
            'WAIT': 'users-badge-supervisor'
        };
        return classes[status] || 'users-badge';
    };

    const formatTimeAgo = (date) => {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);

        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
    };

    if (loading) {
        return (
            <div style={{
                backgroundColor: 'var(--bg-primary)',
                borderRadius: '1rem',
                border: '1px solid var(--border-color)',
                padding: '1.5rem'
            }}>
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                    <div className="spinner" style={{ margin: '0 auto' }}></div>
                    <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading activity...</p>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            backgroundColor: 'var(--bg-primary)',
            borderRadius: '1rem',
            border: '1px solid var(--border-color)',
            padding: '1.5rem',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.5rem'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Activity size={20} style={{ color: 'var(--color-primary)' }} />
                    <h3 style={{
                        fontSize: '1.125rem',
                        fontWeight: '700',
                        color: 'var(--text-primary)',
                        margin: 0
                    }}>
                        Recent Activity
                    </h3>
                </div>
                <div style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                }}>
                    <Clock size={12} />
                    Updated {formatTimeAgo(lastUpdate)}
                </div>
            </div>

            {/* Activity List */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                maxHeight: '400px',
                overflowY: 'auto'
            }}>
                {activities.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '2rem',
                        color: 'var(--text-secondary)'
                    }}>
                        <Barcode size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                        <p>No recent activity</p>
                    </div>
                ) : (
                    activities.map((activity) => (
                        <div
                            key={activity.id}
                            style={{
                                padding: '0.875rem',
                                backgroundColor: 'var(--bg-secondary)',
                                borderRadius: '0.5rem',
                                border: '1px solid var(--border-color)',
                                transition: 'all 0.2s ease',
                                cursor: onBarcodeClick ? 'pointer' : 'default'
                            }}
                            onClick={() => onBarcodeClick && onBarcodeClick(activity.serial_number)}
                            onMouseEnter={(e) => {
                                if (onBarcodeClick) {
                                    e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
                                    e.currentTarget.style.borderColor = 'var(--color-primary)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'var(--bg-secondary)';
                                e.currentTarget.style.borderColor = 'var(--border-color)';
                            }}
                        >
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: '0.5rem'
                            }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    flex: 1
                                }}>
                                    <Barcode size={16} style={{ color: 'var(--text-secondary)' }} />
                                    <span style={{
                                        fontFamily: 'monospace',
                                        fontSize: '0.875rem',
                                        fontWeight: '600',
                                        color: 'var(--text-primary)'
                                    }}>
                                        {activity.serial_number}
                                    </span>
                                    {onBarcodeClick && (
                                        <ExternalLink size={12} style={{ color: 'var(--text-tertiary)' }} />
                                    )}
                                </div>
                                <span className={`users-badge ${getStatusBadgeClass(activity.status)}`}
                                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>
                                    {activity.status}
                                </span>
                            </div>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                fontSize: '0.8125rem'
                            }}>
                                <span style={{ color: 'var(--text-secondary)' }}>
                                    {activity.stations?.name || 'Unknown Station'}
                                </span>
                                <span style={{ color: 'var(--text-tertiary)' }}>
                                    {formatTimeAgo(activity.created_at)}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ActivityFeed;
