import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from '../api/axios';
import CameraCapture from '../components/CameraCapture';
import GeolocationMap from '../components/GeolocationMap';

export default function LiveReportPage() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [showCamera, setShowCamera] = useState(false);

    const [formData, setFormData] = useState({
        animalType: '',
        animalDescription: '',
        healthSeverity: 'MINOR',
        healthDetails: [],
        reporterPhone: '',
        reporterLocation: null,
        photoUrls: [],
        videoUrls: []
    });

    // Check auth on mount
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            console.log('❌ No token found in LiveReportPage, redirecting to login');
            navigate('/login', { replace: true });
        } else {
            console.log('✅ Token found in LiveReportPage');
        }
    }, [navigate]);

    const handlePhotoCapture = (file) => {
        // store file object
        setFormData(prev => ({
            ...prev,
            photoUrls: [...prev.photoUrls, file]
        }));
        toast.success('Photo added!');
    };

    const handleVideoCapture = (file) => {
        setFormData(prev => ({
            ...prev,
            videoUrls: [...prev.videoUrls, file]
        }));
        toast.success('Video added!');
    };

    const handleLocationSelect = (location) => {
        setFormData(prev => ({
            ...prev,
            reporterLocation: location
        }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleHealthDetailToggle = (detail) => {
        setFormData(prev => {
            const healthDetails = prev.healthDetails.includes(detail)
                ? prev.healthDetails.filter(d => d !== detail)
                : [...prev.healthDetails, detail];
            return { ...prev, healthDetails };
        });
    };

    const removePhoto = (index) => {
        setFormData(prev => ({
            ...prev,
            photoUrls: prev.photoUrls.filter((_, i) => i !== index)
        }));
    };

    const removeVideo = (index) => {
        setFormData(prev => ({
            ...prev,
            videoUrls: prev.videoUrls.filter((_, i) => i !== index)
        }));
    };

    const submitReport = async () => {
        if (!formData.animalType || !formData.healthSeverity || !formData.reporterLocation) {
            return toast.error('Please fill all required fields');
        }

        if (formData.photoUrls.length === 0 && formData.videoUrls.length === 0) {
            return toast.error('Please capture at least one photo or video');
        }

        try {
            const toastId = toast.loading('Uploading report...');

            // Create FormData for multipart upload
            const form = new FormData();
            form.append('animalType', formData.animalType);
            form.append('animalDescription', formData.animalDescription);
            form.append('healthSeverity', formData.healthSeverity);
            form.append('reporterPhone', formData.reporterPhone);
            form.append('reporterLocation', JSON.stringify(formData.reporterLocation));
            form.append('healthDetails', JSON.stringify(formData.healthDetails));

            // Append photo files
            formData.photoUrls.forEach((file, index) => {
                form.append(`photos`, file);
            });

            // Append video files
            formData.videoUrls.forEach((file, index) => {
                form.append(`videos`, file);
            });

            console.log('📤 Submitting rescue request with media...');
            const response = await axios.post('/rescue-requests', form, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            console.log('📨 API Response:', response);
            console.log('📊 Response data:', response.data);
            console.log('🆔 ID from response:', response.data?._id);

            if (!response.data || !response.data._id) {
                throw new Error('Invalid response: missing rescue request ID');
            }

            toast.dismiss(toastId);
            toast.success('Report submitted successfully!');

            // Wait a moment then redirect to NGO selection
            setTimeout(() => {
                navigate(`/rescue/${response.data._id}/select-ngo`);
            }, 1500);
        } catch (err) {
            console.error('❌ Error submitting report:', err);
            toast.error(err.response?.data?.message || err.message || 'Failed to submit report');
        }
    };

    const healthOptions = ['Injured', 'Bleeding', 'Unconscious', 'Trapped', 'Lost', 'Other', 'Multiple'];
    const animalTypes = ['dog', 'cat', 'cow', 'goat', 'buffalo', 'bird', 'other'];

    return (
        <div className="live-report-page">
            <div className="report-container">
                <h1>🚨 Report Injured Animal</h1>
                <p className="subtitle">Help us save the animal - provide details to nearby NGOs</p>

                {/* Step Indicator */}
                <div className="steps-indicator">
                    {[1, 2, 3, 4].map(s => (
                        <div key={s} className={`step ${step >= s ? 'active' : ''} ${step === s ? 'current' : ''}`}>
                            {s}
                        </div>
                    ))}
                </div>

                {/* Step 1: Media Capture */}
                {step === 1 && (
                    <div className="step-content">
                        <h2>Step 1: Capture Evidence</h2>
                        <p>Take a live photo or video of the injured animal</p>

                        {formData.photoUrls.length > 0 && (
                            <div className="media-preview">
                                <h3>📷 Photos ({formData.photoUrls.length})</h3>
                                <div className="preview-grid">
                                    {formData.photoUrls.map((file, idx) => (
                                        <div key={idx} className="preview-item">
                                            <img src={URL.createObjectURL(file)} alt={`Photo ${idx}`} />
                                            <button onClick={() => removePhoto(idx)} className="btn-remove">✕</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {formData.videoUrls.length > 0 && (
                            <div className="media-preview">
                                <h3>🎥 Videos ({formData.videoUrls.length})</h3>
                                <div className="preview-grid">
                                    {formData.videoUrls.map((file, idx) => (
                                        <div key={idx} className="preview-item">
                                            <video src={URL.createObjectURL(file)} controls width="100%" />
                                            <button onClick={() => removeVideo(idx)} className="btn-remove">✕</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="camera-section">
                            {!showCamera ? (
                                <button onClick={() => setShowCamera(true)} className="btn-primary">
                                    📱 Open Camera
                                </button>
                            ) : (
                                <CameraCapture
                                    onPhotoCapture={handlePhotoCapture}
                                    onVideoCapture={handleVideoCapture}
                                    onClose={() => setShowCamera(false)}
                                />
                            )}
                        </div>

                        <div className="step-actions">
                            <button onClick={() => setStep(2)} className="btn-primary" disabled={formData.photoUrls.length === 0 && formData.videoUrls.length === 0}>
                                Next →
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Location */}
                {step === 2 && (
                    <div className="step-content">
                        <h2>Step 2: Location</h2>
                        <p>Pin the exact location where the animal is</p>

                        <GeolocationMap onLocationSelect={handleLocationSelect} />

                        <div className="step-actions">
                            <button onClick={() => setStep(1)} className="btn-secondary">
                                ← Back
                            </button>
                            <button onClick={() => setStep(3)} className="btn-primary" disabled={!formData.reporterLocation}>
                                Next →
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: Animal Details */}
                {step === 3 && (
                    <div className="step-content">
                        <h2>Step 3: Animal Details</h2>

                        <div className="form-group">
                            <label>Animal Type *</label>
                            <select
                                name="animalType"
                                value={formData.animalType}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="">Select animal type</option>
                                {animalTypes.map(type => (
                                    <option key={type} value={type}>
                                        {type.charAt(0).toUpperCase() + type.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                name="animalDescription"
                                value={formData.animalDescription}
                                onChange={handleInputChange}
                                placeholder="e.g., Brown dog, medium size, limping on left leg"
                                rows="3"
                            />
                        </div>

                        <div className="form-group">
                            <label>Severity Level *</label>
                            <div className="severity-buttons">
                                {['CRITICAL', 'SERIOUS', 'MINOR'].map(severity => (
                                    <button
                                        key={severity}
                                        onClick={() => setFormData(prev => ({ ...prev, healthSeverity: severity }))}
                                        className={`severity-btn ${formData.healthSeverity === severity ? 'active' : ''}`}
                                        style={{
                                            background: severity === 'CRITICAL' ? '#dc2626' : severity === 'SERIOUS' ? '#ea580c' : '#eab308'
                                        }}
                                    >
                                        {severity}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Health Condition (Select all that apply)</label>
                            <div className="health-options">
                                {healthOptions.map(option => (
                                    <label key={option} className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={formData.healthDetails.includes(option)}
                                            onChange={() => handleHealthDetailToggle(option)}
                                        />
                                        <span>{option}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Your Phone Number</label>
                            <input
                                type="tel"
                                name="reporterPhone"
                                value={formData.reporterPhone}
                                onChange={handleInputChange}
                                placeholder="+91 ... (NGO will call you)"
                            />
                        </div>

                        <div className="step-actions">
                            <button onClick={() => setStep(2)} className="btn-secondary">
                                ← Back
                            </button>
                            <button onClick={() => setStep(4)} className="btn-primary" disabled={!formData.animalType}>
                                Review →
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 4: Summary */}
                {step === 4 && (
                    <div className="step-content">
                        <h2>Step 4: Review & Submit</h2>

                        <div className="summary-box">
                            <div className="summary-item">
                                <strong>Animal:</strong> {formData.animalType || 'N/A'}
                            </div>
                            <div className="summary-item">
                                <strong>Severity:</strong>
                                <span style={{
                                    background: formData.healthSeverity === 'CRITICAL' ? '#dc2626' : formData.healthSeverity === 'SERIOUS' ? '#ea580c' : '#eab308',
                                    color: 'white',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '4px',
                                    marginLeft: '0.5rem'
                                }}>
                                    {formData.healthSeverity}
                                </span>
                            </div>
                            <div className="summary-item">
                                <strong>Location:</strong> {formData.reporterLocation?.address || 'N/A'}
                            </div>
                            <div className="summary-item">
                                <strong>Media:</strong> {formData.photoUrls.length} photo(s), {formData.videoUrls.length} video(s)
                            </div>
                            <div className="summary-item">
                                <strong>Health Details:</strong> {formData.healthDetails.join(', ') || 'N/A'}
                            </div>
                            <div className="summary-item">
                                <strong>Your Phone:</strong> {formData.reporterPhone || 'Not provided'}
                            </div>
                        </div>

                        <div className="info-box">
                            ℹ️ After submitting, you'll be shown nearby NGOs who can help rescue this animal.
                        </div>

                        <div className="step-actions">
                            <button onClick={() => setStep(3)} className="btn-secondary">
                                ← Back
                            </button>
                            <button onClick={submitReport} className="btn-success">
                                🚀 Submit Report
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                .live-report-page {
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 2rem 1rem;
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f3f4f6 0%, #ffffff 100%);
                }

                .report-container {
                    background: white;
                    border-radius: 16px;
                    padding: 2rem;
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
                }

                h1 {
                    margin: 0 0 0.5rem 0;
                    color: #1f2937;
                    font-size: 1.8rem;
                }

                .subtitle {
                    margin: 0 0 2rem 0;
                    color: #6b7280;
                    font-size: 0.95rem;
                }

                .steps-indicator {
                    display: flex;
                    justify-content: space-around;
                    margin-bottom: 2rem;
                }

                .step {
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 700;
                    background: #e5e7eb;
                    color: #9ca3af;
                    transition: all 0.3s ease;
                }

                .step.active {
                    background: #dbeafe;
                    color: #0369a1;
                }

                .step.current {
                    background: #0d9488;
                    color: white;
                    box-shadow: 0 0 0 4px rgba(13, 148, 136, 0.1);
                }

                .step-content {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }

                .step-content h2 {
                    margin: 0;
                    color: #1f2937;
                    font-size: 1.3rem;
                }

                .step-content p {
                    margin: 0;
                    color: #6b7280;
                }

                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .form-group label {
                    font-weight: 600;
                    color: #374151;
                    font-size: 0.95rem;
                }

                .form-group input,
                .form-group select,
                .form-group textarea {
                    padding: 0.75rem;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    font-size: 0.95rem;
                    font-family: inherit;
                    transition: border-color 0.2s ease;
                }

                .form-group input:focus,
                .form-group select:focus,
                .form-group textarea:focus {
                    outline: none;
                    border-color: #0d9488;
                    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
                }

                .severity-buttons {
                    display: flex;
                    gap: 1rem;
                }

                .severity-btn {
                    flex: 1;
                    padding: 0.75rem;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    background: white;
                    cursor: pointer;
                    font-weight: 600;
                    color: white;
                    transition: all 0.2s ease;
                }

                .severity-btn.active {
                    border-color: currentColor;
                    box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.1);
                }

                .health-options {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 0.75rem;
                }

                .checkbox-label {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    cursor: pointer;
                    padding: 0.5rem;
                    border-radius: 6px;
                    transition: background 0.2s ease;
                }

                .checkbox-label:hover {
                    background: #f3f4f6;
                }

                .checkbox-label input {
                    margin: 0;
                    cursor: pointer;
                }

                .media-preview {
                    padding: 1rem;
                    background: #f9fafb;
                    border-radius: 8px;
                }

                .media-preview h3 {
                    margin: 0 0 1rem 0;
                    font-size: 0.95rem;
                    color: #374151;
                }

                .preview-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
                    gap: 0.75rem;
                }

                .preview-item {
                    position: relative;
                    width: 100%;
                    aspect-ratio: 1;
                    border-radius: 6px;
                    overflow: hidden;
                    background: #e5e7eb;
                }

                .preview-item img,
                .preview-item video {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .btn-remove {
                    position: absolute;
                    top: 4px;
                    right: 4px;
                    width: 24px;
                    height: 24px;
                    border: none;
                    border-radius: 50%;
                    background: rgba(0, 0, 0, 0.7);
                    color: white;
                    cursor: pointer;
                    font-weight: bold;
                    transition: all 0.2s ease;
                }

                .btn-remove:hover {
                    background: rgba(0, 0, 0, 0.9);
                }

                .camera-section {
                    padding: 1rem;
                    background: #f9fafb;
                    border-radius: 8px;
                    text-align: center;
                }

                .summary-box {
                    padding: 1.5rem;
                    background: #f0fdf4;
                    border: 2px solid #86efac;
                    border-radius: 8px;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .summary-item {
                    font-size: 0.95rem;
                    color: #1f2937;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .info-box {
                    padding: 1rem;
                    background: #dbeafe;
                    border-left: 4px solid #0369a1;
                    border-radius: 6px;
                    color: #075985;
                    font-size: 0.9rem;
                }

                .step-actions {
                    display: flex;
                    gap: 1rem;
                    justify-content: space-between;
                }

                button {
                    padding: 0.75rem 1.5rem;
                    border: none;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    font-size: 0.95rem;
                }

                .btn-primary {
                    background: #0d9488;
                    color: white;
                    flex: 1;
                }

                .btn-primary:hover:not(:disabled) {
                    background: #0a8070;
                    transform: translateY(-2px);
                }

                .btn-primary:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .btn-secondary {
                    background: #e5e7eb;
                    color: #374151;
                    flex: 1;
                }

                .btn-secondary:hover {
                    background: #d1d5db;
                }

                .btn-success {
                    background: #16a34a;
                    color: white;
                    flex: 1;
                }

                .btn-success:hover {
                    background: #15803d;
                    transform: translateY(-2px);
                }
            `}</style>
        </div>
    );
}
