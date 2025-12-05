import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../config/supabase';
import StationCreate from './StationCreate';
import StationStandard from './StationStandard';
import StationPass from './StationPass';
import StationWait from './StationWait';
import StationMatch from './StationMatch';

export default function StationPage() {
    const { id } = useParams();
    const [station, setStation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchStation();
    }, [id]);

    const fetchStation = async () => {
        try {
            const { data, error } = await supabase
                .from('stations')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            setStation(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-6">Loading station...</div>;
    if (error) return <div className="p-6 text-red-600">Error: {error}</div>;
    if (!station) return <div className="p-6">Station not found.</div>;

    switch (station.type) {
        case 'CREATE': return <StationCreate />;
        case 'STANDARD': return <StationStandard />;
        case 'PASS': return <StationPass />;
        case 'WAIT': return <StationWait />;
        case 'MATCH': return <StationMatch />;
        default: return <StationStandard />;
    }
}
