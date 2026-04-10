import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

const SPECIES = ['All', 'Dog', 'Cat', 'Cow', 'Goat'];

export default function AdoptPage() {
    const [animals, setAnimals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [actioning, setActioning] = useState(null);

    const fetchAnimals = async () => {
        setLoading(true);
        try {
            const q = filter === 'All' ? '' : `?species=${filter}`;
            const { data } = await api.get(`/animals${q}`);
            setAnimals(data);
        } catch { toast.error('Failed to load animals'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchAnimals(); }, [filter]);

    const handleAdopt = async (id) => {
        setActioning(id + '_adopt');
        try {
            await api.post(`/animals/${id}/adopt`);
            toast.success('Adoption request submitted!');
            fetchAnimals();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
        finally { setActioning(null); }
    };

    const handleSponsor = async (id) => {
        setActioning(id + '_sponsor');
        try {
            await api.post(`/animals/${id}/sponsor`);
            toast.success('Sponsorship confirmed!');
            fetchAnimals();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
        finally { setActioning(null); }
    };

    return (
        <div className="page">
            <header className="page-header">
                <Link to="/home" className="btn btn-outline" style={{ padding: '8px 16px' }}>← Home</Link>
                <span style={{ fontWeight: 800, fontSize: 18 }}>🐾 Adopt / Sponsor</span>
                <span />
            </header>
            <main className="page-main has-bottom-nav fade-in">
                <h1 style={{ fontWeight: 900, fontSize: 28, marginBottom: 6 }}>Find Your New Best Friend</h1>
                <p style={{ color: '#64748b', marginBottom: 24 }}>Give a loving home to a rescued animal.</p>

                {/* Filters */}
                <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
                    {SPECIES.map(s => (
                        <button key={s} onClick={() => setFilter(s)}
                            className={filter === s ? 'btn btn-primary' : 'btn btn-outline'}
                            style={{ padding: '8px 20px', borderRadius: 999 }}
                        >{s}</button>
                    ))}
                </div>

                {loading ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 20 }}>
                        {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 280, borderRadius: 20 }} />)}
                    </div>
                ) : animals.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>
                        <div style={{ fontSize: 60 }}>🐾</div>
                        <p style={{ marginTop: 12 }}>No animals available for this filter.</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 20 }}>
                        {animals.map(a => (
                            <div key={a._id} className="card" style={{ borderRadius: 20, overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s' }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.15)'; }}
                                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
                            >
                                <div style={{ position: 'relative' }}>
                                    <img src={a.imageUrl} alt={a.name}
                                        style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }}
                                        onError={e => { e.target.src = 'https://placehold.co/400x300?text=' + a.name; }}
                                    />
                                    <span className={`badge badge-${a.status}`} style={{ position: 'absolute', top: 10, right: 10 }}>
                                        {a.status}
                                    </span>
                                </div>
                                <div style={{ padding: '14px 16px' }}>
                                    <h3 style={{ fontWeight: 800, fontSize: 18 }}>{a.name}</h3>
                                    <p style={{ color: '#64748b', fontSize: 13 }}>{a.species} · {a.age}</p>
                                    <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{a.description}</p>
                                    {a.status === 'available' && (
                                        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                                            <button onClick={() => handleAdopt(a._id)} className="btn btn-primary" style={{ flex: 1, padding: '8px' }}
                                                disabled={actioning === a._id + '_adopt'}>
                                                {actioning === a._id + '_adopt' ? '…' : 'Adopt'}
                                            </button>
                                            <button onClick={() => handleSponsor(a._id)} className="btn btn-secondary" style={{ flex: 1, padding: '8px' }}
                                                disabled={actioning === a._id + '_sponsor'}>
                                                {actioning === a._id + '_sponsor' ? '…' : 'Sponsor'}
                                            </button>
                                        </div>
                                    )}
                                    {a.status !== 'available' && (
                                        <p style={{ marginTop: 12, fontSize: 13, fontWeight: 700, color: '#0d9488' }}>
                                            ✅ Already {a.status}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
