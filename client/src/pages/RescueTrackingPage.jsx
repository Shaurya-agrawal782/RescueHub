import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from '../api/axios';

export default function RescueTrackingPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [rescue, setRescue] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRescueDetails();
        const interval = setInterval(fetchRescueDetails, 3000);
        return () => clearInterval(interval);
    }, [id]);

    const fetchRescueDetails = async () => {
        try {
            const response = await axios.get(`/rescue-requests/${id}`);
            setRescue(response.data);
            setLoading(false);
        } catch (err) {
            toast.error('Failed to load rescue details');
        }
    };

    if (loading || !rescue) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
    }

    const statusTimeline = [
        { status: 'PENDING', label: 'Report Submitted', icon: '📝' },
        { status: 'ASSIGNED', label: 'NGO Assigned', icon: '✓' },
        { status: 'ACCEPTED', label: 'NGO Accepted', icon: '✓' },
        { status: 'IN_PROGRESS', label: 'Rescue In Progress', icon: '🚗' },
        { status: 'COMPLETED', label: 'Rescue Completed', icon: '✓' }
    ];

    const getStatusIndex = () => {
        const statusMap = {
            'PENDING': 0,
            'ASSIGNED': 1,
            'ACCEPTED': 2,
            'IN_PROGRESS': 3,
            'RESCUED': 4,
            'COMPLETED': 4,
            'REJECTED': -1
        };
        return statusMap[rescue.status] || 0;
    };

    const currentStatusIndex = getStatusIndex();

    return (
        <div className="rescue-tracking-page">
            <div className="tracking-container">
                <button onClick={() => navigate(-1)} className="btn-back">← Back</button>

                <h1>🔍 Rescue Tracking</h1>

                {/* Animal & NGO Info */}
                <div className="info-card">
                    <div className="info-row">
                        <span>🐾 Animal:</span>
                        <strong>{rescue.animalType.toUpperCase()}</strong>
                    </div>
                    <div className="info-row">
                        <span>🏥 Organization:</span>
                        <strong>{rescue.assignedNGO?.name || 'N/A'}</strong>
                    </div>
                    <div className="info-row">
                        <span>⚠️ Severity:</span>
                        <span style={{
                            color: rescue.healthSeverity === 'CRITICAL' ? '#dc2626' : rescue.healthSeverity === 'SERIOUS' ? '#ea580c' : '#eab308',
                            fontWeight: '600'
                        }}>
                            {rescue.healthSeverity}
                        </span>
                    </div>
                    <div className="info-row">
                        <span>📍 Location:</span>
                        <strong>{rescue.reporterLocation?.address}</strong>
                    </div>
                </div>

                {/* Status Timeline */}
                <div className="timeline">
                    <h3>Rescue Progress</h3>
                    <div className="timeline-items">
                        {statusTimeline.map((item, idx) => (
                            <div key={item.status} className={`timeline-item ${idx <= currentStatusIndex ? 'completed' : ''}`}>
                                <div className="timeline-marker">
                                    <div className="marker-circle">
                                        {idx < currentStatusIndex ? '✓' : item.icon}
                                    </div>
                                </div>
                                <div className="timeline-content">
                                    <div className="timeline-label">{item.label}</div>
                                    <div className="timeline-status">{item.status}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Rescue Updates */}
                {rescue.rescueUpdates && rescue.rescueUpdates.length > 0 && (
                    <div className="updates-section">
                        <h3>Rescue Updates</h3>
                        <div className="updates-list">
                            {rescue.rescueUpdates.map((update, idx) => (
                                <div key={idx} className="update-item">
                                    <div className="update-header">
                                        <span className="update-status">{update.status}</span>
                                        <span className="update-time">
                                            {new Date(update.timestamp).toLocaleString()}
                                        </span>
                                    </div>
                                    {update.notes && (
                                        <p className="update-notes">{update.notes}</p>
                                    )}
                                    {update.photoUrls && update.photoUrls.length > 0 && (
                                        <div className="update-photos">
                                            {update.photoUrls.map((photo, pidx) => (
                                                <img key={pidx} src={photo} alt={`Update ${pidx}`} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Rescued Animal Info (if completed) */}
                {rescue.status === 'COMPLETED' && rescue.rating && (
                    <div className="completed-section">
                        <h3>✓ Rescue Completed</h3>
                        <div className="rating-display">
                            <div className="stars">
                                {'⭐'.repeat(rescue.rating.score)}
                            </div>
                            <p className="rating-score">{rescue.rating.score} out of 5 stars</p>
                            {rescue.rating.review && (
                                <p className="rating-review">"{rescue.rating.review}"</p>
                            )}
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="action-buttons">
                    <button onClick={() => navigate(`/rescue/${id}/chat`)} className="btn-primary">
                        💬 Chat with NGO
                    </button>
                    {rescue.status === 'COMPLETED' && (
                        <button onClick={() => navigate(`/rescue/${id}/rate`)} className="btn-secondary">
                            ⭐ Rate Rescue
                        </button>
                    )}
                    <button onClick={() => navigate('/my-reports')} className="btn-tertiary">
                        View All Reports
                    </button>
                </div>
            </div>

            <style jsx>{`
                .rescue-tracking-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f3f4f6 0%, #ffffff 100%);
                    padding: 1rem;
                }

                .tracking-container {
                    max-width: 700px;
                    margin: 0 auto;
                }

                .btn-back {
                    background: none;
                    border: none;
                    color: #0d9488;
                    cursor: pointer;
                    font-weight: 600;
                    font-size: 1rem;
                    margin-bottom: 1rem;
                }

                h1 {
                    margin: 0 0 2rem 0;
                    color: #1f2937;
                    text-align: center;
                }

                .info-card {
                    background: white;
                    border-radius: 12px;
                    padding: 1.5rem;
                    margin-bottom: 2rem;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
                    border-left: 4px solid #0d9488;
                }

                .info-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.75rem 0;
                    border-bottom: 1px solid #f3f4f6;
                    font-size: 0.95rem;
                }

                .info-row:last-child {
                    border-bottom: none;
                }

                .info-row span {
                    font-weight: 600;
                    color: #6b7280;
                }

                .info-row strong {
                    color: #1f2937;
                }

                .timeline {
                    background: white;
                    border-radius: 12px;
                    padding: 1.5rem;
                    margin-bottom: 2rem;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
                }

                .timeline h3 {
                    margin: 0 0 1.5rem 0;
                    color: #1f2937;
                    font-size: 1.1rem;
                }

                .timeline-items {
                    position: relative;
                    padding-left: 40px;
                }

                .timeline-items::before {
                    content: '';
                    position: absolute;
                    left: 15px;
                    top: 0;
                    height: 100%;
                    width: 2px;
                    background: #e5e7eb;
                }

                .timeline-item {
                    position: relative;
                    margin-bottom: 1.5rem;
                    opacity: 0.5;
                    transition: opacity 0.3s ease;
                }

                .timeline-item.completed {
                    opacity: 1;
                }

                .timeline-marker {
                    position: absolute;
                    left: -40px;
                    top: 0;
                }

                .marker-circle {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    background: white;
                    border: 2px solid #d1d5db;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    color: #6b7280;
                    transition: all 0.3s ease;
                }

                .timeline-item.completed .marker-circle {
                    background: #0d9488;
                    border-color: #0d9488;
                    color: white;
                }

                .timeline-content {
                    padding-left: 1rem;
                }

                .timeline-label {
                    font-weight: 600;
                    color: #1f2937;
                    font-size: 0.95rem;
                }

                .timeline-status {
                    font-size: 0.85rem;
                    color: #9ca3af;
                    margin-top: 0.25rem;
                }

                .updates-section {
                    background: white;
                    border-radius: 12px;
                    padding: 1.5rem;
                    margin-bottom: 2rem;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
                }

                .updates-section h3 {
                    margin: 0 0 1rem 0;
                    color: #1f2937;
                    font-size: 1rem;
                }

                .updates-list {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .update-item {
                    padding: 1rem;
                    background: #f9fafb;
                    border-radius: 8px;
                    border-left: 3px solid #0d9488;
                }

                .update-header {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 0.5rem;
                }

                .update-status {
                    font-weight: 600;
                    color: #0d9488;
                    font-size: 0.9rem;
                }

                .update-time {
                    font-size: 0.85rem;
                    color: #6b7280;
                }

                .update-notes {
                    margin: 0.5rem 0 0 0;
                    color: #374151;
                    font-size: 0.9rem;
                    line-height: 1.4;
                }

                .update-photos {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
                    gap: 0.5rem;
                    margin-top: 0.75rem;
                }

                .update-photos img {
                    width: 100%;
                    height: 80px;
                    object-fit: cover;
                    border-radius: 6px;
                }

                .completed-section {
                    background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
                    border-radius: 12px;
                    padding: 1.5rem;
                    margin-bottom: 2rem;
                    text-align: center;
                }

                .completed-section h3 {
                    margin: 0 0 1rem 0;
                    color: #065f46;
                    font-size: 1.1rem;
                }

                .rating-display {
                    background: white;
                    border-radius: 8px;
                    padding: 1rem;
                }

                .stars {
                    font-size: 1.5rem;
                    letter-spacing: 2px;
                    margin-bottom: 0.5rem;
                }

                .rating-score {
                    margin: 0;
                    color: #065f46;
                    font-weight: 600;
                }

                .rating-review {
                    margin: 0.5rem 0 0 0;
                    color: #047857;
                    font-style: italic;
                    font-size: 0.9rem;
                }

                .action-buttons {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                    margin-top: 2rem;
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
                }

                .btn-primary:hover {
                    background: #0a8070;
                    transform: translateY(-2px);
                }

                .btn-secondary {
                    background: #f59e0b;
                    color: white;
                }

                .btn-secondary:hover {
                    background: #d97706;
                }

                .btn-tertiary {
                    background: #e5e7eb;
                    color: #374151;
                }

                .btn-tertiary:hover {
                    background: #d1d5db;
                }
            `}</style>
        </div>
    );
}
