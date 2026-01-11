import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { useDeviceView } from '../context/DeviceViewContext';
import { devices } from './PreviewPanel';
import SaveLoadMenu from './SaveLoadMenu';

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

export default function Navbar() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { saveStatus, portfolio, updatePortfolio, togglePublish, isLoading } = usePortfolio();
  const { showToast } = useToast();
  const { selectedDevice, setSelectedDevice } = useDeviceView();
  const [isEditingName, setIsEditingName] = useState(false);
  const [portfolioName, setPortfolioName] = useState(getDisplayName(portfolio.name));
  const [isViewMenuOpen, setIsViewMenuOpen] = useState(false);
  const inputRef = useRef(null);
  const viewMenuRef = useRef(null);

  // Update local state when portfolio.name changes
  useEffect(() => {
    setPortfolioName(getDisplayName(portfolio.name));
  }, [portfolio.name]);

  // Focus input when editing starts
  useEffect(() => {
    if (isEditingName && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingName]);

  // Close view menu when clicking outside or pressing ESC
  useEffect(() => {
    function handleClickOutside(event) {
      if (viewMenuRef.current && !viewMenuRef.current.contains(event.target)) {
        setIsViewMenuOpen(false);
      }
    }
    function handleEscapeKey(event) {
      if (event.key === 'Escape' && isViewMenuOpen) {
        setIsViewMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isViewMenuOpen]);

  const handleNameEdit = (e) => {
    e.stopPropagation();
    setIsEditingName(true);
  };

  const handleNameChange = (e) => {
    setPortfolioName(e.target.value);
  };

  const handleNameBlur = () => {
    setIsEditingName(false);
    // Update portfolio name
    updatePortfolio({ name: portfolioName || 'Untitled Portfolio' });
  };

  const handleNameKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.target.blur();
    } else if (e.key === 'Escape') {
      setPortfolioName(portfolio.name || 'Untitled Portfolio');
      setIsEditingName(false);
    }
  };

  const handleNameClickToHome = () => {
    // Navigate to dashboard (home page)
    if (!isEditingName) {
      navigate('/dashboard');
    }
  };


  return (
    <nav className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={handleNameClickToHome}
            className={`w-8 h-8 ${isDark ? 'bg-black' : 'bg-white'} rounded-lg flex items-center justify-center hover:opacity-80 transition-all cursor-pointer overflow-hidden shadow-md`}
            title="Go to Home (Template Selector)"
          >
            {/* Try to load logo.png, fallback to text "P" */}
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
            <span className={`${isDark ? 'text-white' : 'text-gray-900'} font-bold text-lg hidden`}>P</span>
          </button>
          {isEditingName ? (
            <input
              ref={inputRef}
              type="text"
              value={portfolioName}
              onChange={handleNameChange}
              onBlur={handleNameBlur}
              onKeyDown={handleNameKeyDown}
              className="text-xl font-semibold text-gray-900 dark:text-white bg-transparent border-b-2 border-blue-500 focus:outline-none px-1 min-w-[200px]"
              placeholder="Portfolio Name"
            />
          ) : (
            <div className="flex items-center gap-2 group">
              <span className="text-xl font-semibold text-gray-900 dark:text-white px-2 py-1">
                {portfolioName}
              </span>
              <button
                onClick={handleNameEdit}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                title="Edit Portfolio Name"
              >
                <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Save Status Indicator */}
        {saveStatus === 'saving' && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg"
          >
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="font-medium">Saving...</span>
          </motion.div>
        )}
        {saveStatus === 'saved' && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-lg"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="font-medium">Saved</span>
          </motion.div>
        )}

        <SaveLoadMenu />

        {/* View Button - Device Selection */}
        <div className="relative" ref={viewMenuRef}>
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              setIsViewMenuOpen(!isViewMenuOpen);
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            style={{ willChange: 'transform' }}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-500 text-white shadow-md hover:bg-blue-600 flex items-center gap-2"
            title="Change View"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span className="hidden sm:inline">View</span>
            <svg className={`w-4 h-4 transition-transform duration-200 ${isViewMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </motion.button>

          <AnimatePresence mode="wait">
            {isViewMenuOpen && (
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
                className="absolute right-0 mt-2 w-40 bg-white/10 dark:bg-gray-900/80 backdrop-blur-md rounded-lg shadow-xl border border-white/20 dark:border-gray-700/30 z-50"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-2">
                  {devices.map(device => (
                    <button
                      key={device.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDevice(device.id);
                        setIsViewMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-3 ${
                        selectedDevice === device.id
                          ? 'bg-blue-50/50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                          : 'text-gray-700 dark:text-white hover:bg-white/20 dark:hover:bg-white/10'
                      }`}
                    >
                      {device.id === 'desktop' && (
                        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      )}
                      {device.id === 'tablet' && (
                        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                      )}
                      {device.id === 'mobile' && (
                        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                      )}
                      <span className="flex-1">{device.label}</span>
                      {selectedDevice === device.id && (
                        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
          )}
        </button>
      </div>
    </nav>
  );
}

