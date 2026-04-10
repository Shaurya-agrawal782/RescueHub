import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function RescueChatPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [rescue, setRescue] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetchRescueDetails();
        fetchMessages();

        // Poll for messages every 2 seconds
        const interval = setInterval(fetchMessages, 2000);
        return () => clearInterval(interval);
    }, [id]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchRescueDetails = async () => {
        try {
            const response = await axios.get(`/rescue-requests/${id}`);
            setRescue(response.data);
            setLoading(false);
        } catch (err) {
            toast.error('Failed to load rescue details');
            navigate('/home');
        }
    };

    const fetchMessages = async () => {
        try {
            const response = await axios.get(`/rescue-requests/${id}/messages`);
            setMessages(response.data);
        } catch (err) {
            console.error('Error fetching messages');
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || sending) return;

        setSending(true);
        try {
            await axios.post(`/rescue-requests/${id}/messages`, {
                sender: 'user',
                senderId: user._id,
                senderName: user.name,
                content: newMessage
            });

            setNewMessage('');
            fetchMessages();
            toast.success('Message sent');
        } catch (err) {
            toast.error('Failed to send message');
        } finally {
            setSending(false);
        }
    };

    if (loading) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading chat...</div>;
    }

    if (!rescue) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Rescue not found</div>;
    }

    const ngo = rescue.assignedNGO;

    return (
        <div className="rescue-chat-page">
            <div className="chat-container">
                {/* Header */}
                <div className="chat-header">
                    <div className="header-back">
                        <button onClick={() => navigate(-1)} className="btn-back">
                            ← Back
                        </button>
                    </div>
                    <div className="header-info">
                        <h2>{ngo?.name || 'NGO'}</h2>
                        <span className={`status-badge ${ngo?.status}`}>
                            {ngo?.status === 'online' ? '🟢 Online' : '⚪ Offline'}
                        </span>
                    </div>
                    <div className="header-actions">
                        <a href={`tel:${ngo?.phone}`} className="btn-call" title="Call NGO">
                            📞
                        </a>
                    </div>
                </div>

                {/* Rescue Status */}
                <div className="rescue-status-bar">
                    <div className="status-badge-large" style={{
                        background: rescue.status === 'COMPLETED' ? '#16a34a' :
                            rescue.status === 'IN_PROGRESS' ? '#0d9488' :
                            rescue.status === 'ACCEPTED' ? '#0369a1' : '#eab308'
                    }}>
                        {rescue.status}
                    </div>
                    <div className="animal-info">
                        <span className="animal-type">🐾 {rescue.animalType.toUpperCase()}</span>
                        <span className="animal-severity" style={{
                            color: rescue.healthSeverity === 'CRITICAL' ? '#dc2626' : rescue.healthSeverity === 'SERIOUS' ? '#ea580c' : '#eab308'
                        }}>
                            {rescue.healthSeverity}
                        </span>
                    </div>
                </div>

                {/* Messages */}
                <div className="messages-container">
                    {messages.length === 0 ? (
                        <div className="no-messages">
                            <div className="empty-state">
                                💬 <br />No messages yet. Start the conversation!
                            </div>
                        </div>
                    ) : (
                        messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`message ${msg.sender === 'user' ? 'user-message' : 'ngo-message'}`}
                            >
                                <div className="message-bubble">
                                    <div className="message-sender">{msg.senderName}</div>
                                    <div className="message-content">{msg.content}</div>
                                    <div className="message-time">
                                        {new Date(msg.timestamp || msg.createdAt).toLocaleTimeString([], {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form onSubmit={sendMessage} className="message-input-form">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        disabled={sending}
                        className="message-input"
                    />
                    <button type="submit" disabled={sending || !newMessage.trim()} className="btn-send">
                        {sending ? '⏳' : '➤'}
                    </button>
                </form>

                {/* Quick Actions */}
                <div className="quick-actions">
                    {rescue.status !== 'COMPLETED' && (
                        <>
                            <button onClick={() => navigate(`/rescue/${id}/track`)} className="btn-track">
                                📍 Track Rescue
                            </button>
                            {rescue.status === 'COMPLETED' && (
                                <button onClick={() => navigate(`/rescue/${id}/rate`)} className="btn-rate">
                                    ⭐ Rate NGO
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>

            <style jsx>{`
                .rescue-chat-page {
                    height: 100vh;
                    display: flex;
                    background: #f3f4f6;
                }

                .chat-container {
                    width: 100%;
                    max-width: 600px;
                    margin: 0 auto;
                    display: flex;
                    flex-direction: column;
                    background: white;
                    box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
                }

                .chat-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 1rem;
                    border-bottom: 1px solid #e5e7eb;
                    background: linear-gradient(135deg, #0d9488 0%, #0a8070 100%);
                    color: white;
                }

                .header-back, .header-actions {
                    display: flex;
                    align-items: center;
                }

                .header-info {
                    flex: 1;
                    margin: 0 1rem;
                }

                .header-info h2 {
                    margin: 0;
                    font-size: 1.1rem;
                }

                .status-badge {
                    display: inline-block;
                    font-size: 0.8rem;
                    padding: 0.25rem 0.75rem;
                    border-radius: 20px;
                    margin-top: 0.25rem;
                    background: rgba(255, 255, 255, 0.3);
                }

                .btn-back, .btn-call {
                    background: none;
                    border: none;
                    color: white;
                    cursor: pointer;
                    font-size: 1.1rem;
                    padding: 0.5rem;
                }

                .rescue-status-bar {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 0.75rem 1rem;
                    background: #f9fafb;
                    border-bottom: 1px solid #e5e7eb;
                    flex-wrap: wrap;
                }

                .status-badge-large {
                    color: white;
                    padding: 0.5rem 1rem;
                    border-radius: 8px;
                    font-weight: 600;
                    font-size: 0.9rem;
                }

                .animal-info {
                    display: flex;
                    gap: 0.75rem;
                    font-size: 0.9rem;
                    color: #374151;
                }

                .animal-type {
                    font-weight: 600;
                }

                .animal-severity {
                    font-weight: 600;
                }

                .messages-container {
                    flex: 1;
                    overflow-y: auto;
                    padding: 1rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .no-messages {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                }

                .empty-state {
                    text-align: center;
                    color: #9ca3af;
                    font-size: 1rem;
                }

                .message {
                    display: flex;
                    margin-bottom: 0.5rem;
                }

                .message.user-message {
                    justify-content: flex-end;
                }

                .message.ngo-message {
                    justify-content: flex-start;
                }

                .message-bubble {
                    max-width: 75%;
                    padding: 0.75rem 1rem;
                    border-radius: 12px;
                    background: #e5e7eb;
                    color: #1f2937;
                }

                .message.user-message .message-bubble {
                    background: #0d9488;
                    color: white;
                    border-radius: 12px 4px 12px 12px;
                }

                .message.ngo-message .message-bubble {
                    background: #f3f4f6;
                    color: #1f2937;
                    border-radius: 4px 12px 12px 12px;
                }

                .message-sender {
                    font-size: 0.75rem;
                    opacity: 0.7;
                    margin-bottom: 0.25rem;
                    font-weight: 600;
                }

                .message-content {
                    font-size: 0.95rem;
                    line-height: 1.4;
                    word-wrap: break-word;
                }

                .message-time {
                    font-size: 0.7rem;
                    opacity: 0.6;
                    margin-top: 0.4rem;
                }

                .message-input-form {
                    display: flex;
                    gap: 0.5rem;
                    padding: 1rem;
                    border-top: 1px solid #e5e7eb;
                    background: white;
                }

                .message-input {
                    flex: 1;
                    padding: 0.75rem 1rem;
                    border: 2px solid #e5e7eb;
                    border-radius: 24px;
                    font-size: 0.95rem;
                    font-family: inherit;
                    outline: none;
                    transition: border-color 0.2s ease;
                }

                .message-input:focus {
                    border-color: #0d9488;
                }

                .message-input:disabled {
                    opacity: 0.5;
                }

                .btn-send {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: #0d9488;
                    color: white;
                    border: none;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.2rem;
                    transition: all 0.2s ease;
                }

                .btn-send:hover:not(:disabled) {
                    background: #0a8070;
                    transform: scale(1.05);
                }

                .btn-send:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .quick-actions {
                    display: flex;
                    gap: 0.5rem;
                    padding: 0.75rem 1rem;
                    background: #f9fafb;
                    border-top: 1px solid #e5e7eb;
                    justify-content: center;
                }

                .btn-track, .btn-rate {
                    padding: 0.5rem 1rem;
                    border: none;
                    border-radius: 6px;
                    background: #0d9488;
                    color: white;
                    cursor: pointer;
                    font-size: 0.9rem;
                    font-weight: 600;
                    transition: all 0.2s ease;
                }

                .btn-track:hover, .btn-rate:hover {
                    background: #0a8070;
                }

                @media (max-height: 600px) {
                    .messages-container {
                        padding: 0.5rem;
                    }
                    .message-bubble {
                        padding: 0.5rem 0.75rem;
                    }
                }

                ::-webkit-scrollbar {
                    width: 6px;
                }

                ::-webkit-scrollbar-track {
                    background: transparent;
                }

                ::-webkit-scrollbar-thumb {
                    background: #d1d5db;
                    border-radius: 3px;
                }

                ::-webkit-scrollbar-thumb:hover {
                    background: #9ca3af;
                }
            `}</style>
        </div>
    );
}
