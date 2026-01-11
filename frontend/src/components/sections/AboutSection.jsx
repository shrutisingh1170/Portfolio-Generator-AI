import { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';

export default function AboutSection() {
  const { portfolio, updatePortfolio, improveWithAI, isAILoading } = usePortfolio();
  const { showToast } = useToast();
  const [isImproving, setIsImproving] = useState(false);

  const handleChange = (value) => {
    updatePortfolio({
      about: { summary: value }
    });
  };

  const handleImprove = async () => {
    if (!portfolio.about?.summary) {
      showToast('Please enter some text first', 'warning');
      return;
    }
    setIsImproving(true);
    try {
      const result = await improveWithAI('about', portfolio.about.summary);
      if (result.ok) {
        handleChange(result.text);
        showToast('Text improved successfully!', 'success');
      } else {
        showToast(result.error || 'Failed to improve text', 'error');
      }
    } catch (error) {
      showToast('Error improving text', 'error');
    } finally {
      setIsImproving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Summary <span className="text-xs text-gray-500">(60-110 words, Max 600 chars)</span>
        </label>
        <button
          onClick={handleImprove}
          disabled={isImproving || isAILoading}
          className="px-3 py-1.5 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isImproving || isAILoading ? '⏳' : '✨'} AI Improve
        </button>
      </div>
      <textarea
        value={portfolio.about?.summary || ''}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Write a brief professional summary about yourself..."
        rows={6}
        maxLength={600}
        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
      />
      <div className="text-xs text-gray-500 text-right">
        {portfolio.about?.summary?.length || 0}/600 characters
      </div>
    </div>
  );
}

