import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import PortfolioCard from '../components/PortfolioCard';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { getAxiosConfig } from '../utils/apiHelpers';
import axios from 'axios';

const API_BASE = '/api';

export default function PortfolioList() {
  const navigate = useNavigate();
  const { loadPortfolio, portfolio: loadedPortfolio } = usePortfolio();
  const { showToast } = useToast();
  const { isAuthenticated, user } = useAuth();
  const [portfolioList, setPortfolioList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [previewPortfolioId, setPreviewPortfolioId] = useState(null);

  // Note: ProtectedRoute in App.jsx handles authentication redirect
  // This is just a fallback

  useEffect(() => {
    if (isAuthenticated) {
      loadPortfolios();
    }
  }, [isAuthenticated]);

  const loadPortfolios = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${API_BASE}/portfolios`,
        getAxiosConfig(user?.id)
      );
      setPortfolioList(response.data || []);
    } catch (error) {
      console.error('Error loading portfolios:', error);
      showToast('Failed to load portfolios', 'error');
      setPortfolioList([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async (id) => {
    try {
      await loadPortfolio(id);
      navigate(`/editor/${id}`);
    } catch (error) {
      console.error('Load portfolio error:', error);
      showToast('Failed to load portfolio', 'error');
    }
  };

  const handlePreview = async (portfolio) => {
    try {
      // Load full portfolio data for preview
      await loadPortfolio(portfolio.id || portfolio._id);
      setPreviewPortfolioId(portfolio.id || portfolio._id);
      // Preview modal will be shown by PortfolioCard
    } catch (error) {
      console.error('Load portfolio error:', error);
      showToast('Failed to load portfolio for preview', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this portfolio?')) {
      return;
    }

    try {
      await axios.delete(
        `${API_BASE}/portfolios/${id}`,
        getAxiosConfig(user?.id)
      );
      showToast('Portfolio deleted successfully', 'success');
      loadPortfolios(); // Refresh list
    } catch (error) {
      console.error('Delete error:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to delete portfolio';
      showToast(errorMessage, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="mb-4 flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            My Portfolios
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Select a portfolio to continue editing
          </p>
        </div>

        {/* Portfolio List */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading portfolios...</p>
          </div>
        ) : portfolioList.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 bg-white dark:bg-gray-800 rounded-lg shadow-lg"
          >
            <div className="mb-4">
              <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No Portfolios Found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              You don't have any saved portfolios yet.
            </p>
            <button
              onClick={() => navigate('/templates')}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium flex items-center gap-2 mx-auto"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create New Portfolio
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {portfolioList.map((portfolio) => (
              <PortfolioCard
                key={portfolio.id || portfolio._id}
                portfolio={portfolio}
                onEdit={() => handleEdit(portfolio.id || portfolio._id)}
                onDelete={handleDelete}
                onPreview={handlePreview}
                previewPortfolioId={previewPortfolioId}
                loadedPortfolioData={previewPortfolioId === (portfolio.id || portfolio._id) ? loadedPortfolio : null}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

