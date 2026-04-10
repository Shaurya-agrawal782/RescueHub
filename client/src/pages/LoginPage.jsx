import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [userType, setUserType] = useState('user'); // user, ngo, admin
    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            let endpoint = '/auth/login';

            // Route to correct endpoint based on user type
            if (userType === 'ngo') {
                endpoint = '/ngo/login';
            }

            console.log('🔐 Login attempt:', { userType, endpoint, email: form.email });
            const { data } = await api.post(endpoint, form);
            console.log('✅ Login success, data:', data);

            // Store appropriate token and redirect
            if (userType === 'ngo') {
                console.log('📱 Storing NGO token...');
                // Clear regular user tokens
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                // Store NGO tokens
                localStorage.setItem('ngoToken', data.token);
                localStorage.setItem('ngo', JSON.stringify(data));
                console.log('📱 Stored NGO, localStorage.ngo:', localStorage.getItem('ngo'));
                toast.success(`Welcome back, ${data.name}!`);
                // Force full page reload to ensure state updates
                window.location.href = '/ngo/dashboard';
            } else {
                console.log('👤 Storing User token...');
                // Clear NGO tokens
                localStorage.removeItem('ngoToken');
                localStorage.removeItem('ngo');
                // Store user tokens
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data));
                console.log('👤 Stored User, localStorage.user:', localStorage.getItem('user'));

                // Then update context
                login(data);
                console.log('👤 Context updated, role:', data.role);
                toast.success(`Welcome back, ${data.name}!`);

                const redirectPath = data.role === 'admin' ? '/admin' : '/home';
                console.log('👤 Redirecting to:', redirectPath);
                // Force full page reload to ensure everything is in sync
                window.location.href = redirectPath;
            }
        } catch (err) {
            console.error('❌ Login error:', err.response?.data || err.message);
            toast.error(err.response?.data?.message || 'Login failed');
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh', background: '#f0fdfa', display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
            <div className="card fade-in" style={{ width: '100%', maxWidth: 420, padding: 40 }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ fontSize: 48, marginBottom: 8 }}>🚨</div>
                    <h1 style={{ fontSize: 28, fontWeight: 900, color: '#0f172a' }}>RescueHub Login</h1>
                    <p style={{ color: '#64748b', marginTop: 4 }}>Welcome back! Let's save lives together.</p>
                </div>

                {/* Role Selector Tabs */}
                <div style={{
                    display: 'flex',
                    gap: 8,
                    marginBottom: 24,
                    borderRadius: 8,
                    background: '#f1f5f9',
                    padding: 4
                }}>
                    <button
                        type="button"
                        onClick={() => setUserType('user')}
                        style={{
                            flex: 1,
                            padding: 10,
                            border: 'none',
                            borderRadius: 6,
                            background: userType === 'user' ? '#0d9488' : 'transparent',
                            color: userType === 'user' ? 'white' : '#64748b',
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontSize: 13,
                            transition: 'all 0.2s'
                        }}
                    >
                        👤 User
                    </button>
                    <button
                        type="button"
                        onClick={() => setUserType('ngo')}
                        style={{
                            flex: 1,
                            padding: 10,
                            border: 'none',
                            borderRadius: 6,
                            background: userType === 'ngo' ? '#0d9488' : 'transparent',
                            color: userType === 'ngo' ? 'white' : '#64748b',
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontSize: 13,
                            transition: 'all 0.2s'
                        }}
                    >
                        🚑 NGO
                    </button>
                    <button
                        type="button"
                        onClick={() => setUserType('admin')}
                        style={{
                            flex: 1,
                            padding: 10,
                            border: 'none',
                            borderRadius: 6,
                            background: userType === 'admin' ? '#0d9488' : 'transparent',
                            color: userType === 'admin' ? 'white' : '#64748b',
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontSize: 13,
                            transition: 'all 0.2s'
                        }}
                    >
                        ⚙️ Admin
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <div className="form-input-icon">
                            <span className="material-symbols-outlined icon">alternate_email</span>
                            <input
                                className="form-input"
                                type="email" placeholder="Enter your email"
                                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div className="form-input-icon">
                            <span className="material-symbols-outlined icon">lock</span>
                            <input
                                className="form-input"
                                type="password" placeholder="Enter your password"
                                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 8 }}>
                        {loading ? 'Logging in…' : `Log In as ${userType === 'ngo' ? 'NGO' : userType === 'admin' ? 'Admin' : 'User'} →`}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: 24, color: '#64748b', fontSize: 14 }}>
                    New here?{' '}
                    {userType === 'ngo' ? (
                        <Link to="/ngo/register" style={{ color: '#0d9488', fontWeight: 700 }}>Register as NGO</Link>
                    ) : (
                        <Link to="/register" style={{ color: '#0d9488', fontWeight: 700 }}>Create account</Link>
                    )}
                </p>

                <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid #e2e8f0' }}>
                    <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8, fontWeight: 600 }}>Demo Credentials:</p>
                    <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>
                        <div>👤 User: user@example.com / password123</div>
                        <div>🚑 NGO: test@ngo.com / password123</div>
                        <div>⚙️ Admin: admin@rescuehub.com / admin123</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
