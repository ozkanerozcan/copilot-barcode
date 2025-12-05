import { CheckCircle, Circle, Clock, TrendingUp } from 'lucide-react';

const IncompleteBarcodes = ({ incompleteBarcodes }) => {
    if (!incompleteBarcodes || !incompleteBarcodes.barcodes) {
        return null;
    }

    const { barcodes, steps } = incompleteBarcodes;

    if (barcodes.length === 0) {
        return (
            <div style={{
                backgroundColor: 'var(--bg-primary)',
                borderRadius: '1rem',
                border: '1px solid var(--border-color)',
                padding: '2rem',
                textAlign: 'center',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
            }}>
                <CheckCircle size={48} style={{ color: 'var(--color-success)', margin: '0 auto 1rem', opacity: 0.5 }} />
                <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    Tüm Barkodlar Tamamlandı!
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    Rotadaki tüm istasyonları tamamlamış barkod bulunmuyor.
                </p>
            </div>
        );
    }

    const getStationTypeColor = (type) => {
        const colors = {
            'CREATE': '#14b8a6',
            'STANDARD': '#3b82f6',
            'PASS': '#8b5cf6',
            'WAIT': '#f59e0b',
            'MATCH': '#ec4899'
        };
        return colors[type] || '#6b7280';
    };

    const formatTimeAgo = (date) => {
        if (!date) return 'Hiç güncellenmedi';
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);

        if (seconds < 60) return 'Az önce';
        if (seconds < 3600) return `${Math.floor(seconds / 60)} dk önce`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)} sa önce`;
        return `${Math.floor(seconds / 86400)} gün önce`;
    };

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
                    <TrendingUp size={20} style={{ color: 'var(--color-warning)' }} />
                    <h3 style={{
                        fontSize: '1.125rem',
                        fontWeight: '700',
                        color: 'var(--text-primary)',
                        margin: 0
                    }}>
                        Devam Eden Barkodlar
                    </h3>
                </div>
                <span style={{
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    color: 'var(--text-secondary)',
                    backgroundColor: 'var(--bg-secondary)',
                    padding: '0.375rem 0.75rem',
                    borderRadius: '0.5rem'
                }}>
                    {barcodes.length} Barkod
                </span>
            </div>

            {/* Barcodes List */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                maxHeight: '600px',
                overflowY: 'auto'
            }}>
                {barcodes.map((barcode) => (
                    <div
                        key={barcode.serialNumber}
                        style={{
                            backgroundColor: 'var(--bg-secondary)',
                            borderRadius: '0.75rem',
                            border: '1px solid var(--border-color)',
                            padding: '1rem',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = 'var(--color-primary)';
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = 'var(--border-color)';
                            e.currentTarget.style.boxShadow = 'none';
                        }}
                    >
                        {/* Barcode Header */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '1rem'
                        }}>
                            <div>
                                <div style={{
                                    fontFamily: 'monospace',
                                    fontSize: '1rem',
                                    fontWeight: '700',
                                    color: 'var(--text-primary)',
                                    marginBottom: '0.25rem'
                                }}>
                                    {barcode.serialNumber}
                                </div>
                                <div style={{
                                    fontSize: '0.75rem',
                                    color: 'var(--text-tertiary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.25rem'
                                }}>
                                    <Clock size={12} />
                                    {formatTimeAgo(barcode.lastUpdate)}
                                </div>
                            </div>
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-end',
                                gap: '0.25rem'
                            }}>
                                <div style={{
                                    fontSize: '1.5rem',
                                    fontWeight: '700',
                                    color: barcode.completionPercentage >= 75
                                        ? 'var(--color-success)'
                                        : barcode.completionPercentage >= 50
                                            ? 'var(--color-warning)'
                                            : 'var(--color-danger)'
                                }}>
                                    {barcode.completionPercentage}%
                                </div>
                                <div style={{
                                    fontSize: '0.75rem',
                                    color: 'var(--text-secondary)'
                                }}>
                                    {barcode.completedCount}/{barcode.totalStations} İstasyon
                                </div>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div style={{
                            width: '100%',
                            height: '8px',
                            backgroundColor: 'var(--bg-tertiary)',
                            borderRadius: '9999px',
                            overflow: 'hidden',
                            marginBottom: '1rem'
                        }}>
                            <div style={{
                                width: `${barcode.completionPercentage}%`,
                                height: '100%',
                                background: barcode.completionPercentage >= 75
                                    ? 'linear-gradient(90deg, #10b981 0%, #059669 100%)'
                                    : barcode.completionPercentage >= 50
                                        ? 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)'
                                        : 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)',
                                transition: 'width 0.3s ease',
                                boxShadow: '0 0 8px rgba(0, 0, 0, 0.2)'
                            }} />
                        </div>

                        {/* Station Checkboxes */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                            gap: '0.5rem'
                        }}>
                            {barcode.stationStatus.map((station, index) => (
                                <div
                                    key={index}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        padding: '0.5rem',
                                        backgroundColor: station.completed
                                            ? 'rgba(16, 185, 129, 0.1)'
                                            : 'var(--bg-primary)',
                                        borderRadius: '0.5rem',
                                        border: `1px solid ${station.completed
                                            ? 'rgba(16, 185, 129, 0.3)'
                                            : 'var(--border-color)'}`,
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    {station.completed ? (
                                        <CheckCircle size={16} style={{
                                            color: '#10b981',
                                            flexShrink: 0
                                        }} />
                                    ) : (
                                        <Circle size={16} style={{
                                            color: 'var(--text-tertiary)',
                                            flexShrink: 0,
                                            opacity: 0.5
                                        }} />
                                    )}
                                    <div style={{
                                        flex: 1,
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{
                                            fontSize: '0.75rem',
                                            fontWeight: station.completed ? '600' : '500',
                                            color: station.completed
                                                ? 'var(--text-primary)'
                                                : 'var(--text-secondary)',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}>
                                            {station.station?.name || 'Unknown'}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Current Station Indicator */}
                        <div style={{
                            marginTop: '0.75rem',
                            paddingTop: '0.75rem',
                            borderTop: '1px solid var(--border-color)',
                            fontSize: '0.8125rem',
                            color: 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}>
                            <span style={{ fontWeight: '500' }}>Şu anda:</span>
                            <span style={{
                                fontWeight: '600',
                                color: 'var(--color-primary)'
                            }}>
                                {barcode.currentStation}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default IncompleteBarcodes;
