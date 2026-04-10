import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from '../api/axios';

export default function NGOLoginPage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.email || !formData.password) {
            return toast.error('Please fill all fields');
        }

        setLoading(true);
        try {
            const response = await axios.post('/ngo/login', formData);

            // Clear regular user tokens
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            // Store NGO data including token
            localStorage.setItem('ngoToken', response.data.token);
            localStorage.setItem('ngo', JSON.stringify(response.data));

            toast.success('Login successful!');
            setTimeout(() => {
                window.location.href = '/ngo/dashboard';
            }, 1000);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ngo-login-page">
            <div className="login-container">
                <div className="login-card">
                    <div className="login-header">
                        <h1>🚑 NGO Login</h1>
                        <p>Access your rescue operations dashboard</p>
                    </div>

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="your-ngo@email.com"
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter password"
                                disabled={loading}
                            />
                        </div>

                        <button type="submit" className="btn-login" disabled={loading}>
                            {loading ? '⏳ Logging in...' : '🔓 Login'}
                        </button>
                    </form>

                    <div className="login-divider">OR</div>

                    <div className="register-section">
                        <p>Don't have an NGO account?</p>
                        <Link to="/ngo/register" className="btn-register">
                            Register NGO
                        </Link>
                    </div>

                    <div className="demo-credentials">
                        <p>Demo NGO Credentials:</p>
                        <code>
                            Email: test@ngo.com<br/>
                            Password: password123
                        </code>
                    </div>

                    <div className="back-link">
                        <Link to="/">← Back to Home</Link>
                    </div>
                </div>

                <div className="login-sidebar">
                    <div className="sidebar-content">
                        <h2>🚨 RescueHub NGO Platform</h2>
                        <div className="features">
                            <div className="feature">
                                <span className="icon">📍</span>
                                <span>See nearby rescue requests</span>
                            </div>
                            <div className="feature">
                                <span className="icon">💬</span>
                                <span>Chat with animal reporters</span>
                            </div>
                            <div className="feature">
                                <span className="icon">🚗</span>
                                <span>Manage active rescues</span>
                            </div>
                            <div className="feature">
                                <span className="icon">📸</span>
                                <span>Share rescue updates</span>
                            </div>
                            <div className="feature">
                                <span className="icon">⭐</span>
                                <span>Build your rating</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                .ngo-login-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #0d9488 0%, #0a8070 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 1rem;
                }

                .login-container {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 2rem;
                    max-width: 1000px;
                    width: 100%;
                }

                .login-card {
                    background: white;
                    border-radius: 16px;
                    padding: 2rem;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                }

                .login-header {
                    text-align: center;
                    margin-bottom: 2rem;
                }

                .login-header h1 {
                    margin: 0 0 0.5rem 0;
                    color: #1f2937;
                    font-size: 1.8rem;
                }

                .login-header p {
                    margin: 0;
                    color: #6b7280;
                    font-size: 0.95rem;
                }

                .login-form {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                    margin-bottom: 2rem;
                }

                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .form-group label {
                    font-weight: 600;
                    color: #374151;
                }

                .form-group input {
                    padding: 0.75rem 1rem;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    font-size: 0.95rem;
                    transition: border-color 0.2s ease;
                }

                .form-group input:focus {
                    outline: none;
                    border-color: #0d9488;
                    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
                }

                .form-group input:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .btn-login {
                    padding: 0.875rem 1.5rem;
                    background: linear-gradient(135deg, #0d9488 0%, #0a8070 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-weight: 700;
                    font-size: 1rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 12px rgba(13, 148, 136, 0.3);
                }

                .btn-login:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(13, 148, 136, 0.4);
                }

                .btn-login:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }

                .login-divider {
                    text-align: center;
                    color: #d1d5db;
                    font-weight: 600;
                    margin: 1.5rem 0;
                    position: relative;
                }

                .login-divider::before,
                .login-divider::after {
                    content: '';
                    position: absolute;
                    top: 50%;
                    width: 45%;
                    height: 1px;
                    background: #e5e7eb;
                }

                .login-divider::before {
                    left: 0;
                }

                .login-divider::after {
                    right: 0;
                }

                .register-section {
                    text-align: center;
                    margin-bottom: 1.5rem;
                }

                .register-section p {
                    margin: 0 0 1rem 0;
                    color: #6b7280;
                }

                .btn-register {
                    display: block;
                    padding: 0.75rem 1.5rem;
                    background: #f3f4f6;
                    color: #0d9488;
                    border: 2px solid #0d9488;
                    border-radius: 8px;
                    text-decoration: none;
                    font-weight: 600;
                    transition: all 0.2s ease;
                    text-align: center;
                }

                .btn-register:hover {
                    background: #0d9488;
                    color: white;
                }

                .demo-credentials {
                    padding: 1rem;
                    background: #fef3c7;
                    border-left: 3px solid #f59e0b;
                    border-radius: 6px;
                    margin-bottom: 1rem;
                }

                .demo-credentials p {
                    margin: 0 0 0.5rem 0;
                    font-size: 0.85rem;
                    font-weight: 600;
                    color: #92400e;
                }

                .demo-credentials code {
                    font-size: 0.8rem;
                    color: #78350f;
                    font-family: monospace;
                }

                .back-link {
                    text-align: center;
                }

                .back-link a {
                    color: #0d9488;
                    text-decoration: none;
                    font-weight: 600;
                }

                .back-link a:hover {
                    text-decoration: underline;
                }

                .login-sidebar {
                    background: rgba(255, 255, 255, 0.95);
                    border-radius: 16px;
                    padding: 2rem;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .sidebar-content h2 {
                    margin: 0 0 2rem 0;
                    color: #0d9488;
                    font-size: 1.5rem;
                    text-align: center;
                }

                .features {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .feature {
                    display: flex;
                    gap: 1rem;
                    align-items: center;
                    padding: 1rem;
                    background: #f0fdfa;
                    border-radius: 8px;
                    opacity: 0.8;
                    transition: all 0.2s ease;
                }

                .feature:hover {
                    opacity: 1;
                    background: #d1fae5;
                    transform: translateX(4px);
                }

                .feature .icon {
                    font-size: 1.5rem;
                    min-width: 30px;
                }

                .feature span:last-child {
                    color: #1f2937;
                    font-weight: 500;
                }

                @media (max-width: 768px) {
                    .login-container {
                        grid-template-columns: 1fr;
                    }

                    .login-sidebar {
                        display: none;
                    }
                }
            `}</style>
        </div>
    );
}
