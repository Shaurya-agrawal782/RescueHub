import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from '../api/axios';

export default function SelectNGOPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [rescue, setRescue] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedNGO, setSelectedNGO] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchRescueDetails();
    }, [id]);

    const fetchRescueDetails = async () => {
        try {
            const response = await axios.get(`/rescue-requests/${id}`);
            setRescue(response.data);
            setLoading(false);
        } catch (err) {
            toast.error('Failed to load rescue details');
            setLoading(false);
            navigate('/home');
        }
    };

    const handleSelectNGO = async (ngoId) => {
        if (submitting) return;
        setSubmitting(true);

        try {
            const toastId = toast.loading('Assigning to NGO...');

            await axios.post(`/rescue-requests/${id}/assign`, { ngoId });

            toast.dismiss(toastId);
            toast.success('NGO assigned! Heading to chat...');

            setTimeout(() => {
                navigate(`/rescue/${id}/chat`);
            }, 1500);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to assign NGO');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="select-ngo-page">
                <div className="loading">Loading nearby NGOs...</div>
            </div>
        );
    }

    if (!rescue || !rescue.nearbyNGOs || rescue.nearbyNGOs.length === 0) {
        return (
            <div className="select-ngo-page">
                <div className="error-state">
                    <h2>😟 No NGOs Available</h2>
                    <p>Sorry, no rescue organizations found near your location within the service area.</p>
                    <p>Please try again or contact emergency services directly.</p>
                    <button onClick={() => navigate('/home')} className="btn-primary">
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    const sortedNGOs = [...rescue.nearbyNGOs].sort((a, b) => {
        // Sort by availability first
        if ((a.status === 'online') !== (b.status === 'online')) {
            return a.status === 'online' ? -1 : 1;
        }
        // Then by distance
        return a.distance - b.distance;
    });

    return (
        <div className="select-ngo-page">
            <div className="page-container">
                <div className="header">
                    <h1>🆘 Select Rescue Organization</h1>
                    <p>Choose which NGO you'd like to contact for rescue</p>
                </div>

                <div className="rescue-summary">
                    <div className="summary-item">
                        <span>🐾 Animal:</span>
                        <strong>{rescue.animalType.toUpperCase()}</strong>
                    </div>
                    <div className="summary-item">
                        <span>⚠️ Severity:</span>
                        <strong style={{
                            color: rescue.healthSeverity === 'CRITICAL' ? '#dc2626' : rescue.healthSeverity === 'SERIOUS' ? '#ea580c' : '#eab308'
                        }}>
                            {rescue.healthSeverity}
                        </strong>
                    </div>
                    <div className="summary-item">
                        <span>📍 Location:</span>
                        <strong>{rescue.reporterLocation.address}</strong>
                    </div>
                </div>

                <div className="ngos-list">
                    <h2>Available NGOs ({sortedNGOs.length})</h2>

                    {sortedNGOs.map((ngo) => (
                        <div
                            key={ngo.ngoId}
                            className={`ngo-card ${selectedNGO === ngo.ngoId ? 'selected' : ''}`}
                        >
                            <div className="ngo-header">
                                <div className="ngo-info">
                                    <h3>{ngo.name}</h3>
                                    <div className="ngo-meta">
                                        <span className={`status ${ngo.status}`}>
                                            {ngo.status === 'online' ? '🟢 Online' : '⚪ Offline'}
                                        </span>
                                        <span className="distance">
                                            📍 {ngo.distance.toFixed(1)}km away
                                        </span>
                                    </div>
                                </div>
                                <div className="ngo-rating">
                                    <div className="rating-stars">
                                        {'⭐'.repeat(Math.floor(ngo.rating))}
                                        {ngo.rating % 1 !== 0 && '✨'}
                                    </div>
                                    <span className="rating-value">
                                        {ngo.rating > 0 ? ngo.rating.toFixed(1) : 'New'} / 5
                                    </span>
                                </div>
                            </div>

                            <div className="ngo-details">
                                <div className="detail-item">
                                    <span className="label">📞 Phone:</span>
                                    <a href={`tel:${ngo.phone}`} className="link">
                                        {ngo.phone}
                                    </a>
                                </div>
                                <div className="detail-item">
                                    <span className="label">📧 Email:</span>
                                    <a href={`mailto:${ngo.email}`} className="link">
                                        {ngo.email}
                                    </a>
                                </div>
                            </div>

                            <div className="ngo-actions">
                                <button
                                    onClick={() => setSelectedNGO(ngo.ngoId)}
                                    className={`btn-select ${selectedNGO === ngo.ngoId ? 'active' : ''}`}
                                >
                                    {selectedNGO === ngo.ngoId ? '✓ Selected' : 'Select'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="action-buttons">
                    <button onClick={() => navigate('/home')} className="btn-secondary">
                        ← Back
                    </button>
                    <button
                        onClick={() => selectedNGO && handleSelectNGO(selectedNGO)}
                        className="btn-primary"
                        disabled={!selectedNGO || submitting}
                    >
                        {submitting ? '⏳ Assigning...' : '✓ Assign & Chat'}
                    </button>
                </div>
            </div>

            <style jsx>{`
                .select-ngo-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f3f4f6 0%, #ffffff 100%);
                    padding: 1rem;
                }

                .page-container {
                    max-width: 700px;
                    margin: 0 auto;
                }

                .header {
                    text-align: center;
                    margin-bottom: 2rem;
                }

                .header h1 {
                    margin: 0 0 0.5rem 0;
                    color: #1f2937;
                    font-size: 1.8rem;
                }

                .header p {
                    margin: 0;
                    color: #6b7280;
                    font-size: 0.95rem;
                }

                .rescue-summary {
                    background: white;
                    padding: 1.5rem;
                    border-radius: 12px;
                    margin-bottom: 2rem;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
                    border-left: 4px solid #0d9488;
                }

                .summary-item {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.75rem 0;
                    font-size: 0.95rem;
                }

                .summary-item span {
                    font-weight: 600;
                    color: #6b7280;
                }

                .summary-item strong {
                    color: #1f2937;
                }

                .ngos-list {
                    margin-bottom: 2rem;
                }

                .ngos-list h2 {
                    margin: 0 0 1rem 0;
                    color: #1f2937;
                    font-size: 1.2rem;
                }

                .ngo-card {
                    background: white;
                    border: 2px solid #e5e7eb;
                    border-radius: 12px;
                    padding: 1.5rem;
                    margin-bottom: 1rem;
                    transition: all 0.3s ease;
                    cursor: pointer;
                }

                .ngo-card:hover {
                    border-color: #0d9488;
                    box-shadow: 0 12px 24px rgba(13, 148, 136, 0.1);
                }

                .ngo-card.selected {
                    border-color: #0d9488;
                    background: #f0fdfa;
                    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
                }

                .ngo-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 1rem;
                }

                .ngo-info h3 {
                    margin: 0 0 0.5rem 0;
                    color: #1f2937;
                    font-size: 1.1rem;
                }

                .ngo-meta {
                    display: flex;
                    gap: 1rem;
                    font-size: 0.85rem;
                    color: #6b7280;
                }

                .status {
                    font-weight: 600;
                    padding: 0.25rem 0.75rem;
                    border-radius: 20px;
                    background: #f3f4f6;
                }

                .status.online {
                    background: #d1fae5;
                    color: #065f46;
                }

                .ngo-rating {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 0.25rem;
                }

                .rating-stars {
                    font-size: 1.2rem;
                    letter-spacing: 2px;
                }

                .rating-value {
                    font-size: 0.85rem;
                    color: #6b7280;
                    font-weight: 600;
                }

                .ngo-details {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                    margin-bottom: 1rem;
                    padding: 1rem;
                    background: #f9fafb;
                    border-radius: 8px;
                }

                .detail-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    font-size: 0.9rem;
                }

                .detail-item .label {
                    font-weight: 600;
                    color: #374151;
                }

                .link {
                    color: #0d9488;
                    text-decoration: none;
                    font-weight: 600;
                }

                .link:hover {
                    text-decoration: underline;
                }

                .ngo-actions {
                    display: flex;
                    gap: 0.5rem;
                }

                .btn-select {
                    flex: 1;
                    padding: 0.75rem;
                    border: 2px solid #e5e7eb;
                    background: white;
                    color: #374151;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.2s ease;
                }

                .btn-select:hover {
                    border-color: #0d9488;
                    color: #0d9488;
                }

                .btn-select.active {
                    background: #0d9488;
                    color: white;
                    border-color: #0d9488;
                }

                .action-buttons {
                    display: flex;
                    gap: 1rem;
                    margin-top: 2rem;
                }

                button {
                    flex: 1;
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
                }

                .btn-secondary:hover {
                    background: #d1d5db;
                }

                .loading {
                    text-align: center;
                    padding: 3rem 1rem;
                    color: #6b7280;
                    font-size: 1rem;
                }

                .error-state {
                    background: white;
                    border-radius: 12px;
                    padding: 2rem;
                    text-align: center;
                    margin-top: 2rem;
                }

                .error-state h2 {
                    margin: 0 0 1rem 0;
                    color: #1f2937;
                }

                .error-state p {
                    margin: 0.5rem 0;
                    color: #6b7280;
                }

                .error-state button {
                    margin-top: 1rem;
                    width: 200px;
                }
            `}</style>
        </div>
    );
}
