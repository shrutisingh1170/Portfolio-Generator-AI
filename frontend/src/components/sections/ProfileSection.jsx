import { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';
import { formatPhoneNumber, validatePhoneNumber, getPhoneDigits } from '../../utils/phoneFormatter';

export default function ProfileSection() {
  const { portfolio, updatePortfolio, improveWithAI, isAILoading } = usePortfolio();
  const { showToast } = useToast();
  const [isImprovingHeadline, setIsImprovingHeadline] = useState(false);

  const handleChange = (field, value) => {
    updatePortfolio({
      profile: { ...portfolio.profile, [field]: value }
    });
  };

  const handleLocationChange = (e) => {
    const value = e.target.value;
    const capitalized = value.charAt(0).toUpperCase() + value.slice(1);
    handleChange('location', capitalized);
  };

  const handlePhoneChange = (e) => {
    let value = e.target.value;
    
    // Format the phone number as user types
    const formatted = formatPhoneNumber(value);
    
    // Limit to 20 characters (for international numbers with formatting)
    const finalValue = formatted.length > 20 ? formatted.slice(0, 20) : formatted;
    
    handleChange('phone', finalValue);
  };

  // Get validation result
  const phoneValidation = validatePhoneNumber(portfolio.profile.phone || '+91');


  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Full Name
        </label>
        <input
          type="text"
          value={portfolio.profile.fullName || ''}
          onChange={(e) => handleChange('fullName', e.target.value)}
          placeholder="John Doe"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Headline <span className="text-xs text-gray-500">(Max 100 chars)</span>
          </label>
          <button
            onClick={async () => {
              if (!portfolio.profile.headline) {
                showToast('Please enter a headline first', 'warning');
                return;
              }
              setIsImprovingHeadline(true);
              try {
                const result = await improveWithAI('headline', portfolio.profile.headline);
                if (result.ok) {
                  handleChange('headline', result.text);
                  showToast('Headline improved!', 'success');
                } else {
                  showToast(result.error || 'Failed to improve headline', 'error');
                }
              } catch (error) {
                showToast('Error improving headline', 'error');
              } finally {
                setIsImprovingHeadline(false);
              }
            }}
            disabled={isImprovingHeadline || isAILoading}
            className="px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 disabled:opacity-50 transition-colors"
            title="Improve with AI"
          >
            {isImprovingHeadline ? '⏳' : '✨'}
          </button>
        </div>
        <input
          type="text"
          value={portfolio.profile.headline || ''}
          onChange={(e) => handleChange('headline', e.target.value)}
          placeholder="Software Engineer | Full Stack Developer"
          maxLength={100}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <div className="text-xs text-gray-500 mt-1 text-right">
          {portfolio.profile.headline?.length || 0}/100
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Email
        </label>
        <input
          type="email"
          value={portfolio.profile.email || ''}
          onChange={(e) => handleChange('email', e.target.value)}
          placeholder="john.doe@example.com"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Phone <span className="text-xs text-gray-500">(Country code + 10 digits)</span>
          </label>
        </div>
        <input
          type="tel"
          value={portfolio.profile.phone || '+91'}
          onChange={handlePhoneChange}
          placeholder="+91 98765 43210"
          maxLength={20}
          className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            portfolio.profile.phone && !phoneValidation.isValid
              ? 'border-red-500 dark:border-red-500'
              : 'border-gray-300 dark:border-gray-600'
          }`}
        />
        <div className="flex items-center justify-between mt-1">
          <div className="text-xs">
            {portfolio.profile.phone && !phoneValidation.isValid && (
              <span className="text-red-500">{phoneValidation.error || 'Invalid phone number format'}</span>
            )}
            {portfolio.profile.phone && phoneValidation.isValid && phoneValidation.digits > 0 && (
              <span className="text-green-500">✓ {phoneValidation.digits} digits</span>
            )}
          </div>
          <div className="text-xs text-gray-500">
            {portfolio.profile.phone?.length || 0}/20
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Location
        </label>
        <input
          type="text"
          value={portfolio.profile.location || ''}
          onChange={handleLocationChange}
          placeholder="City, Country"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Website <span className="text-xs text-gray-500">(optional)</span>
        </label>
        <input
          type="url"
          value={portfolio.profile.website || ''}
          onChange={(e) => handleChange('website', e.target.value)}
          placeholder="https://yourwebsite.com"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          LinkedIn <span className="text-xs text-gray-500">(optional)</span>
        </label>
        <input
          type="url"
          value={portfolio.profile.linkedin || ''}
          onChange={(e) => handleChange('linkedin', e.target.value)}
          placeholder="https://linkedin.com/in/yourprofile"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          GitHub <span className="text-xs text-gray-500">(optional)</span>
        </label>
        <input
          type="url"
          value={portfolio.profile.github || ''}
          onChange={(e) => handleChange('github', e.target.value)}
          placeholder="https://github.com/yourusername"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
    </div>
  );
}

