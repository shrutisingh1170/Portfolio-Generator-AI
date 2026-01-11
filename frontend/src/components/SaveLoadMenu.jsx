import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { renderPortfolioHTML } from '../utils/portfolioRenderer';
import TemplateSelector from './TemplateSelector';

const API_BASE = '/api';

// Helper function to get display name (removes timestamp pattern)
const getDisplayName = (name) => {
  if (!name) return 'Untitled Portfolio';
  // Check if name matches timestamp pattern (e.g., "name_2026_01_08--13-33-50" or "Portfolio_2026_01_08--13-33-50")
  const timestampPattern = /_\d{4}_\d{2}_\d{2}--\d{2}-\d{2}-\d{2}$/;
  
  // If name has timestamp pattern, remove it and return the remaining part
  if (timestampPattern.test(name)) {
    const cleaned = name.replace(timestampPattern, '').trim();
    // Only show "Untitled Portfolio" if the cleaned name is empty or just "Portfolio"
    if (!cleaned || cleaned === 'Portfolio') {
      return 'Untitled Portfolio';
    }
    return cleaned;
  }
  
  return name;
};

export default function SaveLoadMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [portfolioList, setPortfolioList] = useState([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveName, setSaveName] = useState('');
  const menuRef = useRef(null);

  const { savePortfolio, loadPortfolio, loadPortfolioList, portfolio, exportPDF, togglePublish, updatePortfolio, resetPortfolio, isLoading } = usePortfolio();
  const { showToast } = useToast();
  const { user } = useAuth();
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadPortfolioList().then(setPortfolioList).catch(console.error);
    }
  }, [isOpen, loadPortfolioList]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleEscapeKey(event) {
      if (event.key === 'Escape') {
        if (isOpen) {
          setIsOpen(false);
        }
        if (showSaveModal) {
          setShowSaveModal(false);
          setSaveName('');
        }
        if (showResetModal) {
          setShowResetModal(false);
        }
        if (showTemplateModal) {
          setShowTemplateModal(false);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isOpen, showSaveModal, showResetModal, showTemplateModal]);

  const handleSave = async () => {
    try {
      await savePortfolio(saveName || 'Untitled Portfolio');
      setShowSaveModal(false);
      setSaveName('');
      setIsOpen(false);
      // Refresh portfolio list after saving
      const updatedList = await loadPortfolioList();
      setPortfolioList(updatedList);
      showToast('Portfolio saved successfully!', 'success');
    } catch (error) {
      console.error('Save error:', error);
      showToast('Failed to save portfolio', 'error');
    }
  };

  const handleLoad = async (id) => {
    try {
      await loadPortfolio(id);
      setIsOpen(false);
      // Refresh portfolio list after loading
      const updatedList = await loadPortfolioList();
      setPortfolioList(updatedList);
      showToast('Portfolio loaded successfully!', 'success');
    } catch (error) {
      console.error('Load error details:', error);
      showToast(`Failed to load portfolio: ${error.response?.data?.error || error.message}`, 'error');
    }
  };

  const handleExportHTML = () => {
    try {
      const html = renderPortfolioHTML(portfolio, true);
      const blob = new Blob([html], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'portfolio.html';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setIsOpen(false);
      showToast('HTML exported successfully!', 'success');
    } catch (error) {
      showToast('Failed to export HTML', 'error');
    }
  };

  const handleExportPDF = async () => {
    try {
      const html = renderPortfolioHTML(portfolio, true);
      await exportPDF(html);
      setIsOpen(false);
      showToast('PDF exported successfully!', 'success');
    } catch (error) {
      showToast('Failed to export PDF. Make sure the backend is running.', 'error');
    }
  };

  const handlePublishToggle = async () => {
    try {
      const newStatus = !portfolio.isPublished;
      const response = await togglePublish(newStatus);
      showToast(
        newStatus ? 'Portfolio published successfully!' : 'Portfolio unpublished successfully!',
        'success'
      );
      if (newStatus && response?.slug) {
        updatePortfolio({ slug: response.slug });
      }
      setIsOpen(false);
    } catch (error) {
      console.error('Toggle publish error:', error);
      showToast(
        error.response?.data?.error || error.message || 'Failed to toggle publish status',
        'error'
      );
    }
  };

  const handleShare = () => {
    if (portfolio.slug) {
      const shareUrl = `${window.location.origin}/p/${portfolio.slug}`;
      navigator.clipboard.writeText(shareUrl).then(() => {
        showToast('Shareable link copied to clipboard!', 'success');
        setIsOpen(false);
      }).catch(() => {
        prompt('Copy this link to share:', shareUrl);
        setIsOpen(false);
      });
    }
  };

  const handleReset = () => {
    resetPortfolio();
    setShowResetModal(false);
    setIsOpen(false);
    showToast('Portfolio reset successfully!', 'success');
  };

  return (
    <>
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-sm font-medium flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
          More
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ 
                duration: 0.2,
                ease: [0.4, 0, 0.2, 1],
                opacity: { duration: 0.15 }
              }}
              style={{
                willChange: 'transform, opacity',
                transform: 'translateZ(0)'
              }}
              className="absolute right-0 mt-2 w-64 bg-white/10 dark:bg-gray-900/80 backdrop-blur-md rounded-lg shadow-xl border border-white/20 dark:border-gray-700/30 z-50 max-h-[80vh] overflow-y-auto"
            >
            <div className="p-2">
              {/* Save Portfolio */}
              <button
                onClick={() => setShowSaveModal(true)}
                className="w-full text-left px-4 py-2 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Save Portfolio
              </button>
              
              <div className="border-t border-gray-200 dark:border-white/10 my-2"></div>
              
              {/* Load Portfolios Section */}
              <div className="text-xs font-semibold text-gray-500 dark:text-gray-200 uppercase px-4 py-2">
                Load Portfolio
              </div>
              <div className="max-h-48 overflow-y-auto scrollbar-thin">
                {portfolioList.length === 0 ? (
                  <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-200 text-center py-4">
                    <svg className="w-8 h-8 mx-auto mb-2 text-gray-400 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p>No saved portfolios</p>
                  </div>
                ) : (
                  portfolioList.map((p) => (
                    <div key={p._id || p.id} className="flex items-center justify-between hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors px-4 py-2 group">
                      <button
                        onClick={() => handleLoad(p._id || p.id)}
                        className="flex-1 text-left"
                      >
                        <div className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{getDisplayName(p.name)}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-200">
                          {new Date(p.updatedAt || p.updated_at || Date.now()).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </button>
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (window.confirm(`Delete "${p.name}"?`)) {
                            try {
                              const config = user?.id ? {
                                headers: { 'x-user-id': user.id }
                              } : {};
                              await axios.delete(`${API_BASE}/portfolios/${p._id || p.id}`, config);
                              const updatedList = await loadPortfolioList();
                              setPortfolioList(updatedList);
                              showToast('Portfolio deleted', 'success');
                            } catch (error) {
                              console.error('Delete error:', error);
                              showToast(error.response?.data?.error || 'Failed to delete portfolio', 'error');
                            }
                          }
                        }}
                        className="ml-2 text-red-500 hover:text-red-700 dark:hover:text-red-400 text-sm p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        title="Delete"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Export Section */}
              {portfolio._id && (
                <>
                  <div className="border-t border-gray-200 dark:border-white/10 my-2"></div>
                  <div className="text-xs font-semibold text-gray-500 dark:text-gray-200 uppercase px-4 py-2">
                    Export
                  </div>
                  <button
                    onClick={handleExportHTML}
                    className="w-full text-left px-4 py-2 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Export HTML
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="w-full text-left px-4 py-2 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    Export PDF
                  </button>
                </>
              )}

              {/* Publish/Share Section */}
              {portfolio._id && (
                <>
                  <div className="border-t border-gray-200 dark:border-white/10 my-2"></div>
                  <div className="text-xs font-semibold text-gray-500 dark:text-gray-200 uppercase px-4 py-2">
                    Publish
                  </div>
                  <button
                    onClick={handlePublishToggle}
                    disabled={isLoading}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                      isLoading
                        ? 'opacity-50 cursor-not-allowed'
                        : portfolio.isPublished
                        ? 'hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400'
                        : 'hover:bg-green-50 dark:hover:bg-green-900/20 text-green-600 dark:text-green-400'
                    }`}
                  >
                    {isLoading ? (
                      <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                    ) : portfolio.isPublished ? (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Unpublish
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Publish Portfolio
                      </>
                    )}
                  </button>
                  
                  {/* Share - Only show if published */}
                  {portfolio.isPublished && portfolio.slug && (
                    <button
                      onClick={handleShare}
                      className="w-full text-left px-4 py-2 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                      </svg>
                      Share Portfolio
                    </button>
                  )}
                </>
              )}

              {/* Change Template */}
              {portfolio.settings?.templateId && (
                <>
                  <div className="border-t border-gray-200 dark:border-white/10 my-2"></div>
                  <button
                    onClick={() => {
                      setShowTemplateModal(true);
                      setIsOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                    </svg>
                    Change Template
                  </button>
                </>
              )}

              {/* Reset Portfolio */}
              <div className="border-t border-gray-200 dark:border-white/10 my-2"></div>
              <button
                onClick={() => {
                  setShowResetModal(true);
                  setIsOpen(false);
                }}
                className="w-full text-left px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reset Portfolio
              </button>
            </div>
          </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Template Selector Modal */}
      <AnimatePresence mode="wait">
        {showTemplateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            style={{ willChange: 'opacity' }}
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowTemplateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 10 }}
              transition={{ 
                type: "spring", 
                damping: 30, 
                stiffness: 400,
                opacity: { duration: 0.2 }
              }}
              style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-6xl"
            >
              <TemplateSelector
                isModal={true}
                onClose={() => setShowTemplateModal(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {showSaveModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            style={{ willChange: 'opacity' }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => {
              setShowSaveModal(false);
              setSaveName('');
            }}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 10 }}
              transition={{ 
                type: "spring", 
                damping: 30, 
                stiffness: 400,
                opacity: { duration: 0.2 }
              }}
              style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 w-96 shadow-2xl border border-gray-200 dark:border-gray-700"
            >
            <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Save Portfolio</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Your portfolio will be saved with a timestamp to avoid duplicates.
            </p>
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="Enter portfolio name (optional)"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white mb-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && saveName.trim()) {
                  handleSave();
                } else if (e.key === 'Escape') {
                  setShowSaveModal(false);
                  setSaveName('');
                }
              }}
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowSaveModal(false);
                  setSaveName('');
                }}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors font-medium flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md font-medium flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Save Portfolio
              </button>
            </div>
          </motion.div>
        </motion.div>
        )}
      </AnimatePresence>

      {/* Reset Confirmation Modal */}
      <AnimatePresence mode="wait">
        {showResetModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            style={{ willChange: 'opacity' }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setShowResetModal(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 10 }}
              transition={{ 
                type: "spring", 
                damping: 30, 
                stiffness: 400,
                opacity: { duration: 0.2 }
              }}
              style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 w-96 shadow-2xl border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Reset Portfolio</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">This action cannot be undone</p>
                </div>
              </div>
              <p className="text-gray-700 dark:text-gray-300 mb-6">
                Are you sure you want to reset all portfolio data? This will clear all your inputs including profile, skills, experience, projects, education, certifications, and links. Your saved portfolio will remain in the database, but all current edits will be lost.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowResetModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors font-medium flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cancel
                </button>
                <button
                  onClick={handleReset}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all shadow-md font-medium flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Reset Portfolio
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

