import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { templates } from '../data/templates';
import TemplateCard from '../components/TemplateCard';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { renderPortfolio } from '../utils/portfolioRenderer';
import { getSamplePortfolio } from '../utils/portfolioHelpers';
import { getAxiosConfig } from '../utils/apiHelpers';
import { getProfilePicUrl, getProfilePicKey } from '../utils/imageHelpers';
import axios from 'axios';

const API_BASE = '/api';

export default function TemplateSelect() {
  const navigate = useNavigate();
  const { applyTemplate, updatePortfolio } = usePortfolio();
  const { showToast } = useToast();
  const { isDark, toggleTheme } = useTheme();
  const { isAuthenticated, user, logout, isAdmin } = useAuth();
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [portfolioName, setPortfolioName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [profilePicKey, setProfilePicKey] = useState(0);

  const categories = ['all', 'ats', 'modern', 'creative', 'minimal'];
  const categoryLabels = {
    all: 'All Templates',
    ats: 'ATS-Friendly',
    modern: 'Modern',
    creative: 'Creative',
    minimal: 'Minimal'
  };

  // Watch for profile picture updates
  useEffect(() => {
    if (user?.profilePic) {
      // Update key when profilePic changes to force image reload
      setProfilePicKey(prev => prev + 1);
    }
  }, [user?.profilePic]);

  const filteredTemplates = templates.filter(template => {
    const matchesCategory = filter === 'all' || template.category === filter;
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleTemplateSelect = (template) => {
    if (!isAuthenticated) {
      showToast('Please sign in to create a portfolio', 'warning');
      navigate('/login');
      return;
    }
    setSelectedTemplate(template);
    setShowModal(true);
    setPortfolioName('');
  };

  const handlePreview = (template) => {
    setPreviewTemplate(template);
    setShowPreviewModal(true);
  };

  // Handle ESC key for modals
  useEffect(() => {
    function handleEscapeKey(event) {
      if (event.key === 'Escape') {
        if (showPreviewModal && !isCreating) {
          setShowPreviewModal(false);
          setPreviewTemplate(null);
        }
        if (showModal && !isCreating) {
          setShowModal(false);
          setPortfolioName('');
        }
      }
    }
    document.addEventListener('keydown', handleEscapeKey);
    return () => document.removeEventListener('keydown', handleEscapeKey);
  }, [showModal, showPreviewModal, isCreating]);

  const handleCreatePortfolio = async () => {
    if (!portfolioName.trim()) {
      showToast('Please enter a portfolio name', 'error');
      return;
    }

    if (!selectedTemplate) {
      showToast('Please select a template', 'error');
      return;
    }

    setIsCreating(true);
    try {
      // Create portfolio with name and templateId
      const response = await axios.post(
        `${API_BASE}/portfolios`,
        {
          name: portfolioName.trim(),
          templateId: selectedTemplate.id,
          userId: user?.id
        },
        getAxiosConfig(user?.id)
      );

      // Apply template to local state first
      applyTemplate(selectedTemplate.id);
      
      // Wait a bit for template to apply, then update with _id and name
      setTimeout(() => {
        // Update portfolio with _id and name from backend response
        // This ensures the portfolio is marked as saved (so auto-save will work)
        updatePortfolio({
          _id: response.data.id,
          name: portfolioName.trim()
        });
      }, 100);

      showToast('Portfolio created successfully!', 'success');
      
      // Navigate to editor with the new portfolio ID
      navigate(`/editor/${response.data.id}`);
    } catch (error) {
      console.error('Create portfolio error:', error);
      showToast('Failed to create portfolio', 'error');
    } finally {
      setIsCreating(false);
      setShowModal(false);
      setSelectedTemplate(null);
      setPortfolioName('');
    }
  };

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
        className="fixed top-4 left-4 right-4 z-50 mx-auto max-w-7xl"
      >
        <div className={`${isDark ? 'bg-white/5 backdrop-blur-md border-white/10' : 'bg-white/80 backdrop-blur-md border-gray-200'} border rounded-2xl px-6 py-4 flex items-center justify-between shadow-xl`}>
          {/* Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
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
            </button>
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

      <div className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => navigate('/dashboard')}
              className={`mb-4 flex items-center gap-2 ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors font-medium`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </button>
            <h1 className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-2`}>
              Choose Your Template
            </h1>
            <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'} text-lg`}>
              {isAuthenticated 
                ? 'Select a template to get started. You can change it later.'
                : 'Browse templates below. Sign in to create your portfolio.'}
            </p>
          </div>

        {/* Filters and Search */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === cat
                    ? 'bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/30'
                    : isDark 
                      ? 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
                }`}
              >
                {categoryLabels[cat]}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`flex-1 px-4 py-3 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent backdrop-blur-sm ${
              isDark 
                ? 'bg-white/5 border border-white/10 text-white placeholder-gray-500'
                : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400'
            }`}
          />
        </div>

        {/* Template Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map(template => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={() => handleTemplateSelect(template)}
              onPreview={() => handlePreview(template)}
            />
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No templates found matching your search.</p>
          </div>
        )}
        </div>
      </div>

      {/* Create Portfolio Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isCreating) {
                setShowModal(false);
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700"
            >
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Create Portfolio
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Enter a name for your portfolio to continue.
                </p>
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Portfolio Name
                </label>
                <input
                  type="text"
                  value={portfolioName}
                  onChange={(e) => setPortfolioName(e.target.value)}
                  placeholder="My Portfolio"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && portfolioName.trim() && !isCreating) {
                      handleCreatePortfolio();
                    } else if (e.key === 'Escape' && !isCreating) {
                      setShowModal(false);
                      setPortfolioName('');
                    }
                  }}
                  disabled={isCreating}
                />
              </div>
              
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    if (!isCreating) {
                      setShowModal(false);
                      setPortfolioName('');
                    }
                  }}
                  disabled={isCreating}
                  className="px-6 py-3 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cancel
                </button>
                <button
                  onClick={handleCreatePortfolio}
                  disabled={!portfolioName.trim() || isCreating}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isCreating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Create & Continue
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview Modal */}
      <AnimatePresence>
        {showPreviewModal && previewTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowPreviewModal(false);
                setPreviewTemplate(null);
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col border border-gray-200 dark:border-gray-700"
            >
              {/* Preview Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {previewTemplate.name}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {previewTemplate.description}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowPreviewModal(false);
                    setPreviewTemplate(null);
                  }}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <svg className="w-6 h-6 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Preview Content */}
              <div className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-gray-900">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-inner p-4 max-w-4xl mx-auto">
                  <div
                    className="portfolio-preview"
                    dangerouslySetInnerHTML={{
                      __html: renderPortfolio(getSamplePortfolio(previewTemplate))
                    }}
                  />
                </div>
              </div>

              {/* Preview Footer */}
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowPreviewModal(false);
                    setPreviewTemplate(null);
                  }}
                  className="px-6 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors font-medium"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowPreviewModal(false);
                    handleTemplateSelect(previewTemplate);
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md font-medium"
                >
                  Use This Template
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

