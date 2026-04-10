import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import ReportPage from './pages/ReportPage';
import MapPage from './pages/MapPage';
import AdoptPage from './pages/AdoptPage';
import MyReportsPage from './pages/MyReportsPage';
import AdminDashboard from './pages/AdminDashboard';
import SettingsPage from './pages/SettingsPage';
import NotificationsPage from './pages/NotificationsPage';
import LiveReportPage from './pages/LiveReportPage';
import SelectNGOPage from './pages/SelectNGOPage';
import RescueChatPage from './pages/RescueChatPage';
import RescueTrackingPage from './pages/RescueTrackingPage';
import AdminPanelPage from './pages/AdminPanelPage';
import NGOLoginPage from './pages/NGOLoginPage';
import NGORegisterPage from './pages/NGORegisterPage';
import NGODashboard from './pages/NGODashboard';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Toaster position="top-center" />
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/ngo/login" element={<NGOLoginPage />} />
                    <Route path="/ngo/register" element={<NGORegisterPage />} />
                    <Route path="/ngo/dashboard" element={<NGODashboard />} />
                    <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
                    <Route path="/report" element={<ProtectedRoute><ReportPage /></ProtectedRoute>} />
                    <Route path="/report-live" element={<ProtectedRoute><LiveReportPage /></ProtectedRoute>} />
                    <Route path="/rescue/:id/select-ngo" element={<ProtectedRoute><SelectNGOPage /></ProtectedRoute>} />
                    <Route path="/rescue/:id/chat" element={<ProtectedRoute><RescueChatPage /></ProtectedRoute>} />
                    <Route path="/rescue/:id/track" element={<ProtectedRoute><RescueTrackingPage /></ProtectedRoute>} />
                    <Route path="/map" element={<ProtectedRoute><MapPage /></ProtectedRoute>} />
                    <Route path="/adopt" element={<ProtectedRoute><AdoptPage /></ProtectedRoute>} />
                    <Route path="/my-reports" element={<ProtectedRoute><MyReportsPage /></ProtectedRoute>} />
                    <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPanelPage /></ProtectedRoute>} />
                    <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
                    <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
