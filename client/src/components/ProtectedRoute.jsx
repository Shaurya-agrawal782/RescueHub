import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false }) {
    const { user } = useAuth();

    // Fallback to localStorage if context hasn't updated yet
    const userFromStorage = user || (() => {
        try {
            const stored = localStorage.getItem('user');
            console.log('⚠️ ProtectedRoute: Using localStorage fallback, stored user:', stored);
            return stored ? JSON.parse(stored) : null;
        } catch {
            console.error('❌ ProtectedRoute: Error parsing localStorage user');
            return null;
        }
    })();

    console.log('🔐 ProtectedRoute check:', {
        contextUser: user?.email,
        storageUser: userFromStorage?.email,
        adminOnly,
        userRole: userFromStorage?.role,
        allowed: !!userFromStorage && (!adminOnly || userFromStorage.role === 'admin')
    });

    if (!userFromStorage) {
        console.log('❌ ProtectedRoute: No user found, redirecting to /login');
        return <Navigate to="/login" replace />;
    }
    if (adminOnly && userFromStorage.role !== 'admin') {
        console.log('❌ ProtectedRoute: User is not admin, redirecting to /home');
        return <Navigate to="/home" replace />;
    }

    console.log('✅ ProtectedRoute: User authenticated, rendering children');
    return children;
}
