import { supabase } from '../config/supabase';

export const validateScanSequence = async (serialNumber, currentStationId) => {
    try {
        // 1. Get Active Route
        const { data: route, error: routeError } = await supabase
            .from('routes')
            .select(`
                *,
                route_steps (
                    id,
                    station_id,
                    step_order,
                    stations (
                        id,
                        name
                    )
                )
            `)
            .eq('is_active', true)
            .maybeSingle();

        if (routeError) throw routeError;

        // If no active route, we assume sequence validation is not enforced
        if (!route) {
            return { valid: true };
        }

        // 2. Check if current station is in the route
        // Sort steps by order just in case
        const steps = route.route_steps.sort((a, b) => a.step_order - b.step_order);
        const currentStepIndex = steps.findIndex(s => s.station_id === currentStationId);

        if (currentStepIndex === -1) {
            return {
                valid: false,
                message: 'This station is not part of the currently active route.'
            };
        }

        // 3. If it's the first step, it's always valid (start of process)
        if (currentStepIndex === 0) {
            return { valid: true, route };
        }

        // 4. For subsequent steps, check if the item was scanned at the PREVIOUS station
        const prevStep = steps[currentStepIndex - 1];

        // Find the latest scan at the previous station
        const { data: prevRecord, error: prevRecordError } = await supabase
            .from('records')
            .select('*')
            .eq('serial_number', serialNumber)
            .eq('station_id', prevStep.station_id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

        if (prevRecordError) throw prevRecordError;

        if (!prevRecord) {
            const prevStationName = prevStep.stations?.name || 'Previous Station';
            return {
                valid: false,
                message: `Sequence Error: Item must be processed at "${prevStationName}" first.`
            };
        }

        // Optional: Check if the item was already processed at a LATER station?
        // If we want to prevent backward movement (re-work might be allowed though).
        // For now, we only enforce that the previous step was done.

        return { valid: true, route, prevRecord };

    } catch (error) {
        console.error('Route validation error:', error);
        return { valid: false, message: 'System error during route validation: ' + error.message };
    }
};
