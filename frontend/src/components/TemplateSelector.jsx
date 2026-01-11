import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { templates, getTemplateById } from '../data/templates';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { renderPortfolio } from '../utils/portfolioRenderer';
import axios from 'axios';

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

export default function TemplateSelector({ onSelect, isModal = false, onClose, showEditOption = false, onEditClick, initialView = 'templates', onBackToLanding = null }) {
  const { portfolio, applyTemplate, loadPortfolio, savePortfolio, isFirstTime } = usePortfolio();
  const { showToast } = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPortfolioList, setShowPortfolioList] = useState(initialView === 'portfolios');
  const [portfolioList, setPortfolioList] = useState([]);
  const [isLoadingPortfolios, setIsLoadingPortfolios] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [portfolioName, setPortfolioName] = useState('');
  const [pendingTemplateId, setPendingTemplateId] = useState(null);

  // Handle ESC key to close preview or modal
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        if (selectedTemplate) {
          // If preview is open, close preview first
          setSelectedTemplate(null);
        } else if (isModal && onClose) {
          // Otherwise close the modal
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedTemplate, isModal, onClose]);

  const categories = ['all', 'ats', 'modern', 'creative', 'minimal'];
  const categoryLabels = {
    all: 'All Templates',
    ats: 'ATS-Friendly',
    modern: 'Modern',
    creative: 'Creative',
    minimal: 'Minimal'
  };

  const filteredTemplates = templates.filter(template => {
    const matchesCategory = filter === 'all' || template.category === filter;
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleTemplateSelect = async (templateId) => {
    try {
      // Apply template first
      await applyTemplate(templateId);
      
      // Check if this is first time (no saved portfolio)
      if (isFirstTime()) {
        // Show save modal for first time
        setPendingTemplateId(templateId);
        setShowSaveModal(true);
        setPortfolioName('');
      } else {
        // Already saved, proceed normally
        showToast('Template applied successfully!', 'success');
        if (onSelect) {
          onSelect(templateId);
        }
        if (isModal && onClose) {
          onClose();
        }
      }
    } catch (error) {
      showToast('Failed to apply template', 'error');
    }
  };

  const handleFirstTimeSave = async () => {
    if (!portfolioName.trim()) {
      showToast('Please enter a portfolio name', 'error');
      return;
    }

    try {
      // Save without timestamp for first time (user provided name)
      await savePortfolio(portfolioName.trim(), true);
      showToast('Portfolio saved successfully!', 'success');
      setShowSaveModal(false);
      setPortfolioName('');
      
      if (onSelect && pendingTemplateId) {
        onSelect(pendingTemplateId);
      }
      if (isModal && onClose) {
        onClose();
      }
      setPendingTemplateId(null);
    } catch (error) {
      showToast('Failed to save portfolio', 'error');
    }
  };

  const handlePreview = (template) => {
    setSelectedTemplate(template);
  };

  const closePreview = () => {
    setSelectedTemplate(null);
  };

  // Create sample portfolio for preview
  const getSamplePortfolio = (template) => {
    return {
      profile: {
        fullName: 'John Doe',
        headline: template.placeholders.headline || 'Your Professional Title',
        email: 'john.doe@example.com',
        phone: '+1 (555) 123-4567',
        location: template.placeholders.location || 'City, Country',
        website: 'https://johndoe.com',
        linkedin: 'https://linkedin.com/in/johndoe',
        github: 'https://github.com/johndoe'
      },
      about: {
        summary: template.placeholders.summary || 'Professional summary goes here.'
      },
      skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'AWS', 'Docker'],
      experience: [
        {
          company: 'Tech Company',
          position: 'Senior Developer',
          startDate: '2020-01',
          endDate: 'Present',
          current: true,
          bullets: [
            'Led development of key features',
            'Improved performance by 40%',
            'Mentored junior developers'
          ]
        }
      ],
      projects: [
        {
          name: 'Project Name',
          description: 'A description of the project and its impact.',
          tech: ['React', 'Node.js'],
          links: { live: 'https://project.com', repo: 'https://github.com/project' }
        }
      ],
      education: [
        {
          institution: 'University Name',
          degree: 'Bachelor of Science',
          field: 'Computer Science',
          startDate: '2016',
          endDate: '2020',
          current: false
        }
      ],
      links: {
        website: 'https://johndoe.com',
        linkedin: 'https://linkedin.com/in/johndoe',
        github: 'https://github.com/johndoe'
      },
      settings: {
        ...portfolio.settings,
        sectionOrder: template.structure.sectionOrder,
        templateId: template.id,
        atsMode: template.isATS || false
      }
    };
  };

  const loadPortfolioList = async () => {
    try {
      setIsLoadingPortfolios(true);
      const response = await axios.get(`${API_BASE}/portfolios`);
      setPortfolioList(response.data || []);
    } catch (error) {
      console.error('Error loading portfolios:', error);
      setPortfolioList([]);
    } finally {
      setIsLoadingPortfolios(false);
    }
  };

  useEffect(() => {
    if (showPortfolioList) {
      loadPortfolioList();
    }
  }, [showPortfolioList]);

  const handleLoadPortfolio = async (id) => {
    try {
      setIsLoadingPortfolios(true);
      await loadPortfolio(id);
      showToast('Portfolio loaded successfully!', 'success');
      setShowPortfolioList(false); // Close portfolio list
      if (onSelect) {
        onSelect(null); // This will trigger App.jsx to show main app
      }
      if (isModal && onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Load portfolio error:', error);
      showToast('Failed to load portfolio', 'error');
    } finally {
      setIsLoadingPortfolios(false);
    }
  };

  // If showing portfolio list (Edit Existing)
  if (showPortfolioList && !isModal) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="mb-4 flex items-center gap-4">
              {onBackToLanding ? (
                <button
                  onClick={onBackToLanding}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors font-medium"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Home
                </button>
              ) : (
                <button
                  onClick={() => setShowPortfolioList(false)}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors font-medium"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Templates
                </button>
              )}
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Edit Existing Portfolio
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Select a portfolio to continue editing
            </p>
          </div>

          {/* Portfolio List */}
          {isLoadingPortfolios ? (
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
              <div className="flex gap-3 justify-center">
                {onBackToLanding && (
                  <button
                    onClick={onBackToLanding}
                    className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to Home
                  </button>
                )}
                <button
                  onClick={() => setShowPortfolioList(false)}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create New Portfolio
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {portfolioList.map((portfolio) => (
                <motion.div
                  key={portfolio._id || portfolio.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 cursor-pointer hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700"
                  onClick={() => handleLoadPortfolio(portfolio._id || portfolio.id)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                        {getDisplayName(portfolio.name)}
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
                    <svg className="w-5 h-5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                      Click to edit →
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const content = (
    <div className={`${isModal ? 'p-6 bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-thin' : 'min-h-screen p-8'} bg-gray-50 dark:bg-gray-900 ${isModal ? '' : 'min-h-screen'}`}>
      <div className={`${isModal ? '' : 'max-w-7xl'} mx-auto`}>
        {/* Modal Header */}
        {isModal && (
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Change Template</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Your content will be preserved</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Close"
            >
              <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        
        {/* Options Bar - Only show if not modal, showEditOption is true, AND onBackToLanding is provided (old flow) */}
        {/* With new routing, this should not show - TemplateSelector is only used in Navbar modal */}
        {!isModal && showEditOption && onBackToLanding && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex gap-4 items-center"
          >
            <button
              onClick={onBackToLanding}
              className="px-4 py-3 rounded-lg font-medium transition-all flex items-center gap-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700"
              title="Back to Home"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => setShowPortfolioList(false)}
              className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 ${
                !showPortfolioList
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg hover:shadow-xl'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create New Portfolio
            </button>
            <button
              onClick={() => setShowPortfolioList(true)}
              className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 ${
                showPortfolioList
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg hover:shadow-xl'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Existing Portfolio
            </button>
          </motion.div>
        )}

        {/* Header - Only show if not modal (modal has its own header) */}
        {!isModal && (
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Choose Your Template
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Select a template to get started. You can change it later.
            </p>
          </div>
        )}

        {/* Filters and Search */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === cat
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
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
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Template Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map(template => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
              onClick={() => handlePreview(template)}
            >
              {/* Template Preview */}
              <div className="h-48 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-gray-700 dark:to-gray-600 p-2 relative">
                <div className="absolute top-2 right-2 flex gap-2 z-10">
                  {template.isATS && (
                    <span className="px-2 py-1 bg-green-500 text-white text-xs font-semibold rounded shadow-md">
                      ATS
                    </span>
                  )}
                  {template.recommended && (
                    <span className="px-2 py-1 bg-blue-500 text-white text-xs font-semibold rounded shadow-md">
                      Recommended
                    </span>
                  )}
                </div>
                <div className="h-full bg-white dark:bg-gray-800 rounded shadow-inner overflow-hidden relative">
                  {/* Actual Template Preview */}
                  <iframe
                    srcDoc={`
                      <!DOCTYPE html>
                      <html>
                        <head>
                          <meta charset="UTF-8">
                          <meta name="viewport" content="width=device-width, initial-scale=1.0">
                          <script src="https://cdn.tailwindcss.com"></script>
                          <style>
                            * { margin: 0; padding: 0; box-sizing: border-box; }
                            html, body { 
                              width: 100%;
                              height: 100%;
                              overflow: hidden;
                            }
                            body {
                              transform: scale(0.22);
                              transform-origin: top left;
                              width: 454.5%;
                              height: 454.5%;
                            }
                          </style>
                        </head>
                        <body>
                          ${renderPortfolio(getSamplePortfolio(template))}
                        </body>
                      </html>
                    `}
                    className="w-full h-full border-0"
                    title={`Preview of ${template.name}`}
                    style={{ 
                      pointerEvents: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Template Info */}
              <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-1">
                  {template.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  {template.description}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePreview(template);
                    }}
                    className="flex-1 px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                  >
                    Preview
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTemplateSelect(template.id);
                    }}
                    className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                  >
                    Use Template
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No templates found matching your search.</p>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {selectedTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
            onClick={closePreview}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            >
              {/* Preview Header */}
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedTemplate.name}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    {selectedTemplate.description}
                  </p>
                </div>
                <button
                  onClick={closePreview}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Preview Content */}
              <div className="flex-1 overflow-y-auto scrollbar-thin p-6">
                <div className="bg-white dark:bg-gray-900 rounded-lg shadow-inner p-4">
                  <div
                    className="portfolio-preview"
                    dangerouslySetInnerHTML={{
                      __html: renderPortfolio(getSamplePortfolio(selectedTemplate))
                    }}
                  />
                </div>
              </div>

              {/* Preview Footer */}
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  onClick={closePreview}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleTemplateSelect(selectedTemplate.id)}
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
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

  if (isModal) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-6xl w-full max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto scrollbar-thin">
              {content}
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <>
      {content}
      
      {/* First Time Save Modal */}
      <AnimatePresence>
        {showSaveModal && (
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
                  Please enter a name for your portfolio to continue.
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
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && portfolioName.trim()) {
                      handleFirstTimeSave();
                    }
                  }}
                />
              </div>
              
              <div className="flex gap-3 justify-end">
                <button
                  onClick={handleFirstTimeSave}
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
    </>
  );
}

