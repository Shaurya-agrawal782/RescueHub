import { Link } from 'react-router-dom';

const NOTIFICATIONS = [
    { icon: '✅', title: 'Your report was accepted', sub: 'Case #3829 — A rescue team is on the way!', time: '2 hours ago', color: '#d1fae5' },
    { icon: '🐕', title: 'New animal available for adoption', sub: 'Max (Beagle mix) is looking for a home.', time: '5 hours ago', color: '#ede9fe' },
    { icon: '🔔', title: 'Report status updated', sub: 'Case #3812 has been marked as Rescued.', time: 'Yesterday', color: '#dbeafe' },
    { icon: '🐾', title: 'Thank you for reporting!', sub: 'You have submitted 3 reports this month.', time: '2 days ago', color: '#fef3c7' },
];

export default function NotificationsPage() {
    return (
        <div className="page">
            <header className="page-header">
                <Link to="/home" className="btn btn-outline" style={{ padding: '8px 16px' }}>← Home</Link>
                <span style={{ fontWeight: 800, fontSize: 18 }}>🔔 Notifications</span>
                <span />
            </header>
            <main className="page-main has-bottom-nav fade-in" style={{ maxWidth: 520 }}>
                <h1 style={{ fontWeight: 900, fontSize: 26, marginBottom: 20 }}>Your Notifications</h1>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {NOTIFICATIONS.map((n, i) => (
                        <div key={i} className="card" style={{ padding: '16px 20px', borderRadius: 16, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                            <div style={{ width: 44, height: 44, borderRadius: 12, background: n.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                                {n.icon}
                            </div>
                            <div>
                                <p style={{ fontWeight: 700, fontSize: 14 }}>{n.title}</p>
                                <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>{n.sub}</p>
                                <p style={{ color: '#cbd5e1', fontSize: 11, marginTop: 4 }}>{n.time}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}
