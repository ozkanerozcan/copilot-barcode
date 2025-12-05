import { supabase } from '../config/supabase';

/**
 * Get overview statistics for the dashboard
 */
export const getOverviewStats = async () => {
    try {
        // Get total scans count
        const { count: totalScans, error: scansError } = await supabase
            .from('records')
            .select('*', { count: 'exact', head: true });

        if (scansError) throw scansError;

        // Get active route
        const { data: activeRoute, error: routeError } = await supabase
            .from('routes')
            .select(`
                id,
                name,
                route_steps (
                    id,
                    station_id,
                    step_order,
                    stations (id, name, type)
                )
            `)
            .eq('is_active', true)
            .maybeSingle();

        if (routeError) throw routeError;

        // Get scan status breakdown
        const { data: statusData, error: statusError } = await supabase
            .from('records')
            .select('status');

        if (statusError) throw statusError;

        const statusCounts = statusData?.reduce((acc, record) => {
            const status = record.status || 'UNKNOWN';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {}) || {};

        // Calculate good/reject percentages
        const goodCount = statusCounts.GOOD || 0;
        const rejectCount = statusCounts.REJECT || 0;
        const totalQualityChecks = goodCount + rejectCount;
        const goodPercentage = totalQualityChecks > 0
            ? Math.round((goodCount / totalQualityChecks) * 100)
            : 0;

        // Get unique serial numbers count (active barcodes)
        const { data: uniqueBarcodes, error: barcodesError } = await supabase
            .from('records')
            .select('serial_number')
            .eq('status', 'CREATED');

        if (barcodesError) throw barcodesError;

        const activeBarcodes = uniqueBarcodes?.length || 0;

        return {
            totalScans: totalScans || 0,
            activeBarcodes,
            goodCount,
            rejectCount,
            goodPercentage,
            activeRoute,
            statusCounts
        };
    } catch (error) {
        console.error('Error fetching overview stats:', error);
        throw error;
    }
};

/**
 * Get route progress data showing barcode distribution across stations
 */
export const getRouteProgressData = async () => {
    try {
        // Get active route with steps
        const { data: activeRoute, error: routeError } = await supabase
            .from('routes')
            .select(`
                id,
                name,
                route_steps (
                    id,
                    station_id,
                    step_order,
                    stations (id, name, type)
                )
            `)
            .eq('is_active', true)
            .maybeSingle();

        if (routeError) throw routeError;
        if (!activeRoute) return null;

        // Sort steps by order
        const steps = activeRoute.route_steps.sort((a, b) => a.step_order - b.step_order);

        // For each station, get the count of barcodes currently at that stage
        const progressData = await Promise.all(
            steps.map(async (step, index) => {
                const stationId = step.station_id;

                // Count records at this station
                const { count, error } = await supabase
                    .from('records')
                    .select('*', { count: 'exact', head: true })
                    .eq('station_id', stationId);

                if (error) {
                    console.error('Error counting records for station:', error);
                    return {
                        ...step,
                        barcodeCount: 0,
                        stepIndex: index,
                        isFirst: index === 0,
                        isLast: index === steps.length - 1
                    };
                }

                return {
                    ...step,
                    barcodeCount: count || 0,
                    stepIndex: index,
                    isFirst: index === 0,
                    isLast: index === steps.length - 1
                };
            })
        );

        return {
            route: activeRoute,
            steps: progressData,
            totalSteps: steps.length
        };
    } catch (error) {
        console.error('Error fetching route progress data:', error);
        throw error;
    }
};

/**
 * Get incomplete barcodes with their progress through the route
 */
export const getIncompleteBarcodes = async () => {
    try {
        // Get active route with steps
        const { data: activeRoute, error: routeError } = await supabase
            .from('routes')
            .select(`
                id,
                name,
                route_steps (
                    id,
                    station_id,
                    step_order,
                    stations (id, name, type)
                )
            `)
            .eq('is_active', true)
            .maybeSingle();

        if (routeError) throw routeError;
        if (!activeRoute) return null;

        // Sort steps by order
        const steps = activeRoute.route_steps.sort((a, b) => a.step_order - b.step_order);
        const stationIds = steps.map(s => s.station_id);

        // Get all CREATED barcodes
        const { data: createdBarcodes, error: barcodesError } = await supabase
            .from('records')
            .select('serial_number')
            .eq('status', 'CREATED');

        if (barcodesError) throw barcodesError;
        if (!createdBarcodes || createdBarcodes.length === 0) return { route: activeRoute, steps, barcodes: [] };

        // For each barcode, get their completion status
        const barcodeProgress = await Promise.all(
            createdBarcodes.map(async ({ serial_number }) => {
                // Get all records for this serial number at route stations
                const { data: records, error: recordsError } = await supabase
                    .from('records')
                    .select('station_id, status, created_at')
                    .eq('serial_number', serial_number)
                    .in('station_id', stationIds)
                    .order('created_at', { ascending: true });

                if (recordsError) {
                    console.error('Error fetching records for barcode:', recordsError);
                    return null;
                }

                // Map station completion status
                const stationStatus = steps.map(step => {
                    const record = records?.find(r => r.station_id === step.station_id);
                    return {
                        station: step.stations,
                        stepOrder: step.step_order,
                        completed: !!record,
                        status: record?.status || null,
                        completedAt: record?.created_at || null
                    };
                });

                // Calculate completion percentage
                const completedCount = stationStatus.filter(s => s.completed).length;
                const completionPercentage = Math.round((completedCount / steps.length) * 100);

                // Only include if not 100% complete
                if (completionPercentage === 100) return null;

                // Find current station (last completed + 1)
                const lastCompletedIndex = stationStatus.findIndex(s => !s.completed);
                const currentStationIndex = lastCompletedIndex === -1 ? steps.length - 1 : Math.max(0, lastCompletedIndex);

                return {
                    serialNumber: serial_number,
                    stationStatus,
                    completionPercentage,
                    completedCount,
                    totalStations: steps.length,
                    currentStation: steps[currentStationIndex]?.stations?.name || 'Unknown',
                    lastUpdate: records && records.length > 0 ? records[records.length - 1].created_at : null
                };
            })
        );

        // Filter out nulls and sort by completion percentage
        const incompleteBarcodes = barcodeProgress
            .filter(b => b !== null)
            .sort((a, b) => b.completionPercentage - a.completionPercentage);

        return {
            route: activeRoute,
            steps,
            barcodes: incompleteBarcodes
        };
    } catch (error) {
        console.error('Error fetching incomplete barcodes:', error);
        throw error;
    }
};

/**
 * Get scan trend data for charts (last N days)
 */
export const getScanTrendData = async (days = 7) => {
    try {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const { data, error } = await supabase
            .from('records')
            .select('created_at, status')
            .gte('created_at', startDate.toISOString())
            .order('created_at', { ascending: true });

        if (error) throw error;

        // Group by date
        const dateMap = {};

        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() - (days - 1 - i));
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            dateMap[dateStr] = { date: dateStr, GOOD: 0, REJECT: 0, PASS: 0, MATCH_OK: 0, CREATED: 0, total: 0 };
        }

        data?.forEach(record => {
            const date = new Date(record.created_at);
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

            if (dateMap[dateStr]) {
                const status = record.status || 'UNKNOWN';
                dateMap[dateStr][status] = (dateMap[dateStr][status] || 0) + 1;
                dateMap[dateStr].total += 1;
            }
        });

        return Object.values(dateMap);
    } catch (error) {
        console.error('Error fetching scan trend data:', error);
        throw error;
    }
};

