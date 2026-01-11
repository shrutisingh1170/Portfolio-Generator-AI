import { useState, useRef, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { renderPortfolioHTML } from '../utils/portfolioRenderer';

export default function ExportMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const { portfolio, exportPDF } = usePortfolio();
  const { showToast } = useToast();

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all shadow-sm font-medium"
      >
        Export
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50">
          <div className="p-2">
            <button
              onClick={handleExportHTML}
              className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              📄 Export HTML
            </button>
            <button
              onClick={handleExportPDF}
              className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              📑 Export PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

