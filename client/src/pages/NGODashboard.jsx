import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from '../api/axios';

export default function NGODashboard() {
    const navigate = useNavigate();
    const [ngo, setNGO] = useState(null);
    const [rescues, setRescues] = useState({
        pending: [],
        active: [],
        completed: []
    });
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, active, completed

    useEffect(() => {
        // Check if NGO is authenticated
        const storedNGO = localStorage.getItem('ngo');
        const ngoToken = localStorage.getItem('ngoToken');

        console.log('🔐 NGODashboard: Checking auth', {
            storedNGO: !!storedNGO,
            ngoToken: !!ngoToken
        });

        if (!storedNGO || !ngoToken) {
            console.log('❌ NGODashboard: Not authenticated, redirecting to /ngo/login');
            navigate('/ngo/login', { replace: true });
            return;
        }

        fetchNGOData();
        const interval = setInterval(fetchNGOData, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchNGOData = async () => {
        try {
            // Fetch NGO profile
            const ngoRes = await axios.get('/ngo/me');
            setNGO(ngoRes.data);

            // Fetch nearby rescues
            const rescuesRes = await axios.get('/rescue-requests/ngo/nearby');

            // Categorize rescues
            const categorized = {
                pending: rescuesRes.data.filter(r => r.status === 'PENDING' || r.status === 'ASSIGNED'),
                active: rescuesRes.data.filter(r => r.status === 'ACCEPTED' || r.status === 'IN_PROGRESS'),
                completed: rescuesRes.data.filter(r => r.status === 'COMPLETED')
            };

            setRescues(categorized);
            setLoading(false);
        } catch (err) {
            console.error('❌ Error fetching NGO data:', err.response?.status, err.message);
            if (err.response?.status === 401) {
                console.log('❌ NGO Dashboard: Got 401, clearing auth and redirecting to /ngo/login');
                localStorage.removeItem('ngoToken');
                localStorage.removeItem('ngo');
                navigate('/ngo/login', { replace: true });
            }
            setLoading(false);
        }
    };

    const updateNGOStatus = async (status) => {
        try {
            await axios.put('/ngo/me/status', { status });
            setNGO(prev => ({ ...prev, status }));
            toast.success(`Status changed to ${status}`);
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    const acceptRescue = async (rescueId) => {
        try {
            const toastId = toast.loading('Accepting rescue...');
            await axios.post(`/rescue-requests/${rescueId}/accept`);
            toast.dismiss(toastId);
            toast.success('Rescue accepted!');
            fetchNGOData();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to accept rescue');
        }
    };

    const rejectRescue = async (rescueId) => {
        const reason = window.prompt('Why are you rejecting this rescue?');
        if (!reason) return;

        try {
            const toastId = toast.loading('Rejecting rescue...');
            await axios.post(`/rescue-requests/${rescueId}/reject`, { reason });
            toast.dismiss(toastId);
            toast.success('Rescue rejected');
            fetchNGOData();
        } catch (err) {
            toast.error('Failed to reject rescue');
        }
    };

    if (loading || !ngo) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading NGO Dashboard...</div>;
    }

    const allRescues = [...rescues.pending, ...rescues.active, ...rescues.completed];
    const filtered = filter === 'all' ? allRescues : rescues[filter] || [];

    return (
        <div className="ngo-dashboard">
            <header className="ngo-header">
                <div className="header-content">
                    <h1>🚑 {ngo.name}</h1>
                    <p className="header-sub">NGO Rescue Management Dashboard</p>
                </div>
                <div className="header-actions">
                    <div className="status-selector">
                        <label>Your Status:</label>
                        <select value={ngo.status} onChange={(e) => updateNGOStatus(e.target.value)}>
                            <option value="offline">⚪ Offline</option>
                            <option value="online">🟢 Online</option>
                            <option value="on_rescue">🚗 On Rescue</option>
                        </select>
                    </div>
                    <button onClick={() => navigate('/ngo/profile')} className="btn-profile">
                        👤 Profile
                    </button>
                </div>
            </header>

            {/* Quick Stats */}
            <div className="quick-stats">
                <div className="stat">
                    <div className="stat-value">{rescues.pending.length}</div>
                    <div className="stat-label">Pending Requests</div>
                </div>
                <div className="stat">
                    <div className="stat-value">{rescues.active.length}</div>
                    <div className="stat-label">Active Rescues</div>
                </div>
                <div className="stat">
                    <div className="stat-value">{rescues.completed.length}</div>
                    <div className="stat-label">Completed</div>
                </div>
                <div className="stat">
                    <div className="stat-value">{ngo.averageRating?.toFixed(1)}/5</div>
                    <div className="stat-label">Rating</div>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="filter-tabs">
                <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
                    All ({allRescues.length})
                </button>
                <button className={`tab ${filter === 'pending' ? 'active' : ''}`} onClick={() => setFilter('pending')}>
                    Pending 🔔 ({rescues.pending.length})
                </button>
                <button className={`tab ${filter === 'active' ? 'active' : ''}`} onClick={() => setFilter('active')}>
                    Active 🚗 ({rescues.active.length})
                </button>
                <button className={`tab ${filter === 'completed' ? 'active' : ''}`} onClick={() => setFilter('completed')}>
                    Completed ✓ ({rescues.completed.length})
                </button>
            </div>

            {/* Rescues List */}
            <div className="rescues-list">
                {filtered.length === 0 ? (
                    <div className="empty-state">
                        <p>No rescue requests to display</p>
                    </div>
                ) : (
                    filtered.map(rescue => (
                        <div key={rescue._id} className="rescue-card">
                            <div className="card-header">
                                <div className="animal-info">
                                    <span className="animal-type">🐾 {rescue.animalType.toUpperCase()}</span>
                                    <span className="severity" style={{
                                        color: rescue.healthSeverity === 'CRITICAL' ? '#dc2626' : rescue.healthSeverity === 'SERIOUS' ? '#ea580c' : '#eab308'
                                    }}>
                                        {rescue.healthSeverity}
                                    </span>
                                </div>
                                <span className={`status-badge ${rescue.status.toLowerCase()}`}>
                                    {rescue.status}
                                </span>
                            </div>

                            <div className="card-content">
                                <div className="content-row">
                                    <span className="label">📍 Location:</span>
                                    <span className="value">{rescue.reporterLocation?.address}</span>
                                </div>
                                <div className="content-row">
                                    <span className="label">📞 Caller:</span>
                                    <span className="value">
                                        {rescue.reportedBy?.name} - {rescue.reporterPhone}
                                    </span>
                                </div>
                                <div className="content-row">
                                    <span className="label">📏 Distance:</span>
                                    <span className="value">{rescue.distance?.toFixed(1) || '-'} km</span>
                                </div>
                                <div className="content-row">
                                    <span className="label">🏥 Health:</span>
                                    <span className="value">{rescue.healthDetails?.join(', ') || '-'}</span>
                                </div>
                                {rescue.animalDescription && (
                                    <div className="content-row">
                                        <span className="label">📝 Description:</span>
                                        <span className="value">{rescue.animalDescription}</span>
                                    </div>
                                )}
                            </div>

                            <div className="card-actions">
                                {(rescue.status === 'PENDING' || rescue.status === 'ASSIGNED') && (
                                    <>
                                        <button onClick={() => acceptRescue(rescue._id)} className="btn-accept">
                                            ✓ Accept
                                        </button>
                                        <button onClick={() => rejectRescue(rescue._id)} className="btn-reject">
                                            ✕ Reject
                                        </button>
                                    </>
                                )}

                                {(rescue.status === 'ACCEPTED' || rescue.status === 'IN_PROGRESS') && (
                                    <>
                                        <button onClick={() => navigate(`/ngo/rescue/${rescue._id}`)} className="btn-view">
                                            📋 View Details
                                        </button>
                                        <button onClick={() => navigate(`/ngo/rescue/${rescue._id}/active`)} className="btn-update">
                                            📸 Add Update
                                        </button>
                                    </>
                                )}

                                {rescue.status === 'COMPLETED' && (
                                    <button onClick={() => navigate(`/ngo/rescue/${rescue._id}`)} className="btn-view">
                                        📊 View Stats
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            <style jsx>{`
                .ngo-dashboard {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f3f4f6 0%, #ffffff 100%);
                }

                .ngo-header {
                    background: linear-gradient(135deg, #0d9488 0%, #0a8070 100%);
                    color: white;
                    padding: 2rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .header-content h1 {
                    margin: 0;
                    font-size: 1.8rem;
                }

                .header-sub {
                    margin: 0.5rem 0 0 0;
                    opacity: 0.9;
                    font-size: 0.95rem;
                }

                .header-actions {
                    display: flex;
                    gap: 1rem;
                    align-items: center;
                }

                .status-selector {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    background: rgba(255, 255, 255, 0.2);
                    padding: 0.75rem 1rem;
                    border-radius: 8px;
                }

                .status-selector label {
                    font-weight: 600;
                    font-size: 0.9rem;
                }

                .status-selector select {
                    background: white;
                    color: #1f2937;
                    border: none;
                    padding: 0.5rem 0.75rem;
                    border-radius: 6px;
                    cursor: pointer;
                    font-weight: 600;
                }

                .btn-profile {
                    background: rgba(255, 255, 255, 0.2);
                    color: white;
                    border: 2px solid white;
                    padding: 0.75rem 1.5rem;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.2s ease;
                }

                .btn-profile:hover {
                    background: white;
                    color: #0d9488;
                }

                .quick-stats {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
                    gap: 1rem;
                    padding: 2rem;
                    max-width: 1200px;
                    margin: 0 auto;
                }

                .stat {
                    background: white;
                    border-radius: 12px;
                    padding: 1.5rem;
                    text-align: center;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
                }

                .stat-value {
                    font-size: 2rem;
                    font-weight: 800;
                    color: #0d9488;
                }

                .stat-label {
                    font-size: 0.9rem;
                    color: #6b7280;
                    margin-top: 0.5rem;
                }

                .filter-tabs {
                    display: flex;
                    gap: 1rem;
                    padding: 0 2rem;
                    max-width: 1200px;
                    margin: 0 auto;
                    overflow-x: auto;
                }

                .tab {
                    padding: 0.75rem 1.5rem;
                    background: white;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                    white-space: nowrap;
                    transition: all 0.2s ease;
                }

                .tab:hover {
                    border-color: #0d9488;
                    background: #f0fdfa;
                }

                .tab.active {
                    background: #0d9488;
                    color: white;
                    border-color: #0d9488;
                }

                .rescues-list {
                    padding: 2rem;
                    max-width: 1200px;
                    margin: 0 auto;
                }

                .empty-state {
                    text-align: center;
                    padding: 3rem;
                    background: white;
                    border-radius: 12px;
                    color: #9ca3af;
                }

                .rescue-card {
                    background: white;
                    border-radius: 12px;
                    margin-bottom: 1.5rem;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
                    border: 2px solid transparent;
                    transition: all 0.3s ease;
                }

                .rescue-card:hover {
                    border-color: #0d9488;
                    box-shadow: 0 12px 24px rgba(13, 148, 136, 0.1);
                }

                .card-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1.5rem;
                    border-bottom: 1px solid #f3f4f6;
                }

                .animal-info {
                    display: flex;
                    gap: 1rem;
                    align-items: center;
                }

                .animal-type {
                    font-weight: 700;
                    font-size: 1.1rem;
                    color: #1f2937;
                }

                .severity {
                    font-weight: 600;
                    padding: 0.4rem 0.75rem;
                    border-radius: 6px;
                    background: #fef3c7;
                    font-size: 0.9rem;
                }

                .status-badge {
                    padding: 0.5rem 1rem;
                    border-radius: 8px;
                    font-size: 0.85rem;
                    font-weight: 600;
                    background: #f3f4f6;
                    color: #374151;
                }

                .status-badge.pending {
                    background: #fef08a;
                    color: #854d0e;
                }

                .status-badge.assigned {
                    background: #dbeafe;
                    color: #1e40af;
                }

                .status-badge.accepted {
                    background: #bfdbfe;
                    color: #1e40af;
                }

                .status-badge.in_progress {
                    background: #fbbf24;
                    color: #92400e;
                }

                .status-badge.completed {
                    background: #d1fae5;
                    color: #065f46;
                }

                .card-content {
                    padding: 1.5rem;
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .content-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    font-size: 0.95rem;
                }

                .label {
                    font-weight: 600;
                    color: #374151;
                    min-width: 120px;
                }

                .value {
                    color: #6b7280;
                    flex: 1;
                    text-align: right;
                }

                .card-actions {
                    display: flex;
                    gap: 1rem;
                    padding: 1.5rem;
                    border-top: 1px solid #f3f4f6;
                    flex-wrap: wrap;
                }

                button {
                    flex: 1;
                    min-width: 140px;
                    padding: 0.75rem 1rem;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.2s ease;
                    font-size: 0.9rem;
                }

                .btn-accept {
                    background: #16a34a;
                    color: white;
                }

                .btn-accept:hover {
                    background: #15803d;
                }

                .btn-reject {
                    background: #ef4444;
                    color: white;
                }

                .btn-reject:hover {
                    background: #dc2626;
                }

                .btn-view {
                    background: #0d9488;
                    color: white;
                }

                .btn-view:hover {
                    background: #0a8070;
                }

                .btn-update {
                    background: #f59e0b;
                    color: white;
                }

                .btn-update:hover {
                    background: #d97706;
                }

                @media (max-width: 768px) {
                    .ngo-header {
                        flex-direction: column;
                        gap: 1rem;
                        align-items: flex-start;
                    }

                    .header-actions {
                        width: 100%;
                        flex-direction: column;
                    }

                    .card-content {
                        font-size: 0.85rem;
                    }

                    .content-row {
                        flex-direction: column;
                        gap: 0.25rem;
                    }

                    .value {
                        text-align: left;
                    }
                }
            `}</style>
        </div>
    );
}
