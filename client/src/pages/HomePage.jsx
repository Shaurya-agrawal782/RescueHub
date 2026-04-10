import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
    { icon: 'home', label: 'Home', to: '/home' },
    { icon: 'add_circle', label: 'Report', to: '/report' },
    { icon: 'location_on', label: 'Map', to: '/map' },
    { icon: 'person', label: 'Profile', to: '/settings' },
];

export default function HomePage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const cards = [
        { icon: 'emergency', label: '🆘 Live Report', sub: 'Emergency! Report injured animal NOW.', to: '/report-live', gradient: 'linear-gradient(135deg,#dc2626,#991b1b)' },
        { icon: 'pets', label: 'Report Animal', sub: 'Spotted a stray? Let us know.', to: '/report', gradient: 'linear-gradient(135deg,#06b6d4,#2563eb)' },
        { icon: 'map', label: 'View Map', sub: 'See reported animals nearby.', to: '/map', gradient: 'linear-gradient(135deg,#34d399,#16a34a)' },
        { icon: 'volunteer_activism', label: 'Adopt / Sponsor', sub: 'Find a friend, save a life.', to: '/adopt', gradient: 'linear-gradient(135deg,#c084fc,#7c3aed)' },
        { icon: 'receipt_long', label: 'My Reports', sub: 'Track your rescue efforts.', to: '/my-reports', gradient: 'linear-gradient(135deg,#fbbf24,#ea580c)' },
    ];

    return (
        <div className="page">
            <header className="page-header">
                <div className="logo">
                    <span>🚨</span> RescueHub
                    <span style={{ fontSize: 14, fontWeight: 500, color: '#64748b', marginLeft: 8 }}>
                        Welcome, {user?.name?.split(' ')[0]}!
                    </span>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button onClick={() => navigate('/notifications')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22 }}>🔔</button>
                    <button onClick={logout} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: 13 }}>Logout</button>
                </div>
            </header>

            <main className="page-main has-bottom-nav fade-in">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 20, marginTop: 16 }}>
                    {cards.map(c => (
                        <Link key={c.label} to={c.to} style={{ textDecoration: 'none' }}>
                            <div style={{
                                background: c.gradient, borderRadius: 24, padding: 32,
                                display: 'flex', flexDirection: 'column', alignItems: 'center',
                                color: 'white', cursor: 'pointer', transition: 'transform 0.25s, box-shadow 0.25s',
                                boxShadow: '0 6px 24px rgba(0,0,0,0.12)',
                            }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.2)'; }}
                                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,0,0,0.12)'; }}
                            >
                                <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                                    <span className="material-symbols-outlined" style={{ fontSize: 44 }}>{c.icon}</span>
                                </div>
                                <h2 style={{ fontSize: 20, fontWeight: 800 }}>{c.label}</h2>
                                <p style={{ opacity: 0.85, fontSize: 13, marginTop: 4, textAlign: 'center' }}>{c.sub}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </main>

            <nav className="bottom-nav">
                {navItems.map(n => (
                    <Link key={n.to} to={n.to} className={location.pathname === n.to ? 'active' : ''}>
                        <span className="material-symbols-outlined">{n.icon}</span>
                        {n.label}
                    </Link>
                ))}
            </nav>
        </div>
    );
}
