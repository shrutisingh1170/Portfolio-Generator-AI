import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { PortfolioProvider } from './context/PortfolioContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DeviceViewProvider } from './context/DeviceViewContext';
import Dashboard from './pages/Dashboard';
import TemplateSelect from './pages/TemplateSelect';
import PortfolioList from './pages/PortfolioList';
import Editor from './pages/Editor';
import Login from './pages/Login';
import PublicPortfolioView from './pages/PublicPortfolioView';
import ProfileEdit from './pages/ProfileEdit';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <DeviceViewProvider>
            <PortfolioProvider>
              <Router>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/templates" element={<TemplateSelect />} />
                <Route
                  path="/my-portfolios"
                  element={
                    <ProtectedRoute>
                      <PortfolioList />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/editor/:id"
                  element={
                    <ProtectedRoute>
                      <Editor />
                    </ProtectedRoute>
                  }
                />
                <Route path="/login" element={<Login />} />
                <Route path="/p/:slug" element={<PublicPortfolioView />} />
                <Route
                  path="/profile/edit"
                  element={
                    <ProtectedRoute>
                      <ProfileEdit />
                    </ProtectedRoute>
                  }
                />
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
              </Routes>
              </Router>
            </PortfolioProvider>
          </DeviceViewProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;

