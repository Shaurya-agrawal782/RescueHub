import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const stored = localStorage.getItem('user');
            console.log('🔍 AuthContext initializing, stored user:', stored);
            return stored ? JSON.parse(stored) : null;
        } catch (e) {
            console.error('❌ Error parsing user from localStorage:', e);
            return null;
        }
    });

    const login = (userData) => {
        console.log('💾 AuthContext.login called with:', userData);
        // Clear NGO tokens when regular user logs in
        localStorage.removeItem('ngoToken');
        localStorage.removeItem('ngo');
        // Store user tokens
        localStorage.setItem('token', userData.token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        console.log('💾 AuthContext.login complete, user state set to:', userData.name);
    };

    const logout = () => {
        // Clear all tokens
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('ngoToken');
        localStorage.removeItem('ngo');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAdmin: user?.role === 'admin' }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
