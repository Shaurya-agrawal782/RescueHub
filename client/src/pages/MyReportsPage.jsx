import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
    pending: '#92400e', accepted: '#065f46', rescued: '#1e40af', rejected: '#991b1b'
};
const STATUS_BG = {
    pending: '#fef3c7', accepted: '#d1fae5', rescued: '#dbeafe', rejected: '#fee2e2'
};

export default function MyReportsPage() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/reports')
            .then(r => setReports(r.data))
            .catch(() => toast.error('Failed to load reports'))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="page">
            <header className="page-header">
                <Link to="/home" className="btn btn-outline" style={{ padding: '8px 16px' }}>← Home</Link>
                <span style={{ fontWeight: 800, fontSize: 18 }}>📋 My Reports</span>
                <Link to="/report" className="btn btn-primary" style={{ padding: '8px 16px' }}>+ New</Link>
            </header>
            <main className="page-main has-bottom-nav fade-in">
                <h1 style={{ fontWeight: 900, fontSize: 28, marginBottom: 6 }}>My Rescue Reports</h1>
                <p style={{ color: '#64748b', marginBottom: 24 }}>Track your animal rescue efforts.</p>

                {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 80, borderRadius: 14 }} />)}
                    </div>
                ) : reports.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>
                        <div style={{ fontSize: 60 }}>📋</div>
                        <p style={{ marginTop: 12 }}>No reports yet. Report your first stray animal!</p>
                        <Link to="/report" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Report Now</Link>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {reports.map(r => (
                            <div key={r._id} className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16, borderRadius: 16 }}>
                                <div style={{ fontSize: 36 }}>
                                    {{ dog: '🐕', cat: '🐈', cow: '🐄', goat: '🐐', buffalo: '🦬', bird: '🐦', other: '🐾' }[r.animalType] || '🐾'}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                                        <h3 style={{ fontWeight: 800, textTransform: 'capitalize' }}>{r.animalType}</h3>
                                        <span style={{
                                            background: STATUS_BG[r.status], color: STATUS_COLORS[r.status],
                                            padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700
                                        }}>{r.status}</span>
                                    </div>
                                    <p style={{ fontSize: 13, color: '#64748b' }}>📍 {r.location?.address}</p>
                                    {r.notes && <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{r.notes}</p>}
                                    <p style={{ fontSize: 11, color: '#cbd5e1', marginTop: 4 }}>
                                        {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
