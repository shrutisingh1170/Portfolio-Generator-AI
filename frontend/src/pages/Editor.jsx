import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import EditorPanel from '../components/EditorPanel';
import PreviewPanel from '../components/PreviewPanel';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

// Component to handle refresh warning
function RefreshWarning() {
  const { hasUnsavedChanges } = usePortfolio();

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  return null;
}

// Visual indicator for unsaved changes (only show if auto-save fails or takes too long)
function UnsavedChangesBanner() {
  const { hasUnsavedChanges, savePortfolio, saveStatus, portfolio } = usePortfolio();
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Only show banner if:
    // 1. Portfolio has been saved before (_id exists) - meaning auto-save should work
    // 2. Changes persist for more than 5 seconds (auto-save should happen in 2s)
    // 3. Save status is idle (not currently saving)
    if (hasUnsavedChanges && portfolio._id && saveStatus === 'idle') {
      const timer = setTimeout(() => {
        // Double check - if still unsaved after 5 seconds, auto-save might have failed
        if (hasUnsavedChanges && saveStatus === 'idle') {
          setShowBanner(true);
        }
      }, 5000); // Show after 5 seconds (auto-save should complete in 2s)
      return () => clearTimeout(timer);
    } else {
      setShowBanner(false);
    }
  }, [hasUnsavedChanges, saveStatus, portfolio._id]);

  const handleSave = async () => {
    try {
      const portfolioName = portfolio.name || 'Untitled Portfolio';
      await savePortfolio(portfolioName);
    } catch (error) {
      console.error('Save failed:', error);
    }
  };

  // Don't show banner if:
  // - Portfolio hasn't been saved yet (first time - user needs to save manually)
  // - Currently saving or already saved
  // - Banner flag is false
  if (!showBanner || !hasUnsavedChanges || !portfolio._id || saveStatus === 'saving' || saveStatus === 'saved') return null;

  return (
    <motion.div
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -100, opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="fixed top-16 left-0 right-0 z-40 bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800 shadow-lg"
    >
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
              You have unsaved changes
            </p>
            <p className="text-xs text-yellow-600 dark:text-yellow-300 mt-0.5">
              Your changes will be lost if you refresh or leave this page
            </p>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={saveStatus === 'saving'}
          className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {saveStatus === 'saving' ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Saving...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Save Now
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loadPortfolio, portfolio, isLoading } = usePortfolio();
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();
  const [showFirstSaveModal, setShowFirstSaveModal] = useState(false);
  const [portfolioName, setPortfolioName] = useState('');

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      showToast('Please sign in to edit portfolios', 'warning');
      navigate('/login');
    }
  }, [isAuthenticated, navigate, showToast]);

  useEffect(() => {
    if (id && (!portfolio._id || portfolio._id !== id)) {
      loadPortfolio(id).catch((error) => {
        console.error('Load error:', error);
        showToast('Failed to load portfolio', 'error');
        navigate('/my-portfolios');
      });
    }
  }, [id, loadPortfolio, portfolio._id, showToast, navigate]);

  // Check if template is selected - redirect to templates if not
  // Only check once when portfolio is first loaded, not on every state change
  const hasCheckedTemplate = useRef(false);
  useEffect(() => {
    if (!isLoading && id && portfolio._id && !portfolio.settings?.templateId && !hasCheckedTemplate.current) {
      hasCheckedTemplate.current = true;
      showToast('Please select a template first', 'warning');
      navigate('/templates');
    }
  }, [isLoading, id, portfolio._id, portfolio.settings?.templateId, navigate, showToast]);

  // Check if this is first time (no _id) and show save modal
  // Only show if portfolio is loaded, has no _id (not saved yet), and matches the URL id
  useEffect(() => {
    if (!isLoading && id && !portfolio._id && !showFirstSaveModal) {
      setShowFirstSaveModal(true);
      setPortfolioName(portfolio.name || '');
    }
  }, [isLoading, portfolio._id, id, showFirstSaveModal, portfolio.name]);

  const { savePortfolio } = usePortfolio();

  const handleFirstSave = async () => {
    if (!portfolioName.trim()) {
      showToast('Please enter a portfolio name', 'error');
      return;
    }

    try {
      // Save with user-provided name (no timestamp for first save)
      await savePortfolio(portfolioName.trim(), true);
      showToast('Portfolio saved successfully!', 'success');
      setShowFirstSaveModal(false);
    } catch (error) {
      console.error('Save error:', error);
      showToast('Failed to save portfolio', 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading portfolio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <RefreshWarning />
      <Navbar />
      <AnimatePresence>
        <UnsavedChangesBanner />
      </AnimatePresence>
      <div className="flex h-[calc(100vh-64px)]">
        <EditorPanel />
        <PreviewPanel />
      </div>

      {/* First Save Modal - Only show if portfolio has no _id (not saved yet) */}
      <AnimatePresence>
        {showFirstSaveModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
            onClick={(e) => {
              // Don't allow closing without saving - user must save
              e.stopPropagation();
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
                  Save Your Portfolio
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Please enter a name for your portfolio to continue. This is required before you can start editing.
                </p>
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Portfolio Name *
                </label>
                <input
                  type="text"
                  value={portfolioName}
                  onChange={(e) => setPortfolioName(e.target.value)}
                  placeholder="My Portfolio"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  autoFocus
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && portfolioName.trim()) {
                      handleFirstSave();
                    }
                  }}
                />
              </div>
              
              <div className="flex gap-3 justify-end">
                <button
                  onClick={handleFirstSave}
                  disabled={!portfolioName.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save & Continue
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

