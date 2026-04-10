import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const STATUS_OPTS = ['pending', 'accepted', 'rescued', 'rejected'];
const STATUS_BG = { pending: '#fef3c7', accepted: '#d1fae5', rescued: '#dbeafe', rejected: '#fee2e2' };
const STATUS_CLR = { pending: '#92400e', accepted: '#065f46', rescued: '#1e40af', rejected: '#991b1b' };

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);
    const [stats, setStats] = useState({ total: 0, pending: 0, rescued: 0 });

    const fetchReports = async () => {
        try {
            const { data } = await api.get('/reports');
            setReports(data);
            setStats({
                total: data.length,
                pending: data.filter(r => r.status === 'pending').length,
                rescued: data.filter(r => r.status === 'rescued').length,
            });
        } catch { toast.error('Failed to load reports'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchReports(); }, []);

    const updateStatus = async (id, status) => {
        setUpdating(id + status);
        try {
            await api.put(`/reports/${id}/status`, { status });
            toast.success(`Report marked as ${status}`);
            fetchReports();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
        finally { setUpdating(null); }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {/* Sidebar */}
            <aside style={{ width: 240, background: 'white', borderRight: '1px solid #e2e8f0', padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#0d9488', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                        {user?.name?.[0]}
                    </div>
                    <div>
                        <p style={{ fontWeight: 800, fontSize: 14 }}>{user?.name}</p>
                        <p style={{ fontSize: 12, color: '#64748b' }}>Admin</p>
                    </div>
                </div>
                {[
                    { icon: 'dashboard', label: 'Dashboard', active: true, to: '/admin' },
                    { icon: 'pets', label: 'Animals (DB)', to: '/adopt' },
                    { icon: 'settings', label: 'Settings', to: '/settings' },
                ].map(item => (
                    <Link key={item.label} to={item.to} style={{
                        display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                        borderRadius: 12, textDecoration: 'none', fontWeight: 600, fontSize: 14,
                        background: item.active ? '#f0fdf4' : 'transparent',
                        color: item.active ? '#0d9488' : '#475569',
                    }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{item.icon}</span>
                        {item.label}
                    </Link>
                ))}
                <button onClick={logout} style={{ marginTop: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontWeight: 700, textAlign: 'left', padding: '10px 14px' }}>
                    🚪 Logout
                </button>
            </aside>

            {/* Main */}
            <main style={{ flex: 1, background: '#f8fafc', padding: 32, overflowY: 'auto' }}>
                <h1 style={{ fontWeight: 900, fontSize: 28, marginBottom: 24 }}>Admin Dashboard</h1>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 32 }}>
                    {[
                        { label: 'Total Reports', value: stats.total, color: '#0d9488', bg: '#f0fdf4' },
                        { label: 'Pending Cases', value: stats.pending, color: '#d97706', bg: '#fffbeb' },
                        { label: 'Animals Rescued', value: stats.rescued, color: '#2563eb', bg: '#eff6ff' },
                    ].map(s => (
                        <div key={s.label} style={{ background: s.bg, borderRadius: 16, padding: '20px 24px' }}>
                            <p style={{ fontSize: 13, fontWeight: 700, color: s.color }}>{s.label}</p>
                            <p style={{ fontSize: 40, fontWeight: 900, color: s.color }}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Reports Table */}
                <div style={{ background: 'white', borderRadius: 20, boxShadow: '0 2px 16px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                    <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', fontWeight: 800, fontSize: 18 }}>
                        Incoming Cases
                    </div>
                    {loading ? (
                        <div style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>Loading reports…</div>
                    ) : reports.length === 0 ? (
                        <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
                            <div style={{ fontSize: 48 }}>📋</div><p>No reports yet.</p>
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc' }}>
                                        {['Animal', 'Location', 'Reporter', 'Date', 'Status', 'Actions'].map(h => (
                                            <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#64748b' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {reports.map(r => (
                                        <tr key={r._id} style={{ borderTop: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '14px 16px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <span style={{ fontSize: 24 }}>{{ dog: '🐕', cat: '🐈', cow: '🐄', goat: '🐐', buffalo: '🦬', bird: '🐦', other: '🐾' }[r.animalType] || '🐾'}</span>
                                                    <span style={{ fontWeight: 700, textTransform: 'capitalize' }}>{r.animalType}</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: '14px 16px', fontSize: 13, color: '#475569', maxWidth: 180 }}>
                                                {r.location?.address}
                                            </td>
                                            <td style={{ padding: '14px 16px', fontSize: 13 }}>
                                                <p style={{ fontWeight: 600 }}>{r.reportedBy?.name}</p>
                                                <p style={{ color: '#94a3b8', fontSize: 11 }}>{r.reportedBy?.phone}</p>
                                            </td>
                                            <td style={{ padding: '14px 16px', fontSize: 12, color: '#94a3b8' }}>
                                                {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                            </td>
                                            <td style={{ padding: '14px 16px' }}>
                                                <span style={{ background: STATUS_BG[r.status], color: STATUS_CLR[r.status], padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                                                    {r.status}
                                                </span>
                                            </td>
                                            <td style={{ padding: '14px 16px' }}>
                                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                                    {['accepted', 'rescued', 'rejected'].map(s => (
                                                        r.status !== s && (
                                                            <button key={s} onClick={() => updateStatus(r._id, s)}
                                                                disabled={updating === r._id + s}
                                                                style={{
                                                                    padding: '5px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                                                                    fontSize: 12, fontWeight: 700,
                                                                    background: s === 'accepted' ? '#d1fae5' : s === 'rescued' ? '#dbeafe' : '#fee2e2',
                                                                    color: s === 'accepted' ? '#065f46' : s === 'rescued' ? '#1e40af' : '#991b1b',
                                                                }}>
                                                                {updating === r._id + s ? '…' : s.charAt(0).toUpperCase() + s.slice(1)}
                                                            </button>
                                                        )
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
