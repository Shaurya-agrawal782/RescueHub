import { Link } from 'react-router-dom';

export default function MapPage() {
    return (
        <div className="page">
            <header className="page-header">
                <Link to="/home" className="btn btn-outline" style={{ padding: '8px 16px' }}>← Home</Link>
                <span style={{ fontWeight: 800, fontSize: 18 }}>🗺️ Animal Map</span>
                <span />
            </header>
            <main className="page-main has-bottom-nav fade-in" style={{ padding: 0 }}>
                <div style={{ padding: '16px 24px' }}>
                    <h1 style={{ fontWeight: 900, fontSize: 24, marginBottom: 4 }}>Nearby Reported Animals</h1>
                    <p style={{ color: '#64748b', fontSize: 14 }}>See animal sightings reported near you.</p>
                </div>
                <div style={{ margin: '0 24px', borderRadius: 20, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', position: 'relative' }}>
                    {/* Embed OpenStreetMap via iframe */}
                    <iframe
                        title="Animal Hotspot Map"
                        src="https://www.openstreetmap.org/export/embed.html?bbox=72.8,18.9,73.1,19.1&layer=mapnik"
                        style={{ width: '100%', height: 420, border: 'none' }}
                    />
                    <div style={{
                        position: 'absolute', top: 12, right: 12,
                        background: 'white', borderRadius: 12, padding: '10px 14px',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.12)', fontSize: 13, fontWeight: 700
                    }}>
                        🐾 Live Map View
                    </div>
                </div>
                <div style={{ padding: '20px 24px 100px' }}>
                    <h2 style={{ fontWeight: 800, fontSize: 18, marginBottom: 12 }}>Legend</h2>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                        {[
                            { color: '#fbbf24', label: 'Pending Report' },
                            { color: '#34d399', label: 'Accepted' },
                            { color: '#60a5fa', label: 'Rescued' },
                            { color: '#f87171', label: 'Rejected' },
                        ].map(l => (
                            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <div style={{ width: 14, height: 14, borderRadius: '50%', background: l.color }} />
                                <span style={{ fontSize: 13, color: '#475569' }}>{l.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
