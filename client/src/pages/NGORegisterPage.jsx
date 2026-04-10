import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from '../api/axios';

export default function NGORegisterPage() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Basic Info, 2: Location, 3: Service Area
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        bio: '',
        website: '',
        location: { lat: 28.6139, lng: 77.2090, address: '' },
        serviceZones: [
            { zoneName: 'Main Zone', centerLat: 28.6139, centerLng: 77.2090, radiusKm: 5 }
        ]
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.startsWith('location.')) {
            const key = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                location: { ...prev.location, [key]: isNaN(value) ? value : parseFloat(value) }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleServiceZoneChange = (idx, field, value) => {
        setFormData(prev => ({
            ...prev,
            serviceZones: prev.serviceZones.map((zone, i) =>
                i === idx ? { ...zone, [field]: isNaN(value) ? value : parseFloat(value) } : zone
            )
        }));
    };

    const validateStep1 = () => {
        if (!formData.name || !formData.email || !formData.phone || !formData.password) {
            toast.error('Please fill all required fields');
            return false;
        }
        if (formData.password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return false;
        }
        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateStep1()) return;

        setLoading(true);
        try {
            const toastId = toast.loading('Registering NGO...');

            const response = await axios.post('/ngo/register', {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                bio: formData.bio,
                website: formData.website,
                location: formData.location,
                serviceZones: formData.serviceZones
            });

            toast.dismiss(toastId);
            toast.success('NGO registered successfully! Please wait for admin verification.');

            setTimeout(() => {
                navigate('/ngo/login');
            }, 2000);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ngo-register-page">
            <div className="register-container">
                <div className="register-header">
                    <h1>🚑 Register Your NGO</h1>
                    <p>Join the animal rescue network</p>
                </div>

                <div className="steps-indicator">
                    <div className={`step ${step >= 1 ? 'active' : ''}`}>1</div>
                    <div className={`step ${step >= 2 ? 'active' : ''}`}>2</div>
                    <div className={`step ${step >= 3 ? 'active' : ''}`}>3</div>
                </div>

                <form onSubmit={handleSubmit} className="register-form">
                    {step === 1 && (
                        <div className="step-content">
                            <h2>Step 1: Organization Details</h2>

                            <div className="form-group">
                                <label>Organization Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g., Delhi Animal Rescue"
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label>Email Address *</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="contact@ngo.com"
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label>Phone Number *</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="+91-9000000000"
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label>Password *</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Minimum 6 characters"
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label>Confirm Password *</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm password"
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label>About Your Organization</label>
                                <textarea
                                    name="bio"
                                    value={formData.bio}
                                    onChange={handleChange}
                                    placeholder="Brief description of your NGO..."
                                    rows="3"
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label>Website</label>
                                <input
                                    type="url"
                                    name="website"
                                    value={formData.website}
                                    onChange={handleChange}
                                    placeholder="https://your-website.com"
                                    disabled={loading}
                                />
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="step-content">
                            <h2>Step 2: Location Details</h2>

                            <div className="form-group">
                                <label>Headquarters Latitude</label>
                                <input
                                    type="number"
                                    step="0.000001"
                                    name="location.lat"
                                    value={formData.location.lat}
                                    onChange={handleChange}
                                    placeholder="28.6139"
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label>Headquarters Longitude</label>
                                <input
                                    type="number"
                                    step="0.000001"
                                    name="location.lng"
                                    value={formData.location.lng}
                                    onChange={handleChange}
                                    placeholder="77.2090"
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label>Address</label>
                                <input
                                    type="text"
                                    name="location.address"
                                    value={formData.location.address}
                                    onChange={handleChange}
                                    placeholder="Your office address"
                                    disabled={loading}
                                />
                            </div>

                            <div className="info-box">
                                ℹ️ These coordinates will be used to find rescue requests near your location.
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="step-content">
                            <h2>Step 3: Service Area</h2>

                            <div className="zones-list">
                                {formData.serviceZones.map((zone, idx) => (
                                    <div key={idx} className="zone-card">
                                        <div className="form-group">
                                            <label>Zone Name</label>
                                            <input
                                                type="text"
                                                value={zone.zoneName}
                                                onChange={(e) => handleServiceZoneChange(idx, 'zoneName', e.target.value)}
                                                disabled={loading}
                                            />
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Center Latitude</label>
                                                <input
                                                    type="number"
                                                    step="0.000001"
                                                    value={zone.centerLat}
                                                    onChange={(e) => handleServiceZoneChange(idx, 'centerLat', e.target.value)}
                                                    disabled={loading}
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>Center Longitude</label>
                                                <input
                                                    type="number"
                                                    step="0.000001"
                                                    value={zone.centerLng}
                                                    onChange={(e) => handleServiceZoneChange(idx, 'centerLng', e.target.value)}
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label>Service Radius (km)</label>
                                            <input
                                                type="number"
                                                step="0.1"
                                                min="1"
                                                value={zone.radiusKm}
                                                onChange={(e) => handleServiceZoneChange(idx, 'radiusKm', e.target.value)}
                                                disabled={loading}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="info-box">
                                ℹ️ Define your service area(s). You'll only see rescue requests within these zones.
                            </div>
                        </div>
                    )}

                    <div className="form-actions">
                        {step > 1 && (
                            <button
                                type="button"
                                onClick={() => setStep(step - 1)}
                                className="btn-back"
                                disabled={loading}
                            >
                                ← Back
                            </button>
                        )}

                        {step < 3 ? (
                            <button
                                type="button"
                                onClick={() => {
                                    if (step === 1 && !validateStep1()) return;
                                    setStep(step + 1);
                                }}
                                className="btn-next"
                                disabled={loading}
                            >
                                Next →
                            </button>
                        ) : (
                            <button type="submit" className="btn-submit" disabled={loading}>
                                {loading ? '⏳ Registering...' : '✓ Complete Registration'}
                            </button>
                        )}
                    </div>
                </form>

                <div className="register-footer">
                    Already registered? <Link to="/ngo/login">Login here</Link>
                </div>
            </div>

            <style jsx>{`
                .ngo-register-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #0d9488 0%, #0a8070 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 2rem 1rem;
                }

                .register-container {
                    background: white;
                    border-radius: 16px;
                    padding: 2rem;
                    max-width: 500px;
                    width: 100%;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                }

                .register-header {
                    text-align: center;
                    margin-bottom: 2rem;
                }

                .register-header h1 {
                    margin: 0 0 0.5rem 0;
                    color: #1f2937;
                    font-size: 1.8rem;
                }

                .register-header p {
                    margin: 0;
                    color: #6b7280;
                }

                .steps-indicator {
                    display: flex;
                    justify-content: center;
                    gap: 1rem;
                    margin-bottom: 2rem;
                }

                .step {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 700;
                    background: #e5e7eb;
                    color: #9ca3af;
                }

                .step.active {
                    background: #0d9488;
                    color: white;
                }

                .register-form {
                    display: flex;
                    flex-direction: column;
                    gap: 2rem;
                }

                .step-content h2 {
                    margin: 0 0 1rem 0;
                    color: #1f2937;
                    font-size: 1.3rem;
                }

                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                    margin-bottom: 1rem;
                }

                .form-group label {
                    font-weight: 600;
                    color: #374151;
                    font-size: 0.9rem;
                }

                .form-group input,
                .form-group textarea {
                    padding: 0.75rem;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    font-size: 0.95rem;
                    font-family: inherit;
                    transition: border-color 0.2s ease;
                }

                .form-group input:focus,
                .form-group textarea:focus {
                    outline: none;
                    border-color: #0d9488;
                }

                .form-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1rem;
                }

                .zones-list {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    margin-bottom: 1rem;
                }

                .zone-card {
                    background: #f9fafb;
                    padding: 1rem;
                    border-radius: 8px;
                    border-left: 3px solid #0d9488;
                }

                .info-box {
                    padding: 1rem;
                    background: #dbeafe;
                    border-left: 3px solid #0369a1;
                    border-radius: 6px;
                    color: #075985;
                    font-size: 0.9rem;
                    margin-bottom: 1rem;
                }

                .form-actions {
                    display: flex;
                    gap: 1rem;
                }

                button {
                    flex: 1;
                    padding: 0.75rem 1.5rem;
                    border: none;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .btn-back,
                .btn-next {
                    background: #e5e7eb;
                    color: #374151;
                }

                .btn-back:hover:not(:disabled),
                .btn-next:hover:not(:disabled) {
                    background: #d1d5db;
                }

                .btn-submit {
                    background: linear-gradient(135deg, #0d9488 0%, #0a8070 100%);
                    color: white;
                    box-shadow: 0 4px 12px rgba(13, 148, 136, 0.3);
                }

                .btn-submit:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(13, 148, 136, 0.4);
                }

                button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .register-footer {
                    text-align: center;
                    margin-top: 1.5rem;
                    color: #6b7280;
                    font-size: 0.9rem;
                }

                .register-footer a {
                    color: #0d9488;
                    text-decoration: none;
                    font-weight: 600;
                }

                .register-footer a:hover {
                    text-decoration: underline;
                }
            `}</style>
        </div>
    );
}
