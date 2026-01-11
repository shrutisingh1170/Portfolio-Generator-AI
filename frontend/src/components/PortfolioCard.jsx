import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { renderPortfolio } from '../utils/portfolioRenderer';

// Helper function to get display name (removes timestamp pattern)
const getDisplayName = (name) => {
  if (!name) return 'Untitled Portfolio';
  const timestampPattern = /_\d{4}_\d{2}_\d{2}--\d{2}-\d{2}-\d{2}$/;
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

export default function PortfolioCard({ portfolio, onEdit, onDelete, onPreview, previewPortfolioId, loadedPortfolioData }) {
  const displayName = getDisplayName(portfolio.name);
  const [showPreview, setShowPreview] = useState(false);

  // Show preview modal when this portfolio is loaded for preview
  useEffect(() => {
    if (previewPortfolioId === (portfolio.id || portfolio._id) && loadedPortfolioData) {
      setShowPreview(true);
    }
  }, [previewPortfolioId, loadedPortfolioData, portfolio.id, portfolio._id]);

  // Handle ESC key to close preview modal
  useEffect(() => {
    function handleEscapeKey(event) {
      if (event.key === 'Escape' && showPreview) {
        setShowPreview(false);
      }
    }
    document.addEventListener('keydown', handleEscapeKey);
    return () => document.removeEventListener('keydown', handleEscapeKey);
  }, [showPreview]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 cursor-pointer hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700"
      onClick={onEdit}
    >
      {/* Thumbnail */}
      {portfolio.thumbnail ? (
        <div className="mb-4 h-32 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden relative group">
          <img 
            src={portfolio.thumbnail} 
            alt={displayName}
            className="w-full h-full object-cover"
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onPreview) {
                onPreview(portfolio);
              } else {
                setShowPreview(true);
              }
            }}
            className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100"
            title="Preview Portfolio"
          >
            <div className="bg-white dark:bg-gray-800 rounded-full p-3 shadow-lg">
              <svg className="w-6 h-6 text-gray-900 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
          </button>
        </div>
      ) : (
        <div className="mb-4 h-32 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-gray-700 dark:to-gray-600 rounded-lg flex items-center justify-center relative group">
          <svg className="w-12 h-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onPreview) {
                onPreview(portfolio);
              } else {
                setShowPreview(true);
              }
            }}
            className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100"
            title="Preview Portfolio"
          >
            <div className="bg-white dark:bg-gray-800 rounded-full p-3 shadow-lg">
              <svg className="w-6 h-6 text-gray-900 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
          </button>
        </div>
      )}

      {/* Portfolio Info */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            {displayName}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {new Date(portfolio.updatedAt || portfolio.updated_at || Date.now()).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(portfolio.id || portfolio._id);
            }}
            className="ml-2 text-red-500 hover:text-red-700 dark:hover:text-red-400 text-sm p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Delete"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>

      {/* Action */}
      <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">
          Click to edit →
        </span>
        {portfolio.isPublished && portfolio.slug && (
          <a
            href={`/p/${portfolio.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-sm text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium flex items-center gap-1"
            title="View Published Portfolio"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            View
          </a>
        )}
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {showPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            >
              {/* Preview Header */}
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {displayName}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Portfolio Preview
                  </p>
                </div>
                <button
                  onClick={() => setShowPreview(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Preview Content */}
              <div className="flex-1 overflow-y-auto scrollbar-thin p-6">
                {loadedPortfolioData ? (
                  <div className="bg-white dark:bg-gray-900 rounded-lg shadow-inner p-4">
                    <div
                      className="portfolio-preview"
                      dangerouslySetInnerHTML={{
                        __html: renderPortfolio(loadedPortfolioData)
                      }}
                    />
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">
                      Loading portfolio preview...
                    </p>
                  </div>
                )}
              </div>

              {/* Preview Footer */}
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  onClick={() => setShowPreview(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPreview(false);
                    onEdit();
                  }}
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
                >
                  Edit Portfolio
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

