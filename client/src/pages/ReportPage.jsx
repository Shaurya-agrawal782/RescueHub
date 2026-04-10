import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

const STEPS = ['Location', 'Animal Details', 'Contact Info', 'Review'];

export default function ReportPage() {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        address: '', lat: '', lng: '',
        animalType: '', notes: '',
        name: '', email: '', phone: '',
    });

    const progress = ((step + 1) / STEPS.length) * 100;

    const next = () => setStep(s => Math.min(s + 1, STEPS.length - 1));
    const prev = () => setStep(s => Math.max(s - 1, 0));

    const handleSubmit = async () => {
        setLoading(true);
        try {
            await api.post('/reports', {
                animalType: form.animalType,
                notes: form.notes,
                location: { address: form.address, lat: parseFloat(form.lat) || 0, lng: parseFloat(form.lng) || 0 },
            });
            toast.success('Report submitted! The nearest NGO has been notified.');
            navigate('/home');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Submission failed');
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid #e2e8f0', fontSize: 15, fontFamily: 'inherit', outline: 'none' };

    return (
        <div className="page">
            <header className="page-header">
                <Link to="/home" className="btn btn-outline" style={{ padding: '8px 16px' }}>← Back</Link>
                <span style={{ fontWeight: 800 }}>Report Animal</span>
                <span style={{ fontSize: 13, color: '#64748b' }}>Step {step + 1} of {STEPS.length}</span>
            </header>

            <main className="page-main fade-in" style={{ maxWidth: 520 }}>
                {/* Progress */}
                <div style={{ marginBottom: 32 }}>
                    <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                        {STEPS.map((s, i) => (
                            <span key={s} style={{ fontSize: 11, fontWeight: 700, color: i <= step ? '#0d9488' : '#94a3b8' }}>{s}</span>
                        ))}
                    </div>
                </div>

                <div className="card" style={{ padding: 28 }}>
                    {step === 0 && (
                        <>
                            <h2 style={{ fontWeight: 900, fontSize: 22, marginBottom: 20 }}>📍 Location</h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                <div className="form-group">
                                    <label className="form-label">Street Address *</label>
                                    <input style={inputStyle} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="e.g. Near City Park, MG Road" />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    <div className="form-group">
                                        <label className="form-label">Latitude (optional)</label>
                                        <input style={inputStyle} type="number" value={form.lat} onChange={e => setForm({ ...form, lat: e.target.value })} placeholder="28.6139" />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Longitude (optional)</label>
                                        <input style={inputStyle} type="number" value={form.lng} onChange={e => setForm({ ...form, lng: e.target.value })} placeholder="77.2090" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                    {step === 1 && (
                        <>
                            <h2 style={{ fontWeight: 900, fontSize: 22, marginBottom: 20 }}>🐾 Animal Details</h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                <div className="form-group">
                                    <label className="form-label">Animal Type *</label>
                                    <select style={inputStyle} value={form.animalType} onChange={e => setForm({ ...form, animalType: e.target.value })}>
                                        <option value="">Select Animal Type</option>
                                        {['dog', 'cat', 'cow', 'goat', 'buffalo', 'bird', 'other'].map(a => (
                                            <option key={a} value={a} style={{ textTransform: 'capitalize' }}>{a.charAt(0).toUpperCase() + a.slice(1)}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Notes</label>
                                    <textarea style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="e.g. injured near road, friendly, aggressive..." />
                                </div>
                            </div>
                        </>
                    )}
                    {step === 2 && (
                        <>
                            <h2 style={{ fontWeight: 900, fontSize: 22, marginBottom: 20 }}>👤 Contact Info</h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                {[
                                    { label: 'Full Name', key: 'name', type: 'text', placeholder: 'Your full name' },
                                    { label: 'Email', key: 'email', type: 'email', placeholder: 'your@email.com' },
                                    { label: 'Mobile Number', key: 'phone', type: 'tel', placeholder: '10-digit mobile' },
                                ].map(f => (
                                    <div className="form-group" key={f.key}>
                                        <label className="form-label">{f.label}</label>
                                        <input style={inputStyle} type={f.type} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} />
                                    </div>
                                ))}
                                <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>🔒 Your information is securely stored and used only for this report.</p>
                            </div>
                        </>
                    )}
                    {step === 3 && (
                        <>
                            <h2 style={{ fontWeight: 900, fontSize: 22, marginBottom: 20 }}>✅ Review & Submit</h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {[
                                    { label: '📍 Location', value: form.address },
                                    { label: '🐾 Animal Type', value: form.animalType },
                                    { label: '📝 Notes', value: form.notes || '—' },
                                    { label: '👤 Name', value: form.name },
                                    { label: '✉️ Email', value: form.email },
                                    { label: '📞 Phone', value: form.phone },
                                ].map(r => (
                                    <div key={r.label} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                                        <span style={{ fontWeight: 700, minWidth: 140, color: '#64748b', fontSize: 13 }}>{r.label}</span>
                                        <span style={{ fontWeight: 600 }}>{r.value}</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Navigation buttons */}
                <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                    {step > 0 && <button onClick={prev} className="btn btn-outline" style={{ flex: 1 }}>← Back</button>}
                    {step < STEPS.length - 1 ? (
                        <button
                            onClick={next}
                            className="btn btn-primary"
                            style={{ flex: 3 }}
                            disabled={
                                (step === 0 && !form.address) ||
                                (step === 1 && !form.animalType)
                            }
                        >
                            Next →
                        </button>
                    ) : (
                        <button onClick={handleSubmit} className="btn btn-primary" style={{ flex: 3 }} disabled={loading}>
                            {loading ? 'Submitting…' : '🐾 Submit Report'}
                        </button>
                    )}
                </div>
            </main>
        </div>
    );
}