/**
 * Get station performance metrics
 */
export const getStationPerformance = async () => {
    try {
        // Get all stations
        const { data: stations, error: stationsError } = await supabase
            .from('stations')
            .select('*')
            .order('name', { ascending: true });

        if (stationsError) throw stationsError;

        // For each station, get scan count
        const performanceData = await Promise.all(
            stations.map(async (station) => {
                const { count, error } = await supabase
                    .from('records')
                    .select('*', { count: 'exact', head: true })
                    .eq('station_id', station.id);

                if (error) {
                    console.error('Error counting records for station:', error);
                    return {
                        name: station.name,
                        type: station.type,
                        count: 0
                    };
                }

                return {
                    name: station.name,
                    type: station.type,
                    count: count || 0
                };
            })
        );

        return performanceData.filter(s => s.count > 0); // Only show stations with activity
    } catch (error) {
        console.error('Error fetching station performance:', error);
        throw error;
    }
};

/**
 * Get recent activity feed
 */
export const getRecentActivity = async (limit = 20) => {
    try {
        const { data, error } = await supabase
            .from('records')
            .select(`
                id,
                serial_number,
                status,
                created_at,
                station_id,
                stations (id, name, type)
            `)
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error('Error fetching recent activity:', error);
        throw error;
    }
};

/**
 * Get complete journey of a barcode through all stations
 */
export const getBarcodeJourney = async (serialNumber) => {
    try {
        const { data, error } = await supabase
            .from('records')
            .select(`
                id,
                serial_number,
                status,
                created_at,
                data,
                station_id,
                stations (id, name, type)
            `)
            .eq('serial_number', serialNumber)
            .order('created_at', { ascending: true });

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error('Error fetching barcode journey:', error);
        throw error;
    }
};

/**
 * Get status distribution for pie chart
 */
export const getStatusDistribution = async () => {
    try {
        const { data, error } = await supabase
            .from('records')
            .select('status');

        if (error) throw error;

        const distribution = data?.reduce((acc, record) => {
            const status = record.status || 'UNKNOWN';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {}) || {};

        // Convert to array format for recharts
        return Object.entries(distribution).map(([name, value]) => ({
            name,
            value
        })).filter(item => item.value > 0);
    } catch (error) {
        console.error('Error fetching status distribution:', error);
        throw error;
    }
};
