import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';

export default function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const { isDark } = useTheme();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isLogin) {
        // Login
        if (!formData.email || !formData.password) {
          showToast('Please fill in all fields', 'error');
          setIsLoading(false);
          return;
        }
        
        try {
          // Login - automatically detects admin if credentials match
          const isAdmin = await login(formData.email, formData.password);
          if (isAdmin) {
            showToast('Admin logged in successfully!', 'success');
          } else {
            showToast('Logged in successfully!', 'success');
          }
          navigate('/dashboard');
        } catch (error) {
          showToast(
            error.response?.data?.error || 'Login failed. Please check your credentials.',
            'error'
          );
        }
      } else {
        // Signup
        if (!formData.name || !formData.email || !formData.password) {
          showToast('Please fill in all fields', 'error');
          setIsLoading(false);
          return;
        }
        if (formData.password.length < 6) {
          showToast('Password must be at least 6 characters', 'error');
          setIsLoading(false);
          return;
        }
        
        try {
          await register(formData.name, formData.email, formData.password);
          showToast('Account created successfully!', 'success');
          navigate('/dashboard');
        } catch (error) {
          showToast(
            error.response?.data?.error || 'Registration failed. Please try again.',
            'error'
          );
        }
      }
    } catch (error) {
      showToast('Authentication failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#0B0C15]' : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'} flex items-center justify-center p-4`}>
      {/* Ambient Background Glows - Only in dark mode */}
      {isDark && (
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/20 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`${isDark ? 'bg-white/5 backdrop-blur-md border-white/10' : 'bg-white border-gray-200'} border rounded-3xl p-8 w-full max-w-md shadow-xl relative z-10`}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className={`w-16 h-16 ${isDark ? 'bg-black' : 'bg-white'} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg overflow-hidden`}>
            {/* Try to load Logo.png, fallback to text "AI" */}
            <img 
              src="/Logo.png" 
              alt="Portfolio Builder" 
              className="w-full h-full object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
                if (e.target.nextElementSibling) {
                  e.target.nextElementSibling.style.display = 'block';
                }
              }}
            />
            <span className={`${isDark ? 'text-white' : 'text-gray-900'} font-bold text-2xl hidden`}>AI</span>
          </div>
          <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-2`}>
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {isLogin 
              ? 'Sign in to continue' 
              : 'Start building your portfolio'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                Full Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`w-full px-4 py-3 rounded-lg border ${
                  isDark 
                    ? 'bg-white/5 border-white/10 text-white placeholder-gray-500'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                } focus:ring-2 focus:ring-violet-500 focus:border-transparent`}
                placeholder="John Doe"
                required={!isLogin}
              />
            </div>
          )}

          <div>
            <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={`w-full px-4 py-3 rounded-lg border ${
                isDark 
                  ? 'bg-white/5 border-white/10 text-white placeholder-gray-500'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
              } focus:ring-2 focus:ring-violet-500 focus:border-transparent`}
              placeholder="john@example.com"
              required
            />
          </div>

          <div>
            <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className={`w-full px-4 py-3 rounded-lg border ${
                isDark 
                  ? 'bg-white/5 border-white/10 text-white placeholder-gray-500'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
              } focus:ring-2 focus:ring-violet-500 focus:border-transparent`}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-6 py-3 bg-gradient-to-r from-violet-500 to-indigo-600 text-white rounded-lg hover:from-violet-600 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/30 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                {isLogin ? 'Signing in...' : 'Creating account...'}
              </>
            ) : (
              isLogin ? 'Sign In' : 'Create Account'
            )}
          </button>
        </form>

        {/* Toggle Login/Signup */}
        <div className="mt-6 text-center">
          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setFormData({ email: '', password: '', name: '' });
              }}
              className="text-violet-500 hover:text-violet-600 dark:text-violet-400 dark:hover:text-violet-300 font-medium"
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>

        {/* Back to Dashboard */}
        <div className="mt-4 text-center">
          <Link
            to="/dashboard"
            className={`text-sm ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}
          >
            ← Back to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

