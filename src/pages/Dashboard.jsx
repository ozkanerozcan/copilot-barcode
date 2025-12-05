import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import {
  BarChart3,
  TrendingUp,
  Package,
  Route as RouteIcon,
  CheckCircle,
  XCircle,
  Activity,
  X
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import RouteProgressFlow from '../components/RouteProgressFlow';
import ActivityFeed from '../components/ActivityFeed';
import IncompleteBarcodes from '../components/IncompleteBarcodes';
import {
  getOverviewStats,
  getRouteProgressData,
  getScanTrendData,
  getStationPerformance,
  getStatusDistribution,
  getBarcodeJourney,
  getIncompleteBarcodes
} from '../services/dashboardService';

const Dashboard = () => {
  const { t } = useTranslation();
  const { profile } = useAuth();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [routeProgress, setRouteProgress] = useState(null);
  const [incompleteBarcodes, setIncompleteBarcodes] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [trendDays, setTrendDays] = useState(7);
  const [statusDistribution, setStatusDistribution] = useState([]);
  const [stationPerformance, setStationPerformance] = useState([]);
  const [selectedBarcode, setSelectedBarcode] = useState(null);
  const [barcodeJourney, setBarcodeJourney] = useState([]);
  const [journeyLoading, setJourneyLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    fetchTrendData();
  }, [trendDays]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [
        statsData,
        progressData,
        distributionData,
        performanceData,
        incompleteData
      ] = await Promise.all([
        getOverviewStats(),
        getRouteProgressData(),
        getStatusDistribution(),
        getStationPerformance(),
        getIncompleteBarcodes()
      ]);

      setStats(statsData);
      setRouteProgress(progressData);
      setStatusDistribution(distributionData);
      setStationPerformance(performanceData);
      setIncompleteBarcodes(incompleteData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrendData = async () => {
    try {
      const data = await getScanTrendData(trendDays);
      setTrendData(data);
    } catch (error) {
      console.error('Error fetching trend data:', error);
    }
  };

  const handleBarcodeClick = async (serialNumber) => {
    try {
      setSelectedBarcode(serialNumber);
      setJourneyLoading(true);
      const journey = await getBarcodeJourney(serialNumber);
      setBarcodeJourney(journey);
    } catch (error) {
      console.error('Error fetching barcode journey:', error);
    } finally {
      setJourneyLoading(false);
    }
  };

  const closeJourneyModal = () => {
    setSelectedBarcode(null);
    setBarcodeJourney([]);
  };

  // Chart colors
  const STATUS_COLORS = {
    'CREATED': '#14b8a6',
    'GOOD': '#10b981',
    'REJECT': '#ef4444',
    'PASS': '#8b5cf6',
    'MATCH_OK': '#ec4899',
    'WAIT': '#f59e0b'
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
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          {t('dashboard.title')}
        </h1>
        <p className="mt-2" style={{ color: 'var(--text-secondary)' }}>
          {t('dashboard.welcome')}, {profile?.full_name || profile?.username}
        </p>
      </div>

      {/* Overview Statistics Cards */}
      <div className="grid grid-cols-1 grid-cols-md-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="flex items-center">
            <div className="stat-icon stat-icon-blue">
              <BarChart3 size={24} color="var(--color-primary)" />
            </div>
            <div className="ml-4">
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total Scans</p>
              <p className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                {stats?.totalScans || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="stat-icon stat-icon-green">
              <Package size={24} color="var(--color-success)" />
            </div>
            <div className="ml-4">
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Active Barcodes</p>
              <p className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                {stats?.activeBarcodes || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="stat-icon stat-icon-green">
              <CheckCircle size={24} color="var(--color-success)" />
            </div>
            <div className="ml-4">
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Good Rate</p>
              <p className="text-2xl font-semibold" style={{ color: 'var(--color-success)' }}>
                {stats?.goodPercentage || 0}%
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="stat-icon stat-icon-purple">
              <RouteIcon size={24} color="#7c3aed" />
            </div>
            <div className="ml-4">
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Active Route</p>
              <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)', fontSize: '1rem' }}>
                {stats?.activeRoute?.name || 'None'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Route Progression Visualizer */}
      {routeProgress && (
        <div style={{ marginBottom: '2rem' }}>
          <RouteProgressFlow progressData={routeProgress} />
        </div>
      )}

      {/* Incomplete Barcodes - Work in Progress */}
      {incompleteBarcodes && (
        <div style={{ marginBottom: '2rem' }}>
          <IncompleteBarcodes incompleteBarcodes={incompleteBarcodes} />
        </div>
      )}

      {/* Charts Row 1: Status Distribution & Scan Trends */}
      <div className="grid grid-cols-1 grid-cols-md-2" style={{ marginBottom: '2rem' }}>
        {/* Status Distribution Pie Chart */}
        <div style={{
          backgroundColor: 'var(--bg-primary)',
          borderRadius: '1rem',
          border: '1px solid var(--border-color)',
          padding: '1.5rem',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <h3 style={{
            fontSize: '1.125rem',
            fontWeight: '700',
            color: 'var(--text-primary)',
            marginBottom: '1.5rem'
          }}>
            Scan Status Distribution
          </h3>
          {statusDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              No data available
            </div>
          )}
        </div>

        {/* Scan Trends Line Chart */}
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
              Scan Trends
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setTrendDays(7)}
                style={{
                  padding: '0.375rem 0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  borderRadius: '0.375rem',
                  border: trendDays === 7 ? '2px solid var(--color-primary)' : '1px solid var(--border-color)',
                  backgroundColor: trendDays === 7 ? 'rgba(20, 184, 166, 0.1)' : 'var(--bg-secondary)',
                  color: trendDays === 7 ? 'var(--color-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                7 Days
              </button>
              <button
                onClick={() => setTrendDays(30)}
                style={{
                  padding: '0.375rem 0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  borderRadius: '0.375rem',
                  border: trendDays === 30 ? '2px solid var(--color-primary)' : '1px solid var(--border-color)',
                  backgroundColor: trendDays === 30 ? 'rgba(20, 184, 166, 0.1)' : 'var(--bg-secondary)',
                  color: trendDays === 30 ? 'var(--color-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                30 Days
              </button>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="date" stroke="var(--text-secondary)" style={{ fontSize: '0.75rem' }} />
              <YAxis stroke="var(--text-secondary)" style={{ fontSize: '0.75rem' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '0.5rem'
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="total" stroke="var(--color-primary)" strokeWidth={2} name="Total" />
              <Line type="monotone" dataKey="GOOD" stroke="#10b981" strokeWidth={2} name="Good" />
              <Line type="monotone" dataKey="REJECT" stroke="#ef4444" strokeWidth={2} name="Reject" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2: Station Performance & Recent Activity */}
      <div className="grid grid-cols-1 grid-cols-md-2" style={{ marginBottom: '2rem' }}>
        {/* Station Performance Bar Chart */}
        <div style={{
          backgroundColor: 'var(--bg-primary)',
          borderRadius: '1rem',
          border: '1px solid var(--border-color)',
          padding: '1.5rem',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <h3 style={{
            fontSize: '1.125rem',
            fontWeight: '700',
            color: 'var(--text-primary)',
            marginBottom: '1.5rem'
          }}>
            Station Performance
          </h3>
          {stationPerformance.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stationPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis
                  dataKey="name"
                  stroke="var(--text-secondary)"
                  style={{ fontSize: '0.75rem' }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis stroke="var(--text-secondary)" style={{ fontSize: '0.75rem' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '0.5rem'
                  }}
                />
                <Bar dataKey="count" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              No data available
            </div>
          )}
        </div>

        {/* Recent Activity Feed */}
        <ActivityFeed onBarcodeClick={handleBarcodeClick} />
      </div>

      {/* Barcode Journey Modal */}
      {selectedBarcode && (
        <div className="modal-overlay" onClick={closeJourneyModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.5rem'
            }}>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Activity size={24} style={{ color: 'var(--color-primary)' }} />
                Barcode Journey
              </h2>
              <button
                onClick={closeJourneyModal}
                style={{
                  padding: '0.5rem',
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: '0.375rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <X size={24} style={{ color: 'var(--text-secondary)' }} />
              </button>
            </div>

            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              padding: '1rem',
              borderRadius: '0.5rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{
                fontFamily: 'monospace',
                fontSize: '1.25rem',
                fontWeight: '700',
                color: 'var(--text-primary)',
                textAlign: 'center'
              }}>
                {selectedBarcode}
              </div>
            </div>

            {journeyLoading ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <div className="spinner" style={{ margin: '0 auto' }}></div>
                <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading journey...</p>
              </div>
            ) : barcodeJourney.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                No journey data found
              </div>
            ) : (
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {barcodeJourney.map((entry, index) => (
                  <div
                    key={entry.id}
                    style={{
                      position: 'relative',
                      paddingLeft: '2.5rem',
                      paddingBottom: '1.5rem'
                    }}
                  >
                    {/* Timeline dot */}
                    <div style={{
                      position: 'absolute',
                      left: '0.5rem',
                      top: '0',
                      width: '1rem',
                      height: '1rem',
                      borderRadius: '50%',
                      backgroundColor: STATUS_COLORS[entry.status] || '#6b7280',
                      border: '2px solid var(--bg-primary)',
                      zIndex: 2
                    }} />

                    {/* Timeline line */}
                    {index < barcodeJourney.length - 1 && (
                      <div style={{
                        position: 'absolute',
                        left: '0.9375rem',
                        top: '1rem',
                        bottom: '0',
                        width: '2px',
                        backgroundColor: 'var(--border-color)'
                      }} />
                    )}

                    {/* Content */}
                    <div style={{
                      backgroundColor: 'var(--bg-primary)',
                      padding: '1rem',
                      borderRadius: '0.5rem',
                      border: '1px solid var(--border-color)'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '0.5rem'
                      }}>
                        <span style={{
                          fontSize: '0.9375rem',
                          fontWeight: '600',
                          color: 'var(--text-primary)'
                        }}>
                          {entry.stations?.name || 'Unknown Station'}
                        </span>
                        <span className={`users-badge ${entry.status === 'GOOD' ? 'users-badge-active' : entry.status === 'REJECT' ? 'users-badge-inactive' : 'users-badge-operator'}`}
                          style={{ fontSize: '0.75rem' }}>
                          {entry.status}
                        </span>
                      </div>
                      <div style={{
                        fontSize: '0.8125rem',
                        color: 'var(--text-secondary)'
                      }}>
                        {new Date(entry.created_at).toLocaleString()}
                      </div>
                      {entry.data?.explanation && (
                        <div style={{
                          marginTop: '0.5rem',
                          fontSize: '0.875rem',
                          color: 'var(--text-secondary)',
                          fontStyle: 'italic'
                        }}>
                          {entry.data.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
