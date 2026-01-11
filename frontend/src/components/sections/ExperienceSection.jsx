import { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';
import { 
  isValidMonthYear, 
  formatMonthYear, 
  isStartBeforeEndMonthYear,
  getDateErrorMessage 
} from '../../utils/dateValidation';

export default function ExperienceSection() {
  const { portfolio, updatePortfolio, improveWithAI, isAILoading } = usePortfolio();
  const { showToast } = useToast();
  const [isImproving, setIsImproving] = useState({});

  const experiences = portfolio.experience || [];

  const handleAddExperience = () => {
    updatePortfolio({
      experience: [...experiences, {
        company: '',
        position: '',
        startDate: '',
        endDate: '',
        current: false,
        bullets: []
      }]
    });
  };

  const handleUpdateExperience = (index, field, value) => {
    const updated = [...experiences];
    
    // Format date inputs
    if (field === 'startDate') {
      value = formatMonthYear(value);
    } else if (field === 'endDate') {
      value = formatMonthYear(value);
    }
    
    updated[index] = { ...updated[index], [field]: value };
    
    // If marking as current, clear endDate
    if (field === 'current' && value === true) {
      updated[index].endDate = '';
    }
    
    // Validate end date is after start date
    if ((field === 'startDate' || field === 'endDate') && !updated[index].current) {
      const startDate = updated[index].startDate;
      const endDate = updated[index].endDate;
      if (startDate && endDate && !isStartBeforeEndMonthYear(startDate, endDate)) {
        showToast('End date must be after start date', 'error');
        return; // Don't update if validation fails
      }
    }
    
    updatePortfolio({ experience: updated });
  };

  const handleAddBullet = (expIndex) => {
    const updated = [...experiences];
    updated[expIndex].bullets = [...(updated[expIndex].bullets || []), ''];
    updatePortfolio({ experience: updated });
  };

  const handleUpdateBullet = (expIndex, bulletIndex, value) => {
    const updated = [...experiences];
    updated[expIndex].bullets[bulletIndex] = value;
    updatePortfolio({ experience: updated });
  };

  const handleRemoveBullet = (expIndex, bulletIndex) => {
    const updated = [...experiences];
    updated[expIndex].bullets = updated[expIndex].bullets.filter((_, i) => i !== bulletIndex);
    updatePortfolio({ experience: updated });
  };

  const handleRemoveExperience = (index) => {
    updatePortfolio({
      experience: experiences.filter((_, i) => i !== index)
    });
  };

  const handleImproveBullet = async (expIndex, bulletIndex) => {
    const bullet = experiences[expIndex].bullets[bulletIndex];
    if (!bullet) return;
    
    setIsImproving({ [`${expIndex}-${bulletIndex}`]: true });
    try {
      const result = await improveWithAI('bullet', bullet);
      if (result.ok) {
        handleUpdateBullet(expIndex, bulletIndex, result.text);
        showToast('Bullet improved!', 'success');
      } else {
        showToast(result.error || 'Failed to improve bullet', 'error');
      }
    } catch (error) {
      showToast('Error improving bullet', 'error');
    } finally {
      setIsImproving({ [`${expIndex}-${bulletIndex}`]: false });
    }
  };

  return (
    <div className="space-y-4">
      {experiences.map((exp, expIndex) => (
        <div key={expIndex} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <h4 className="font-medium text-gray-900 dark:text-white">Experience {expIndex + 1}</h4>
            <button
              onClick={() => handleRemoveExperience(expIndex)}
              className="text-red-500 hover:text-red-700 text-sm"
            >
              Remove
            </button>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={exp.company || ''}
              onChange={(e) => handleUpdateExperience(expIndex, 'company', e.target.value)}
              placeholder="Company Name"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="text"
              value={exp.position || ''}
              onChange={(e) => handleUpdateExperience(expIndex, 'position', e.target.value)}
              placeholder="Job Title"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="space-y-2">
              <div>
                <input
                  type="text"
                  value={exp.startDate || ''}
                  onChange={(e) => handleUpdateExperience(expIndex, 'startDate', e.target.value)}
                  placeholder="Start Date (MM/YYYY)"
                  className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    exp.startDate && !isValidMonthYear(exp.startDate)
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {exp.startDate && !isValidMonthYear(exp.startDate) && (
                  <p className="text-xs text-red-500 mt-1">{getDateErrorMessage(exp.startDate, 'month-year')}</p>
                )}
              </div>
              {exp.current !== true && (
                <div>
                  <input
                    type="text"
                    value={exp.endDate || ''}
                    onChange={(e) => handleUpdateExperience(expIndex, 'endDate', e.target.value)}
                    placeholder="End Date (MM/YYYY)"
                    className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      (exp.endDate && !isValidMonthYear(exp.endDate)) || 
                      (exp.startDate && exp.endDate && !isStartBeforeEndMonthYear(exp.startDate, exp.endDate))
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  />
                  {exp.endDate && !isValidMonthYear(exp.endDate) && (
                    <p className="text-xs text-red-500 mt-1">{getDateErrorMessage(exp.endDate, 'month-year')}</p>
                  )}
                  {exp.startDate && exp.endDate && isValidMonthYear(exp.startDate) && isValidMonthYear(exp.endDate) && !isStartBeforeEndMonthYear(exp.startDate, exp.endDate) && (
                    <p className="text-xs text-red-500 mt-1">End date must be after start date</p>
                  )}
                </div>
              )}
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={exp.current || false}
                onChange={(e) => handleUpdateExperience(expIndex, 'current', e.target.checked)}
                className="rounded"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Current Position</span>
            </label>

            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Responsibilities:</div>
              {(exp.bullets || []).map((bullet, bulletIndex) => (
                <div key={bulletIndex} className="flex gap-2">
                  <input
                    type="text"
                    value={bullet}
                    onChange={(e) => handleUpdateBullet(expIndex, bulletIndex, e.target.value)}
                    placeholder="Describe your responsibility..."
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                  <button
                    onClick={() => handleImproveBullet(expIndex, bulletIndex)}
                    disabled={isImproving[`${expIndex}-${bulletIndex}`] || isAILoading}
                    className="px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 disabled:opacity-50"
                    title="Improve with AI"
                  >
                    ✨
                  </button>
                  <button
                    onClick={() => handleRemoveBullet(expIndex, bulletIndex)}
                    className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                onClick={() => handleAddBullet(expIndex)}
                className="text-sm text-blue-500 hover:text-blue-700"
              >
                + Add Bullet Point
              </button>
            </div>
          </div>
        </div>
      ))}

      <button
        onClick={handleAddExperience}
        className="w-full px-4 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-500 transition-colors"
      >
        + Add Experience
      </button>
    </div>
  );
}

