import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
    const navigate = useNavigate();
    const { user } = useAuth();

    // If user is already logged in, redirect to home
    if (user) {
        console.log('👤 LandingPage: User already logged in, redirecting to /home');
        navigate('/home', { replace: true });
        return null;
    }

    console.log('📄 LandingPage: Rendering for unauthenticated user');

    return (
        <div style={{
            minHeight: '100vh', background: '#112211', display: 'flex',
            flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            position: 'relative', overflow: 'hidden',
        }}>
            {/* Background */}
            <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `url('https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=1600')`,
                backgroundSize: 'cover', backgroundPosition: 'center',
                opacity: 0.2,
            }} />
            {/* Content */}
            <div className="fade-in" style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '0 24px' }}>
                <div style={{ fontSize: 80, marginBottom: 24, animation: 'fadeIn 1s ease' }}>🐾</div>
                <h1 style={{ color: 'white', fontSize: 'clamp(2rem,6vw,4rem)', fontWeight: 900, letterSpacing: '-1px', lineHeight: 1.1 }}>
                    Click. Report. Rescue.
                </h1>
                <p style={{ color: '#a7f3d0', marginTop: 16, fontSize: 18, maxWidth: 460, margin: '16px auto 40px' }}>
                    Be a hero for animals in need. Your report can be the difference between life and death.
                </p>
                <button
                    onClick={() => navigate('/login')}
                    style={{
                        background: '#13ec13', color: '#112211', padding: '16px 48px',
                        borderRadius: 16, fontSize: 20, fontWeight: 800, border: 'none',
                        cursor: 'pointer', boxShadow: '0 0 20px rgba(19,236,19,0.4)',
                        transition: 'transform 0.2s',
                    }}
                    onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                    onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                >
                    Get Started
                </button>
            </div>
            {/* Floating paws */}
            {['🐾', '🐾', '🐾'].map((p, i) => (
                <span key={i} style={{
                    position: 'absolute', fontSize: 32, opacity: 0.3,
                    top: `${20 + i * 25}%`, left: `${10 + i * 30}%`,
                    animation: `pawFall ${4 + i}s linear infinite`, animationDelay: `${i * 1.5}s`
                }}>{p}</span>
            ))}
        </div>
    );
}
