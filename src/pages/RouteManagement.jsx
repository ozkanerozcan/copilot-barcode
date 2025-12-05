import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNotification } from '../contexts/NotificationContext'
import { useConfirm } from '../contexts/ConfirmDialogContext'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../config/supabase'
import {
    Edit,
    Trash2,
    Search,
    MapPin,
    Plus,
    Route as RouteIcon,
    CheckCircle,
    XCircle,
    ChevronUp,
    ChevronDown,
    ArrowUpDown
} from 'lucide-react'

const RouteManagement = () => {
    const { t } = useTranslation()
    const { showSuccess, showError } = useNotification()
    const { confirm } = useConfirm()
    const { profile } = useAuth()
    const [routes, setRoutes] = useState([])
    const [stations, setStations] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedRoute, setSelectedRoute] = useState(null)
    const [editingRouteName, setEditingRouteName] = useState('')
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [newRouteName, setNewRouteName] = useState('')
    const [selectedStationToAdd, setSelectedStationToAdd] = useState('')

    useEffect(() => {
        fetchRoutes()
        fetchStations()
    }, [])

    const fetchRoutes = async () => {
        try {
            // Fetch routes
            const { data: routesData, error: routesError } = await supabase
                .from('routes')
                .select('*')
                .order('created_at', { ascending: false })

            if (routesError) throw routesError

            // Fetch route steps with station information
            const { data: stepsData, error: stepsError } = await supabase
                .from('route_steps')
                .select(`
          id,
          route_id,
          station_id,
          step_order,
          stations(id, name)
        `)
                .order('step_order', { ascending: true })

            if (stepsError) throw stepsError

            // Process routes with their stations
            const processedRoutes = (routesData || []).map(route => {
                const routeSteps = (stepsData || [])
                    .filter(step => step.route_id === route.id)
                    .sort((a, b) => a.step_order - b.step_order)

                return {
                    ...route,
                    steps: routeSteps,
                    stationCount: routeSteps.length
                }
            })

            setRoutes(processedRoutes)
        } catch (error) {
            console.error('Error fetching routes:', error)
            showError(error.message)
        } finally {
            setLoading(false)
        }
    }

    const fetchStations = async () => {
        try {
            const { data, error } = await supabase
                .from('stations')
                .select('*')
                .order('name', { ascending: true })

            if (error) throw error
            setStations(data || [])
        } catch (error) {
            console.error('Error fetching stations:', error)
        }
    }

    const handleCreate = async () => {
        if (!newRouteName.trim()) {
            showError(t('routes.nameRequired'))
            return
        }

        if (newRouteName.trim().length < 2) {
            showError(t('routes.nameTooShort'))
            return
        }

        if (newRouteName.trim().length > 100) {
            showError(t('routes.nameTooLong'))
            return
        }

        try {
            const { error } = await supabase
                .from('routes')
                .insert([{ name: newRouteName.trim(), is_active: false }])

            if (error) {
                if (error.message.includes('unique')) {
                    showError(t('routes.nameAlreadyExists'))
                } else {
                    throw error
                }
                return
            }

            fetchRoutes()
            setNewRouteName('')
            setIsCreateModalOpen(false)
            showSuccess(t('routes.routeCreated'))
        } catch (error) {
            console.error('Error creating route:', error)
            showError(error.message)
        }
    }

    const handleEdit = (route) => {
        setSelectedRoute(route)
        setEditingRouteName(route.name)
        setIsEditModalOpen(true)
    }

    const handleUpdate = async () => {
        if (!editingRouteName.trim()) {
            showError(t('routes.nameRequired'))
            return
        }

        if (editingRouteName.trim().length < 2) {
            showError(t('routes.nameTooShort'))
            return
        }

        if (editingRouteName.trim().length > 100) {
            showError(t('routes.nameTooLong'))
            return
        }

        try {
            const { error } = await supabase
                .from('routes')
                .update({ name: editingRouteName.trim() })
                .eq('id', selectedRoute.id)

            if (error) {
                if (error.message.includes('unique')) {
                    showError(t('routes.nameAlreadyExists'))
                } else {
                    throw error
                }
                return
            }

            fetchRoutes()
            setIsEditModalOpen(false)
            setSelectedRoute(null)
            showSuccess(t('routes.routeUpdated'))
        } catch (error) {
            console.error('Error updating route:', error)
            showError(error.message)
        }
    }

    const handleDelete = async (route) => {
        if (route.is_active) {
            showError(t('routes.cannotDeleteActive'))
            return
        }

        const confirmed = await confirm({
            title: t('routes.deleteRoute'),
            message: t('routes.deleteConfirm'),
            confirmText: t('common.delete'),
            cancelText: t('common.cancel'),
            type: 'danger'
        })

        if (!confirmed) return

        try {
            const { error } = await supabase
                .from('routes')
                .delete()
                .eq('id', route.id)

            if (error) throw error

            fetchRoutes()
            showSuccess(t('routes.routeDeleted'))
        } catch (error) {
            console.error('Error deleting route:', error)
            showError(error.message)
        }
    }

    const handleToggleActive = async (route) => {
        try {
            if (!route.is_active) {
                // Deactivate all other routes first
                await supabase
                    .from('routes')
                    .update({ is_active: false })
                    .neq('id', route.id)
            }

            // Toggle the selected route
            const { error } = await supabase
                .from('routes')
                .update({ is_active: !route.is_active })
                .eq('id', route.id)

            if (error) throw error

            fetchRoutes()
            showSuccess(route.is_active ? t('routes.routeDeactivated') : t('routes.routeActivated'))
        } catch (error) {
            console.error('Error toggling route active status:', error)
            showError(error.message)
        }
    }

    const handleAddStation = async (routeId) => {
        if (!selectedStationToAdd) {
            showError(t('routes.selectStation'))
            return
        }

        try {
            const route = routes.find(r => r.id === routeId)
            const maxOrder = route.steps.length > 0
                ? Math.max(...route.steps.map(s => s.step_order))
                : -1

            const { error } = await supabase
                .from('route_steps')
                .insert([{
                    route_id: routeId,
                    station_id: selectedStationToAdd,
                    step_order: maxOrder + 1
                }])

            if (error) throw error

            fetchRoutes()
            setSelectedStationToAdd('')
            showSuccess(t('routes.stationAdded'))
        } catch (error) {
            console.error('Error adding station:', error)
            showError(error.message)
        }
    }

    const handleRemoveStation = async (stepId, routeId) => {
        const confirmed = await confirm({
            title: t('routes.removeStation'),
            message: t('routes.removeStationConfirm'),
            confirmText: t('common.delete'),
            cancelText: t('common.cancel'),
            type: 'danger'
        })

        if (!confirmed) return

        try {
            const { error } = await supabase
                .from('route_steps')
                .delete()
                .eq('id', stepId)

            if (error) throw error

            // Reorder remaining steps
            const route = routes.find(r => r.id === routeId)
            const remainingSteps = route.steps
                .filter(s => s.id !== stepId)
                .sort((a, b) => a.step_order - b.step_order)

            for (let i = 0; i < remainingSteps.length; i++) {
                await supabase
                    .from('route_steps')
                    .update({ step_order: i })
                    .eq('id', remainingSteps[i].id)
            }

            fetchRoutes()
            showSuccess(t('routes.stationRemoved'))
        } catch (error) {
            console.error('Error removing station:', error)
            showError(error.message)
        }
    }

    const handleMoveStation = async (routeId, stepId, direction) => {
        try {
            const route = routes.find(r => r.id === routeId)
            const currentIndex = route.steps.findIndex(s => s.id === stepId)

            if (direction === 'up' && currentIndex === 0) return
            if (direction === 'down' && currentIndex === route.steps.length - 1) return

            const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1
            const currentStep = route.steps[currentIndex]
            const swapStep = route.steps[newIndex]

            const currentOrder = currentStep.step_order
            const swapOrder = swapStep.step_order

            // 1. Set current step to temporary order (-1) to avoid unique constraint violation
            const { error: error1 } = await supabase
                .from('route_steps')
                .update({ step_order: -1 })
                .eq('id', currentStep.id)
            if (error1) throw error1

            // 2. Set swap step to current step's original order
            const { error: error2 } = await supabase
                .from('route_steps')
                .update({ step_order: currentOrder })
                .eq('id', swapStep.id)
            if (error2) throw error2

            // 3. Set current step to swap step's original order
            const { error: error3 } = await supabase
                .from('route_steps')
                .update({ step_order: swapOrder })
                .eq('id', currentStep.id)
            if (error3) throw error3

            fetchRoutes()
            showSuccess(t('routes.orderUpdated'))
        } catch (error) {
            console.error('Error moving station:', error)
            showError(error.message)
        }
    }

    const filteredRoutes = routes.filter(route => {
        const searchLower = searchTerm.toLowerCase()
        const matchesName = route.name?.toLowerCase().includes(searchLower)
        const matchesStations = route.steps?.some(step =>
            step.stations?.name?.toLowerCase().includes(searchLower)
        )
        return matchesName || matchesStations
    })

    const stats = {
        total: routes.length,
        active: routes.filter(r => r.is_active).length,
        withStations: routes.filter(r => r.stationCount > 0).length,
        empty: routes.filter(r => r.stationCount === 0).length
    }

    if (loading) {
        return (
            <div className="users-loading">
                <div className="spinner"></div>
                <p>{t('common.loading')}</p>
            </div>
        )
    }

    return (
        <div className="users-container">
            {/* Header Section */}
            <div className="users-header">
                <div className="users-header-content">
                    <div className="users-title-section">
                        <div className="users-title-icon">
                            <RouteIcon size={32} />
                        </div>
                        <div>
                            <h1 className="users-title">{t('routes.title')}</h1>
                            <p className="users-subtitle">{t('routes.subtitle')}</p>
                        </div>
                    </div>
                    {(profile?.role === 'admin' || profile?.role === 'supervisor') && (
                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="users-add-btn"
                        >
                            <Plus size={20} />
                            {t('routes.createRoute')}
                        </button>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <div className="users-stats">
                <div className="users-stat-card users-stat-total">
                    <div className="users-stat-icon">
                        <RouteIcon size={24} />
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">{t('routes.totalRoutes')}</p>
                        <p className="users-stat-value">{stats.total}</p>
                    </div>
                </div>
                <div className="users-stat-card users-stat-admins">
                    <div className="users-stat-icon">
                        <CheckCircle size={24} />
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">{t('routes.activeRoutes')}</p>
                        <p className="users-stat-value">{stats.active}</p>
                    </div>
                </div>
                <div className="users-stat-card users-stat-supervisors">
                    <div className="users-stat-icon">
                        <MapPin size={24} />
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">{t('routes.routesWithStations')}</p>
                        <p className="users-stat-value">{stats.withStations}</p>
                    </div>
                </div>
                <div className="users-stat-card users-stat-operators">
                    <div className="users-stat-icon">
                        <XCircle size={24} />
                    </div>
                    <div className="users-stat-content">
                        <p className="users-stat-label">{t('routes.emptyRoutes')}</p>
                        <p className="users-stat-value">{stats.empty}</p>
                    </div>
                </div>
            </div>

            {/* Routes Table */}
            <div className="users-table-container">
                <div style={{ padding: '1.5rem', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{
                        fontSize: '1.125rem',
                        fontWeight: '700',
                        color: 'var(--text-primary)',
                        margin: 0
                    }}>
                        {t('routes.title')} ({routes.length})
                    </h3>
                    <div className="users-search-wrapper" style={{ maxWidth: '300px' }}>
                        <Search className="users-search-icon" size={20} />
                        <input
                            type="text"
                            placeholder={t('routes.searchPlaceholder')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="users-search-input"
                        />
                    </div>
                </div>
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>{t('routes.routeName')}</th>
                            <th>{t('routes.stationsCount')}</th>
                            <th>{t('users.status')}</th>
                            <th>{t('stations.created')}</th>
                            {(profile?.role === 'admin' || profile?.role === 'supervisor') && (
                                <th className="users-table-actions-header">{t('common.actions')}</th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRoutes.length === 0 ? (
                            <tr>
                                <td colSpan={(profile?.role === 'admin' || profile?.role === 'supervisor') ? 5 : 4} className="users-table-empty">
                                    <RouteIcon size={48} className="users-table-empty-icon" />
                                    <p>{t('routes.noRoutes')}</p>
                                </td>
                            </tr>
                        ) : (
                            filteredRoutes.map((route) => (
                                <>
                                    <tr key={route.id} className="users-table-row">
                                        <td>
                                            <div className="users-table-user">
                                                <div className="users-table-avatar">
                                                    <MapPin size={20} />
                                                </div>
                                                <span
                                                    className="users-table-username"
                                                    style={{ cursor: 'pointer', fontWeight: route.is_active ? '700' : '500' }}
                                                    onClick={() => setSelectedRoute(selectedRoute?.id === route.id ? null : route)}
                                                >
                                                    {route.name}
                                                    {route.is_active && ' ⭐'}
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="users-badge users-badge-operator">
                                                {route.stationCount} {t('routes.stationsCount')}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                onClick={() => handleToggleActive(route)}
                                                className={`users-badge ${route.is_active ? 'users-badge-active' : 'users-badge-inactive'}`}
                                                style={{ cursor: 'pointer', border: 'none', background: 'transparent', padding: '0.25rem 0.75rem' }}
                                            >
                                                {route.is_active ? (
                                                    <>
                                                        <CheckCircle size={14} />
                                                        <span>{t('routes.active')}</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <XCircle size={14} />
                                                        <span>{t('routes.inactive')}</span>
                                                    </>
                                                )}
                                            </button>
                                        </td>
                                        <td className="users-table-fullname">
                                            {new Date(route.created_at).toLocaleDateString()}
                                        </td>
                                        {(profile?.role === 'admin' || profile?.role === 'supervisor') && (
                                            <td>
                                                <div className="users-table-actions">
                                                    <button
                                                        onClick={() => handleEdit(route)}
                                                        className="users-action-btn users-action-edit"
                                                        title={t('common.edit')}
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(route)}
                                                        className={`users-action-btn users-action-delete ${route.is_active ? 'disabled' : ''}`}
                                                        title={route.is_active ? t('routes.cannotDeleteActive') : t('common.delete')}
                                                        disabled={route.is_active}
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                    {/* Expanded Station Sequence Panel */}
                                    {selectedRoute?.id === route.id && (
                                        <tr>
                                            <td colSpan={(profile?.role === 'admin' || profile?.role === 'supervisor') ? 5 : 4} style={{ backgroundColor: 'var(--bg-secondary)', padding: '1.5rem' }}>
                                                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                                                    <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem', fontWeight: '600' }}>
                                                        <ArrowUpDown size={20} style={{ display: 'inline', marginRight: '0.5rem' }} />
                                                        {t('routes.stationSequence')}
                                                    </h3>

                                                    {route.steps.length === 0 ? (
                                                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                                            <MapPin size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                                                            <p>{t('routes.noStations')}</p>
                                                        </div>
                                                    ) : (
                                                        <div style={{ marginBottom: '1.5rem' }}>
                                                            {route.steps.map((step, index) => (
                                                                <div
                                                                    key={step.id}
                                                                    style={{
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        padding: '0.75rem 1rem',
                                                                        marginBottom: '0.5rem',
                                                                        backgroundColor: 'var(--bg-primary)',
                                                                        borderRadius: '0.5rem',
                                                                        border: '1px solid var(--border-color)'
                                                                    }}
                                                                >
                                                                    <span style={{ fontWeight: '700', fontSize: '1.25rem', color: 'var(--color-primary)', marginRight: '1rem', minWidth: '2rem' }}>
                                                                        {index + 1}.
                                                                    </span>
                                                                    <MapPin size={16} style={{ marginRight: '0.5rem', color: 'var(--text-secondary)' }} />
                                                                    <span style={{ flex: 1, fontWeight: '500' }}>
                                                                        {step.stations?.name || 'Unknown Station'}
                                                                    </span>
                                                                    {(profile?.role === 'admin' || profile?.role === 'supervisor') && (
                                                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                                            <button
                                                                                onClick={() => handleMoveStation(route.id, step.id, 'up')}
                                                                                disabled={index === 0}
                                                                                className="users-action-btn users-action-edit"
                                                                                style={{ opacity: index === 0 ? 0.3 : 1, cursor: index === 0 ? 'not-allowed' : 'pointer' }}
                                                                                title={t('routes.moveUp')}
                                                                            >
                                                                                <ChevronUp size={16} />
                                                                            </button>
                                                                            <button
                                                                                onClick={() => handleMoveStation(route.id, step.id, 'down')}
                                                                                disabled={index === route.steps.length - 1}
                                                                                className="users-action-btn users-action-edit"
                                                                                style={{ opacity: index === route.steps.length - 1 ? 0.3 : 1, cursor: index === route.steps.length - 1 ? 'not-allowed' : 'pointer' }}
                                                                                title={t('routes.moveDown')}
                                                                            >
                                                                                <ChevronDown size={16} />
                                                                            </button>
                                                                            <button
                                                                                onClick={() => handleRemoveStation(step.id, route.id)}
                                                                                className="users-action-btn users-action-delete"
                                                                                title={t('routes.removeStation')}
                                                                            >
                                                                                <Trash2 size={16} />
                                                                            </button>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {(profile?.role === 'admin' || profile?.role === 'supervisor') && (
                                                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
                                                            <div style={{ flex: 1 }}>
                                                                <label className="label">{t('routes.addStation')}</label>
                                                                <select
                                                                    className="select"
                                                                    value={selectedStationToAdd}
                                                                    onChange={(e) => setSelectedStationToAdd(e.target.value)}
                                                                >
                                                                    <option value="">{t('routes.selectStation')}</option>
                                                                    {stations
                                                                        .filter(station => !route.steps.some(step => step.station_id === station.id))
                                                                        .map(station => (
                                                                            <option key={station.id} value={station.id}>
                                                                                {station.name}
                                                                            </option>
                                                                        ))}
                                                                </select>
                                                            </div>
                                                            <button
                                                                onClick={() => handleAddStation(route.id)}
                                                                className="btn btn-primary"
                                                                disabled={!selectedStationToAdd}
                                                            >
                                                                <Plus size={18} />
                                                                {t('routes.addStation')}
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create Route Modal */}
            {isCreateModalOpen && (
                <div className="modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>
                            {t('routes.createRoute')}
                        </h2>
                        <div className="form-group">
                            <label className="label">{t('routes.routeName')}</label>
                            <input
                                type="text"
                                className="input"
                                value={newRouteName}
                                onChange={(e) => setNewRouteName(e.target.value)}
                                placeholder={t('routes.routeName')}
                                autoFocus
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                            <button
                                onClick={handleCreate}
                                className="btn btn-primary"
                                style={{ flex: 1 }}
                            >
                                {t('common.create')}
                            </button>
                            <button
                                onClick={() => {
                                    setIsCreateModalOpen(false)
                                    setNewRouteName('')
                                }}
                                className="btn btn-secondary"
                                style={{ flex: 1 }}
                            >
                                {t('common.cancel')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Route Modal */}
            {isEditModalOpen && (
                <div className="modal-overlay" onClick={() => setIsEditModalOpen(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>
                            {t('routes.editRoute')}
                        </h2>
                        <div className="form-group">
                            <label className="label">{t('routes.routeName')}</label>
                            <input
                                type="text"
                                className="input"
                                value={editingRouteName}
                                onChange={(e) => setEditingRouteName(e.target.value)}
                                placeholder={t('routes.routeName')}
                                autoFocus
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                            <button
                                onClick={handleUpdate}
                                className="btn btn-primary"
                                style={{ flex: 1 }}
                            >
                                {t('common.update')}
                            </button>
                            <button
                                onClick={() => {
                                    setIsEditModalOpen(false)
                                    setSelectedRoute(null)
                                    setEditingRouteName('')
                                }}
                                className="btn btn-secondary"
                                style={{ flex: 1 }}
                            >
                                {t('common.cancel')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default RouteManagement
