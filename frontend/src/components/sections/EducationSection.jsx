import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';
import { 
  isValidYear, 
  formatYear, 
  isStartBeforeEndYear,
  getDateErrorMessage 
} from '../../utils/dateValidation';

export default function EducationSection() {
  const { portfolio, updatePortfolio } = usePortfolio();
  const { showToast } = useToast();

  const education = portfolio.education || [];

  const handleAddEducation = () => {
    updatePortfolio({
      education: [...education, {
        institution: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        current: false
      }]
    });
  };

  const handleUpdateEducation = (index, field, value) => {
    const updated = [...education];
    
    // Format date inputs
    if (field === 'startDate') {
      value = formatYear(value);
    } else if (field === 'endDate') {
      value = formatYear(value);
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
      if (startDate && endDate && !isStartBeforeEndYear(startDate, endDate)) {
        showToast('End date must be after start date', 'error');
        return; // Don't update if validation fails
      }
    }
    
    updatePortfolio({ education: updated });
  };

  const handleRemoveEducation = (index) => {
    updatePortfolio({
      education: education.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="space-y-4">
      {education.map((edu, index) => (
        <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <h4 className="font-medium text-gray-900 dark:text-white">Education {index + 1}</h4>
            <button
              onClick={() => handleRemoveEducation(index)}
              className="text-red-500 hover:text-red-700 text-sm"
            >
              Remove
            </button>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={edu.institution || ''}
              onChange={(e) => handleUpdateEducation(index, 'institution', e.target.value)}
              placeholder="Institution Name"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="text"
              value={edu.degree || ''}
              onChange={(e) => handleUpdateEducation(index, 'degree', e.target.value)}
              placeholder="Degree (e.g., Bachelor's, Master's)"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="text"
              value={edu.field || ''}
              onChange={(e) => handleUpdateEducation(index, 'field', e.target.value)}
              placeholder="Field of Study"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="space-y-2">
              <div>
                <input
                  type="text"
                  value={edu.startDate || ''}
                  onChange={(e) => handleUpdateEducation(index, 'startDate', e.target.value)}
                  placeholder="Start Date (YYYY)"
                  className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    edu.startDate && !isValidYear(edu.startDate)
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {edu.startDate && !isValidYear(edu.startDate) && (
                  <p className="text-xs text-red-500 mt-1">{getDateErrorMessage(edu.startDate, 'year')}</p>
                )}
              </div>
              {edu.current !== true && (
                <div>
                  <input
                    type="text"
                    value={edu.endDate || ''}
                    onChange={(e) => handleUpdateEducation(index, 'endDate', e.target.value)}
                    placeholder="End Date (YYYY)"
                    className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      (edu.endDate && !isValidYear(edu.endDate)) || 
                      (edu.startDate && edu.endDate && !isStartBeforeEndYear(edu.startDate, edu.endDate))
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  />
                  {edu.endDate && !isValidYear(edu.endDate) && (
                    <p className="text-xs text-red-500 mt-1">{getDateErrorMessage(edu.endDate, 'year')}</p>
                  )}
                  {edu.startDate && edu.endDate && isValidYear(edu.startDate) && isValidYear(edu.endDate) && !isStartBeforeEndYear(edu.startDate, edu.endDate) && (
                    <p className="text-xs text-red-500 mt-1">End date must be after start date</p>
                  )}
                </div>
              )}
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={edu.current || false}
                onChange={(e) => handleUpdateEducation(index, 'current', e.target.checked)}
                className="rounded"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Currently Studying</span>
            </label>
          </div>
        </div>
      ))}

      <button
        onClick={handleAddEducation}
        className="w-full px-4 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-500 transition-colors"
      >
        + Add Education
      </button>
    </div>
  );
}

