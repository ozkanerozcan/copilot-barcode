import { ChevronRight, CheckCircle, Clock, Circle } from 'lucide-react';

const RouteProgressFlow = ({ progressData }) => {
    if (!progressData || !progressData.steps) {
        return (
            <div style={{
                padding: '2rem',
                textAlign: 'center',
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: '1rem',
                border: '1px solid var(--border-color)'
            }}>
                <Circle size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                <p>No active route configured</p>
            </div>
        );
    }

    const { steps, totalSteps } = progressData;

    // Calculate total barcodes in the system
    const totalBarcodes = steps.reduce((sum, step) => sum + step.barcodeCount, 0);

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

    const getStationIcon = (stepIndex, barcodeCount) => {
        if (barcodeCount > 0) {
            return <CheckCircle size={20} style={{ color: '#10b981' }} />;
        }
        return <Circle size={20} style={{ color: 'var(--text-tertiary)', opacity: 0.5 }} />;
    };

    return (
        <div style={{
            backgroundColor: 'var(--bg-primary)',
            borderRadius: '1rem',
            border: '1px solid var(--border-color)',
            padding: '1.5rem',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.5rem'
            }}>
                <h3 style={{
                    fontSize: '1.125rem',
                    fontWeight: '700',
                    color: 'var(--text-primary)',
                    margin: 0
                }}>
                    Route Progression: {progressData.route.name}
                </h3>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)'
                }}>
                    <Clock size={16} />
                    {totalSteps} Stations
                </div>
            </div>

            {/* Progress Flow */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                overflowX: 'auto',
                paddingBottom: '1rem'
            }}>
                {steps.map((step, index) => (
                    <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {/* Station Card */}
                        <div style={{
                            minWidth: '180px',
                            padding: '1rem',
                            backgroundColor: step.barcodeCount > 0
                                ? 'var(--bg-secondary)'
                                : 'var(--bg-primary)',
                            borderRadius: '0.75rem',
                            border: `2px solid ${step.barcodeCount > 0
                                ? getStationTypeColor(step.stations.type)
                                : 'var(--border-color)'}`,
                            transition: 'all 0.2s ease',
                            cursor: 'pointer'
                        }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: '0.5rem'
                            }}>
                                <span style={{
                                    fontSize: '0.75rem',
                                    fontWeight: '600',
                                    color: getStationTypeColor(step.stations.type),
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em'
                                }}>
                                    {step.stations.type}
                                </span>
                                {getStationIcon(index, step.barcodeCount)}
                            </div>
                            <div style={{
                                fontSize: '0.9375rem',
                                fontWeight: '600',
                                color: 'var(--text-primary)',
                                marginBottom: '0.5rem'
                            }}>
                                {step.stations.name}
                            </div>
                            <div style={{
                                fontSize: '1.5rem',
                                fontWeight: '700',
                                color: step.barcodeCount > 0
                                    ? getStationTypeColor(step.stations.type)
                                    : 'var(--text-tertiary)'
                            }}>
                                {step.barcodeCount}
                                <span style={{
                                    fontSize: '0.75rem',
                                    fontWeight: '500',
                                    marginLeft: '0.25rem',
                                    color: 'var(--text-secondary)'
                                }}>
                                    items
                                </span>
                            </div>
                        </div>

                        {/* Arrow between stations */}
                        {!step.isLast && (
                            <ChevronRight
                                size={24}
                                style={{
                                    color: 'var(--text-tertiary)',
                                    flexShrink: 0
                                }}
                            />
                        )}
                    </div>
                ))}
            </div>

            {/* Summary Stats */}
            <div style={{
                marginTop: '1rem',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-color)',
                display: 'flex',
                gap: '2rem',
                fontSize: '0.875rem'
            }}>
                <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Total Items: </span>
                    <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                        {totalBarcodes}
                    </span>
                </div>
                <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Active Stations: </span>
                    <span style={{ fontWeight: '700', color: 'var(--color-success)' }}>
                        {steps.filter(s => s.barcodeCount > 0).length} / {totalSteps}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default RouteProgressFlow;
