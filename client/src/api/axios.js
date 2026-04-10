import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    // For user/admin endpoints: use regular token
    // For NGO endpoints: use NGO token
    // Regular token takes priority if both exist

    const userToken = localStorage.getItem('token');
    const ngoToken = localStorage.getItem('ngoToken');

    // NGO endpoints should use NGO token
    if (config.url.includes('/ngo') && ngoToken) {
        config.headers.Authorization = `Bearer ${ngoToken}`;
        console.log('🚑 NGO interceptor: Using ngoToken for', config.url);
    } else if (userToken) {
        // Regular user token for all other endpoints
        config.headers.Authorization = `Bearer ${userToken}`;
        console.log('👤 User interceptor: Using token for', config.url);
    } else if (ngoToken && !userToken) {
        // Fallback to NGO token if no user token
        config.headers.Authorization = `Bearer ${ngoToken}`;
        console.log('🚑 Fallback to NGO token');
    }
    return config;
});

// Auto-logout on 401 (but not on login/register pages)
api.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err.response?.status === 401) {
            // Only auto-redirect if not already on login/register pages
            const currentPath = window.location.pathname;
            const isAuthPage = currentPath === '/login' || currentPath === '/register' ||
                               currentPath === '/ngo/login' || currentPath === '/ngo/register';

            if (!isAuthPage) {
                console.log('🚪 Unauthorized (401): Clearing tokens and redirecting to /login');
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                localStorage.removeItem('ngoToken');
                localStorage.removeItem('ngo');

                // Redirect to appropriate login page
                const isNGO = currentPath.startsWith('/ngo');
                window.location.href = isNGO ? '/ngo/login' : '/login';
            }
        }
        return Promise.reject(err);
    }
);

export default api;
