import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function RegisterPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/auth/register', form);

            // Clear NGO tokens
            localStorage.removeItem('ngoToken');
            localStorage.removeItem('ngo');

            login(data);
            toast.success('Account created! Welcome to RescueHub!');
            window.location.href = '/home';
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#f0fdfa', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div className="card fade-in" style={{ width: '100%', maxWidth: 420, padding: 40 }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ fontSize: 48, marginBottom: 8 }}>🚨</div>
                    <h1 style={{ fontSize: 26, fontWeight: 900, color: '#0f172a' }}>Join RescueHub</h1>
                    <p style={{ color: '#64748b', marginTop: 4 }}>Help save animals in need</p>
                </div>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {[
                        { label: 'Full Name', key: 'name', icon: 'person', type: 'text', placeholder: 'Your full name' },
                        { label: 'Email', key: 'email', icon: 'alternate_email', type: 'email', placeholder: 'your@email.com' },
                        { label: 'Phone Number', key: 'phone', icon: 'phone', type: 'tel', placeholder: '10-digit mobile number' },
                        { label: 'Password', key: 'password', icon: 'lock', type: 'password', placeholder: 'Choose a password' },
                    ].map(f => (
                        <div className="form-group" key={f.key}>
                            <label className="form-label">{f.label}</label>
                            <div className="form-input-icon">
                                <span className="material-symbols-outlined icon">{f.icon}</span>
                                <input
                                    className="form-input" type={f.type} placeholder={f.placeholder}
                                    value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                                    required={f.key !== 'phone'}
                                />
                            </div>
                        </div>
                    ))}
                    <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 8 }}>
                        {loading ? 'Creating account…' : 'Create Account'}
                    </button>
                </form>
                <p style={{ textAlign: 'center', marginTop: 24, color: '#64748b', fontSize: 14 }}>
                    Already have an account? <Link to="/login" style={{ color: '#0d9488', fontWeight: 700 }}>Log in</Link>
                </p>
            </div>
        </div>
    );
}
