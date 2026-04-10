import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function SettingsPage() {
    const { user, login } = useAuth();
    const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
    const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
    const [loading, setLoading] = useState(false);

    const saveProfile = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.put('/users/me', form);
            login({ ...user, ...data });
            toast.success('Profile updated!');
        } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
        finally { setLoading(false); }
    };

    const changePassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.put('/users/me/password', pwForm);
            toast.success('Password changed!');
            setPwForm({ currentPassword: '', newPassword: '' });
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
        finally { setLoading(false); }
    };

    return (
        <div className="page">
            <header className="page-header">
                <Link to="/home" className="btn btn-outline" style={{ padding: '8px 16px' }}>← Home</Link>
                <span style={{ fontWeight: 800, fontSize: 18 }}>⚙️ Settings</span>
                <span />
            </header>
            <main className="page-main has-bottom-nav fade-in" style={{ maxWidth: 520 }}>
                {/* Profile card */}
                <div className="card" style={{ padding: 28, marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#0d9488,#2563eb)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 900 }}>
                            {user?.name?.[0]}
                        </div>
                        <div>
                            <h2 style={{ fontWeight: 900, fontSize: 20 }}>{user?.name}</h2>
                            <p style={{ color: '#64748b', fontSize: 14 }}>{user?.email} · <span style={{ textTransform: 'capitalize', color: '#0d9488', fontWeight: 700 }}>{user?.role}</span></p>
                        </div>
                    </div>
                    <form onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div className="form-group">
                            <label className="form-label">Full Name</label>
                            <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Phone</label>
                            <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Save Profile'}</button>
                    </form>
                </div>

                {/* Change password */}
                <div className="card" style={{ padding: 28 }}>
                    <h3 style={{ fontWeight: 800, marginBottom: 16 }}>🔒 Change Password</h3>
                    <form onSubmit={changePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div className="form-group">
                            <label className="form-label">Current Password</label>
                            <input className="form-input" type="password" value={pwForm.currentPassword} onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">New Password</label>
                            <input className="form-input" type="password" value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} required />
                        </div>
                        <button type="submit" className="btn btn-outline" disabled={loading}>{loading ? 'Updating…' : 'Update Password'}</button>
                    </form>
                </div>
            </main>
        </div>
    );
}
