import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { usePortfolio } from '../context/PortfolioContext';
import { useAuth } from '../context/AuthContext';
import { getDisplayName, formatDate } from '../utils/portfolioHelpers';
import { getAxiosConfig } from '../utils/apiHelpers';
import { getProfilePicUrl, getProfilePicKey } from '../utils/imageHelpers';
import axios from 'axios';

const API_BASE = '/api';

// Animation variants
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.4, 0, 0.2, 1]
    }
  }
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { portfolio } = usePortfolio();
  const { isAuthenticated, user, logout, isAdmin } = useAuth();
  const [recentPortfolios, setRecentPortfolios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0 });
  const [profilePicKey, setProfilePicKey] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      loadRecentPortfolios();
    }
  }, [isAuthenticated, user?.id]);

  // Watch for profile picture updates
  useEffect(() => {
    if (user?.profilePic) {
      // Update key when profilePic changes to force image reload
      setProfilePicKey(prev => prev + 1);
    }
  }, [user?.profilePic]);

  const loadRecentPortfolios = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${API_BASE}/portfolios`,
        getAxiosConfig(user?.id)
      );
      const portfolios = response.data || [];
      
      // Sort by updatedAt and take first 3
      const sorted = portfolios.sort((a, b) => {
        const dateA = new Date(a.updatedAt || a.updated_at || 0);
        const dateB = new Date(b.updatedAt || b.updated_at || 0);
        return dateB - dateA;
      });
      
      setRecentPortfolios(sorted.slice(0, 3));
      setStats({
        total: portfolios.length,
        published: portfolios.filter(p => p.isPublished).length,
        drafts: portfolios.filter(p => !p.isPublished).length
      });
    } catch (error) {
      console.error('Error loading portfolios:', error);
      setRecentPortfolios([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePortfolioClick = (id) => {
    navigate(`/editor/${id}`);
  };

  // Gradient colors for portfolio thumbnails
  const gradientColors = [
    'from-blue-400 to-emerald-400',
    'from-orange-400 to-red-400',
    'from-purple-400 to-pink-400',
    'from-indigo-400 to-cyan-400',
    'from-yellow-400 to-orange-400'
  ];

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#0B0C15]' : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'} relative overflow-hidden`}>
      {/* Ambient Background Glows - Only show in dark mode */}
      {isDark && (
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/20 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        </div>
      )}

      {/* Floating Glass Navbar */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 left-0 right-0 z-50 mx-auto max-w-7xl px-4 py-4"
      >
        <div className={`${isDark ? 'bg-white/5 backdrop-blur-md border-white/10' : 'bg-white/80 backdrop-blur-md border-gray-200'} border rounded-2xl px-6 py-4 flex items-center justify-between shadow-xl`}>
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${isDark ? 'bg-black' : 'bg-white'} rounded-xl flex items-center justify-center shadow-lg overflow-hidden`}>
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
              <span className={`${isDark ? 'text-white' : 'text-gray-900'} font-bold text-lg hidden`}>AI</span>
            </div>
              <span className={`${isDark ? 'text-white' : 'text-gray-900'} font-semibold text-lg`}>Portfolio Builder</span>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`w-10 h-10 rounded-lg ${isDark ? 'bg-white/5 hover:bg-white/10 border-white/10' : 'bg-gray-100 hover:bg-gray-200 border-gray-300'} border flex items-center justify-center transition-colors`}
            >
              {isDark ? (
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* Auth Buttons / User Menu */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {isAdmin && (
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    isDark 
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-red-100 text-red-600 border border-red-200'
                  }`}>
                    ADMIN
                  </span>
                )}
                <div className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'} hidden sm:block`}>
                  {user?.name || user?.email}
                </div>
                <button
                  onClick={() => navigate('/profile/edit')}
                  className="relative group"
                  title="Edit Profile"
                >
                  {user?.profilePic ? (
                    <img
                      key={getProfilePicKey(user.profilePic, profilePicKey)}
                      src={getProfilePicUrl(user.profilePic)}
                      alt={user?.name || 'Profile'}
                      className="w-10 h-10 rounded-full object-cover border-2 border-transparent hover:border-violet-400 transition-all shadow-lg"
                      onError={(e) => {
                        // Fallback to initial if image fails to load
                        e.target.style.display = 'none';
                        if (e.target.nextElementSibling) {
                          e.target.nextElementSibling.style.display = 'flex';
                        }
                      }}
                    />
                  ) : null}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold shadow-lg border-2 border-transparent hover:border-violet-400 transition-all ${
                    isAdmin 
                      ? 'bg-gradient-to-br from-red-500 to-orange-500'
                      : 'bg-gradient-to-br from-violet-400 to-indigo-500'
                  } ${user?.profilePic ? 'hidden' : ''}`}>
                    {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  {/* Pencil Icon Overlay */}
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white dark:border-gray-800 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                </button>
                <button
                  onClick={logout}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                    isDark 
                      ? 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate('/login')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                    isDark 
                      ? 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  Login
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="px-4 py-2 bg-gradient-to-r from-violet-500 to-indigo-600 text-white text-sm font-medium rounded-lg hover:from-violet-600 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/30 flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <main className="pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* A. Welcome & Stats Card (Large - Left) */}
          <motion.div
            variants={item}
            className={`md:col-span-2 ${isDark ? 'bg-white/5 backdrop-blur-md border-white/10' : 'bg-white border-gray-200'} border rounded-3xl p-8 shadow-xl`}
          >
            <div className="mb-6">
              <h1 className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-2`}>
                Welcome back! 👋
              </h1>
              <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'} text-lg`}>
                Ready to create your next professional portfolio?
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div className={`${isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'} rounded-2xl p-4 border`}>
                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-1`}>{stats.total}</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Total Portfolios</div>
              </div>
              <div className={`${isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'} rounded-2xl p-4 border`}>
                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-1`}>{stats.published}</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Published</div>
              </div>
              <div className={`${isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'} rounded-2xl p-4 border`}>
                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-1`}>{stats.drafts}</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Drafts</div>
              </div>
            </div>

            {/* Quick Tips / Login Prompt */}
            {isAuthenticated ? (
              <div className={`mt-6 p-4 ${isDark ? 'bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border-violet-500/20' : 'bg-gradient-to-r from-violet-50 to-indigo-50 border-violet-200'} rounded-2xl border`}>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  💡 <strong>Tip:</strong> Use AI enhancement to polish your content and make it ATS-friendly.
                </p>
              </div>
            ) : (
              <div className={`mt-6 p-4 ${isDark ? 'bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border-violet-500/20' : 'bg-gradient-to-r from-violet-50 to-indigo-50 border-violet-200'} rounded-2xl border`}>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-3`}>
                  🔒 <strong>Sign in required:</strong> Create an account to start building your portfolio.
                </p>
                <button
                  onClick={() => navigate('/login')}
                  className="px-4 py-2 bg-gradient-to-r from-violet-500 to-indigo-600 text-white text-sm font-medium rounded-lg hover:from-violet-600 hover:to-indigo-700 transition-all shadow-lg flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  Sign Up Free
                </button>
              </div>
            )}
          </motion.div>

          {/* B. Create New Portfolio (Tall - Right) */}
          <motion.div
            variants={item}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              if (isAuthenticated) {
                navigate('/templates');
              } else {
                navigate('/login');
              }
            }}
            className="md:row-span-2 bg-gradient-to-br from-violet-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-violet-900/20 cursor-pointer flex flex-col justify-between group relative overflow-hidden"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full blur-2xl" />
            </div>

            <div className="relative z-10">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm group-hover:scale-110 transition-transform shadow-lg">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold mb-3">Create New Portfolio</h2>
              <p className="text-violet-100 text-base opacity-90 leading-relaxed">
                Start from scratch with our 18+ ATS-friendly templates. Choose from modern, creative, or minimal designs.
              </p>
            </div>
            
            <div className="relative z-10 mt-8 flex items-center text-base font-medium opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
              Start Now →
            </div>
          </motion.div>

          {/* C. Recent Projects (List Card) */}
          <motion.div
            variants={item}
            className={`md:col-span-2 ${isDark ? 'bg-white/5 backdrop-blur-md border-white/10' : 'bg-white border-gray-200'} border rounded-3xl p-8 shadow-xl`}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Recent Projects</h3>
              <button
                onClick={() => navigate('/my-portfolios')}
                className="text-sm text-violet-500 hover:text-violet-600 dark:text-violet-400 dark:hover:text-violet-300 font-medium transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                View All →
              </button>
            </div>
            
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-16 bg-white/5 rounded-2xl" />
                  </div>
                ))}
              </div>
            ) : recentPortfolios.length > 0 ? (
              <div className="space-y-3">
                {recentPortfolios.map((portfolio, index) => (
                  <motion.div
                    key={portfolio.id || portfolio._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.01, x: 4 }}
                    onClick={() => handlePortfolioClick(portfolio.id || portfolio._id)}
                    className={`flex items-center justify-between p-4 rounded-2xl transition-all cursor-pointer group border ${
                      isDark 
                        ? 'hover:bg-white/5 border-white/5 hover:border-white/10'
                        : 'hover:bg-gray-50 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradientColors[index % gradientColors.length]} overflow-hidden shadow-lg flex-shrink-0`}>
                        <div className="w-full h-full flex items-center justify-center text-white font-bold text-lg">
                          {getDisplayName(portfolio.name).charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-1 truncate`}>
                          {getDisplayName(portfolio.name)}
                        </h4>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} truncate`}>
                          {formatDate(portfolio.updatedAt || portfolio.updated_at)} • {portfolio.templateId || 'Template'}
                        </p>
                      </div>
                    </div>
                    <button className={`p-2 rounded-full transition-colors opacity-0 group-hover:opacity-100 ml-4 ${
                      isDark ? 'hover:bg-white/10' : 'hover:bg-gray-200'
                    }`}>
                      <svg className={`w-5 h-5 transition-colors ${isDark ? 'text-gray-400 group-hover:text-white' : 'text-gray-500 group-hover:text-gray-700'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className={`w-16 h-16 ${isDark ? 'bg-white/5' : 'bg-gray-100'} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <svg className={`w-8 h-8 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'} mb-2`}>No portfolios yet</p>
                <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Create your first portfolio to get started</p>
              </div>
            )}
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
