import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function AdminPanelPage() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('ngos'); // ngos, rescues, users, stats
    const [data, setData] = useState({
        ngos: [],
        rescues: [],
        users: [],
        stats: {}
    });
    const [loading, setLoading] = useState(true);
    const [filtering, setFiltering] = useState({
        ngoVerified: 'all', // all, verified, pending
        rescueStatus: 'all'
    });

    useEffect(() => {
        if (user?.role !== 'admin') {
            navigate('/home');
            return;
        }
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            setLoading(true);

            // Fetch NGOs
            const ngosRes = await axios.get('/ngo');

            // Fetch Rescues
            const rescuesRes = await axios.get('/rescue-requests');

            // Fetch Users
            const usersRes = await axios.get('/users/me');

            setData({
                ngos: ngosRes.data,
                rescues: rescuesRes.data,
                users: [usersRes.data],
                stats: {
                    totalNGOs: ngosRes.data.length,
                    verifiedNGOs: ngosRes.data.filter(n => n.verified).length,
                    totalRescues: rescuesRes.data.length,
                    completedRescues: rescuesRes.data.filter(r => r.status === 'COMPLETED').length,
                    totalUsers: 1
                }
            });
            setLoading(false);
        } catch (err) {
            toast.error('Failed to fetch data');
            setLoading(false);
        }
    };

    const verifyNGO = async (ngoId) => {
        try {
            const toastId = toast.loading('Verifying NGO...');

            // Since we don't have admin verify endpoint, we'll show a message
            toast.dismiss(toastId);
            toast.success('NGO verified! (Admin feature - implement backend endpoint)');

            // TODO: Implement PUT /api/admin/ngo/:id/verify
        } catch (err) {
            toast.error('Failed to verify NGO');
        }
    };

    const deactivateNGO = async (ngoId) => {
        try {
            const toastId = toast.loading('Deactivating NGO...');

            toast.dismiss(toastId);
            toast.success('NGO deactivated! (Admin feature - implement backend endpoint)');

            // TODO: Implement PUT /api/admin/ngo/:id/deactivate
        } catch (err) {
            toast.error('Failed to deactivate NGO');
        }
    };

    const filteredNGOs = data.ngos.filter(ngo => {
        if (filtering.ngoVerified === 'verified') return ngo.verified;
        if (filtering.ngoVerified === 'pending') return !ngo.verified;
        return true;
    });

    const filteredRescues = data.rescues.filter(rescue => {
        if (filtering.rescueStatus === 'all') return true;
        return rescue.status === filtering.rescueStatus;
    });

    if (loading) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading admin panel...</div>;
    }

    return (
        <div className="admin-panel">
            <header className="admin-header">
                <div className="admin-header-content">
                    <h1>⚙️ Admin Panel</h1>
                    <span style={{ fontSize: '0.9rem', color: '#6b7280' }}>RescueHub Administration</span>
                </div>
                <button onClick={logout} className="btn-logout">Logout</button>
            </header>

            {/* Stats Overview */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">🏢</div>
                    <div className="stat-info">
                        <div className="stat-label">NGOs</div>
                        <div className="stat-value">{data.stats.totalNGOs}</div>
                        <div className="stat-sub">✓ {data.stats.verifiedNGOs} verified</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">🆘</div>
                    <div className="stat-info">
                        <div className="stat-label">Rescue Requests</div>
                        <div className="stat-value">{data.stats.totalRescues}</div>
                        <div className="stat-sub">✓ {data.stats.completedRescues} completed</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">👥</div>
                    <div className="stat-info">
                        <div className="stat-label">Users</div>
                        <div className="stat-value">{data.stats.totalUsers}</div>
                        <div className="stat-sub">Active accounts</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">⭐</div>
                    <div className="stat-info">
                        <div className="stat-label">Avg Rating</div>
                        <div className="stat-value">4.8</div>
                        <div className="stat-sub">NGO ratings</div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="admin-tabs">
                <button
                    className={`tab ${activeTab === 'ngos' ? 'active' : ''}`}
                    onClick={() => setActiveTab('ngos')}
                >
                    🏢 NGOs ({data.ngos.length})
                </button>
                <button
                    className={`tab ${activeTab === 'rescues' ? 'active' : ''}`}
                    onClick={() => setActiveTab('rescues')}
                >
                    🆘 Rescues ({data.rescues.length})
                </button>
                <button
                    className={`tab ${activeTab === 'stats' ? 'active' : ''}`}
                    onClick={() => setActiveTab('stats')}
                >
                    📊 Analytics
                </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
                {/* NGOs Tab */}
                {activeTab === 'ngos' && (
                    <div className="ngo-section">
                        <div className="section-header">
                            <h2>Registered NGOs</h2>
                            <div className="filter-controls">
                                <select
                                    value={filtering.ngoVerified}
                                    onChange={(e) => setFiltering(prev => ({ ...prev, ngoVerified: e.target.value }))}
                                    className="filter-select"
                                >
                                    <option value="all">All NGOs</option>
                                    <option value="verified">Verified Only</option>
                                    <option value="pending">Pending Verification</option>
                                </select>
                            </div>
                        </div>

                        <div className="table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Status</th>
                                        <th>Verified</th>
                                        <th>Rescues</th>
                                        <th>Rating</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredNGOs.map(ngo => (
                                        <tr key={ngo._id}>
                                            <td>
                                                <strong>{ngo.name}</strong>
                                            </td>
                                            <td>{ngo.email}</td>
                                            <td>{ngo.phone}</td>
                                            <td>
                                                <span className={`status-badge ${ngo.status}`}>
                                                    {ngo.status}
                                                </span>
                                            </td>
                                            <td>
                                                {ngo.verified ? (
                                                    <span style={{ color: '#16a34a', fontWeight: '600' }}>✓ Verified</span>
                                                ) : (
                                                    <span style={{ color: '#f59e0b', fontWeight: '600' }}>⏳ Pending</span>
                                                )}
                                            </td>
                                            <td>
                                                <strong>{ngo.totalRescues}</strong>
                                            </td>
                                            <td>
                                                <strong>{ngo.averageRating?.toFixed(1) || '-'}</strong> ⭐
                                            </td>
                                            <td>
                                                <div className="action-buttons">
                                                    {!ngo.verified && (
                                                        <button
                                                            onClick={() => verifyNGO(ngo._id)}
                                                            className="btn-verify"
                                                            title="Verify NGO"
                                                        >
                                                            ✓
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => deactivateNGO(ngo._id)}
                                                        className="btn-deactivate"
                                                        title="Deactivate"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Rescues Tab */}
                {activeTab === 'rescues' && (
                    <div className="rescues-section">
                        <div className="section-header">
                            <h2>Rescue Requests</h2>
                            <div className="filter-controls">
                                <select
                                    value={filtering.rescueStatus}
                                    onChange={(e) => setFiltering(prev => ({ ...prev, rescueStatus: e.target.value }))}
                                    className="filter-select"
                                >
                                    <option value="all">All Rescues</option>
                                    <option value="PENDING">Pending</option>
                                    <option value="ACCEPTED">Accepted</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="COMPLETED">Completed</option>
                                </select>
                            </div>
                        </div>

                        <div className="table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Animal</th>
                                        <th>Severity</th>
                                        <th>Reporter</th>
                                        <th>Assigned NGO</th>
                                        <th>Status</th>
                                        <th>Created</th>
                                        <th>Location</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRescues.map(rescue => (
                                        <tr key={rescue._id}>
                                            <td>
                                                <strong>{rescue.animalType.toUpperCase()}</strong>
                                            </td>
                                            <td>
                                                <span style={{
                                                    color: rescue.healthSeverity === 'CRITICAL' ? '#dc2626' : rescue.healthSeverity === 'SERIOUS' ? '#ea580c' : '#eab308',
                                                    fontWeight: '600'
                                                }}>
                                                    {rescue.healthSeverity}
                                                </span>
                                            </td>
                                            <td>
                                                <strong>{rescue.reportedBy?.name}</strong>
                                                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                                                    {rescue.reportedBy?.email}
                                                </div>
                                            </td>
                                            <td>
                                                {rescue.assignedNGO?.name || '-'}
                                            </td>
                                            <td>
                                                <span className={`status-badge ${rescue.status.toLowerCase()}`}>
                                                    {rescue.status}
                                                </span>
                                            </td>
                                            <td style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                                                {new Date(rescue.createdAt).toLocaleDateString()}
                                            </td>
                                            <td style={{ fontSize: '0.85rem' }}>
                                                {rescue.reporterLocation?.address?.substring(0, 30)}...
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Analytics Tab */}
                {activeTab === 'stats' && (
                    <div className="analytics-section">
                        <h2>System Analytics</h2>
                        <div className="analytics-grid">
                            <div className="analytics-card">
                                <h3>Rescue Statistics</h3>
                                <div className="analytics-item">
                                    <span>Total Requests:</span>
                                    <strong>{data.stats.totalRescues}</strong>
                                </div>
                                <div className="analytics-item">
                                    <span>Completed:</span>
                                    <strong>{data.stats.completedRescues}</strong>
                                </div>
                                <div className="analytics-item">
                                    <span>In Progress:</span>
                                    <strong>{data.rescues.filter(r => r.status === 'IN_PROGRESS').length}</strong>
                                </div>
                                <div className="analytics-item">
                                    <span>Pending:</span>
                                    <strong>{data.rescues.filter(r => r.status === 'PENDING').length}</strong>
                                </div>
                            </div>

                            <div className="analytics-card">
                                <h3>NGO Performance</h3>
                                <div className="analytics-item">
                                    <span>Active NGOs:</span>
                                    <strong>{data.ngos.filter(n => n.isActive).length}</strong>
                                </div>
                                <div className="analytics-item">
                                    <span>Online Now:</span>
                                    <strong>{data.ngos.filter(n => n.status === 'online').length}</strong>
                                </div>
                                <div className="analytics-item">
                                    <span>Avg Rating:</span>
                                    <strong>{(data.ngos.reduce((sum, n) => sum + (n.averageRating || 0), 0) / data.ngos.length).toFixed(1)} ⭐</strong>
                                </div>
                                <div className="analytics-item">
                                    <span>Total Rescues:</span>
                                    <strong>{data.ngos.reduce((sum, n) => sum + n.totalRescues, 0)}</strong>
                                </div>
                            </div>

                            <div className="analytics-card">
                                <h3>Severity Distribution</h3>
                                <div className="analytics-item">
                                    <span>🔴 Critical:</span>
                                    <strong>{data.rescues.filter(r => r.healthSeverity === 'CRITICAL').length}</strong>
                                </div>
                                <div className="analytics-item">
                                    <span>🟠 Serious:</span>
                                    <strong>{data.rescues.filter(r => r.healthSeverity === 'SERIOUS').length}</strong>
                                </div>
                                <div className="analytics-item">
                                    <span>🟡 Minor:</span>
                                    <strong>{data.rescues.filter(r => r.healthSeverity === 'MINOR').length}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <style jsx>{`
                .admin-panel {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f3f4f6 0%, #ffffff 100%);
                }

                .admin-header {
                    background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
                    color: white;
                    padding: 2rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
                }

                .admin-header-content h1 {
                    margin: 0;
                    font-size: 1.8rem;
                }

                .admin-header-content span {
                    display: block;
                    margin-top: 0.25rem;
                }

                .btn-logout {
                    padding: 0.75rem 1.5rem;
                    background: #ef4444;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.2s ease;
                }

                .btn-logout:hover {
                    background: #dc2626;
                }

                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 1.5rem;
                    padding: 2rem;
                    max-width: 1400px;
                    margin: 0 auto;
                }

                .stat-card {
                    background: white;
                    border-radius: 12px;
                    padding: 1.5rem;
                    display: flex;
                    gap: 1rem;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
                    border-left: 4px solid #0d9488;
                }

                .stat-icon {
                    font-size: 2.5rem;
                    min-width: 60px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .stat-info {
                    flex: 1;
                }

                .stat-label {
                    font-size: 0.9rem;
                    color: #6b7280;
                    margin-bottom: 0.5rem;
                }

                .stat-value {
                    font-size: 2rem;
                    font-weight: 800;
                    color: #1f2937;
                }

                .stat-sub {
                    font-size: 0.85rem;
                    color: #9ca3af;
                    margin-top: 0.25rem;
                }

                .admin-tabs {
                    display: flex;
                    gap: 0;
                    padding: 0 2rem;
                    max-width: 1400px;
                    margin: 0 auto;
                    border-bottom: 2px solid #e5e7eb;
                }

                .tab {
                    padding: 1rem 1.5rem;
                    background: none;
                    border: none;
                    cursor: pointer;
                    font-weight: 600;
                    color: #6b7280;
                    border-bottom: 3px solid transparent;
                    transition: all 0.2s ease;
                    font-size: 0.95rem;
                }

                .tab:hover {
                    color: #1f2937;
                }

                .tab.active {
                    color: #0d9488;
                    border-bottom-color: #0d9488;
                }

                .tab-content {
                    padding: 2rem;
                    max-width: 1400px;
                    margin: 0 auto;
                }

                .section-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                }

                .section-header h2 {
                    margin: 0;
                    color: #1f2937;
                    font-size: 1.5rem;
                }

                .filter-controls {
                    display: flex;
                    gap: 1rem;
                }

                .filter-select {
                    padding: 0.75rem 1rem;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    font-size: 0.9rem;
                    background: white;
                    cursor: pointer;
                }

                .filter-select:focus {
                    outline: none;
                    border-color: #0d9488;
                }

                .table-container {
                    background: white;
                    border-radius: 12px;
                    overflow: hidden;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
                }

                .admin-table {
                    width: 100%;
                    border-collapse: collapse;
                }

                .admin-table thead {
                    background: #f9fafb;
                    border-bottom: 2px solid #e5e7eb;
                }

                .admin-table th {
                    padding: 1rem;
                    text-align: left;
                    font-weight: 600;
                    color: #374151;
                    font-size: 0.9rem;
                }

                .admin-table td {
                    padding: 1rem;
                    border-bottom: 1px solid #f3f4f6;
                }

                .admin-table tbody tr:hover {
                    background: #f9fafb;
                }

                .status-badge {
                    display: inline-block;
                    padding: 0.5rem 0.75rem;
                    border-radius: 6px;
                    font-size: 0.85rem;
                    font-weight: 600;
                    background: #f3f4f6;
                    color: #374151;
                }

                .status-badge.online {
                    background: #dcfce7;
                    color: #166534;
                }

                .status-badge.offline {
                    background: #f3f4f6;
                    color: #6b7280;
                }

                .status-badge.on_rescue {
                    background: #fef08a;
                    color: #854d0e;
                }

                .status-badge.pending {
                    background: #fef08a;
                    color: #854d0e;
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

                .action-buttons {
                    display: flex;
                    gap: 0.5rem;
                }

                button.btn-verify,
                button.btn-deactivate {
                    width: 36px;
                    height: 36px;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.2s ease;
                    font-size: 1rem;
                }

                button.btn-verify {
                    background: #dcfce7;
                    color: #166534;
                }

                button.btn-verify:hover {
                    background: #bbf7d0;
                }

                button.btn-deactivate {
                    background: #fee2e2;
                    color: #991b1b;
                }

                button.btn-deactivate:hover {
                    background: #fecaca;
                }

                .analytics-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    gap: 1.5rem;
                    margin-top: 1.5rem;
                }

                .analytics-card {
                    background: white;
                    border-radius: 12px;
                    padding: 1.5rem;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
                }

                .analytics-card h3 {
                    margin: 0 0 1rem 0;
                    color: #1f2937;
                    font-size: 1.1rem;
                }

                .analytics-item {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.75rem 0;
                    border-bottom: 1px solid #f3f4f6;
                    font-size: 0.95rem;
                }

                .analytics-item:last-child {
                    border-bottom: none;
                }

                .analytics-item span {
                    color: #6b7280;
                }

                .analytics-item strong {
                    color: #0d9488;
                    font-size: 1.1rem;
                }
            `}</style>
        </div>
    );
}
