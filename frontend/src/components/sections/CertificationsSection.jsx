import { usePortfolio } from '../../context/PortfolioContext';
import { 
  isValidDateFlexible, 
  formatMonthYear, 
  formatYear,
  getDateErrorMessage 
} from '../../utils/dateValidation';

export default function CertificationsSection() {
  const { portfolio, updatePortfolio } = usePortfolio();

  const certifications = portfolio.certifications || [];

  const handleAddCertification = () => {
    updatePortfolio({
      certifications: [...certifications, {
        name: '',
        issuer: '',
        issueDate: '',
        expiryDate: '',
        credentialId: '',
        credentialUrl: '',
        hasExpiry: false
      }]
    });
  };

  const handleUpdateCertification = (index, field, value) => {
    const updated = [...certifications];
    
    // Format date inputs - try MM/YYYY first, fallback to YYYY
    if (field === 'issueDate' || field === 'expiryDate') {
      // Try to format as MM/YYYY, if that doesn't work, format as YYYY
      const monthYearFormatted = formatMonthYear(value);
      if (monthYearFormatted.includes('/')) {
        value = monthYearFormatted;
      } else {
        value = formatYear(value);
      }
    }
    
    updated[index] = { ...updated[index], [field]: value };
    updatePortfolio({ certifications: updated });
  };

  const handleRemoveCertification = (index) => {
    updatePortfolio({
      certifications: certifications.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="space-y-4">
      {certifications.map((cert, index) => (
        <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <h4 className="font-medium text-gray-900 dark:text-white">Certification {index + 1}</h4>
            <button
              onClick={() => handleRemoveCertification(index)}
              className="text-red-500 hover:text-red-700 text-sm"
            >
              Remove
            </button>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={cert.name || ''}
              onChange={(e) => handleUpdateCertification(index, 'name', e.target.value)}
              placeholder="Certification Name (e.g., AWS Certified Solutions Architect)"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="text"
              value={cert.issuer || ''}
              onChange={(e) => handleUpdateCertification(index, 'issuer', e.target.value)}
              placeholder="Issuing Organization (e.g., Amazon Web Services)"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div>
              <input
                type="text"
                value={cert.issueDate || ''}
                onChange={(e) => handleUpdateCertification(index, 'issueDate', e.target.value)}
                placeholder="Issue Date (MM/YYYY or YYYY)"
                className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  cert.issueDate && !isValidDateFlexible(cert.issueDate)
                    ? 'border-red-500 dark:border-red-500'
                    : 'border-gray-300 dark:border-gray-600'
                }`}
              />
              {cert.issueDate && !isValidDateFlexible(cert.issueDate) && (
                <p className="text-xs text-red-500 mt-1">{getDateErrorMessage(cert.issueDate, 'flexible')}</p>
              )}
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <input
                  type="text"
                  value={cert.expiryDate || ''}
                  onChange={(e) => handleUpdateCertification(index, 'expiryDate', e.target.value)}
                  placeholder="Expiry Date (MM/YYYY or YYYY)"
                  disabled={!cert.hasExpiry}
                  className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 ${
                    cert.expiryDate && !isValidDateFlexible(cert.expiryDate)
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {cert.expiryDate && !isValidDateFlexible(cert.expiryDate) && (
                  <p className="text-xs text-red-500 mt-1">{getDateErrorMessage(cert.expiryDate, 'flexible')}</p>
                )}
              </div>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={cert.hasExpiry || false}
                  onChange={(e) => handleUpdateCertification(index, 'hasExpiry', e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Has Expiry Date</span>
              </label>
            </div>
            <input
              type="text"
              value={cert.credentialId || ''}
              onChange={(e) => handleUpdateCertification(index, 'credentialId', e.target.value)}
              placeholder="Credential ID (optional)"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="url"
              value={cert.credentialUrl || ''}
              onChange={(e) => handleUpdateCertification(index, 'credentialUrl', e.target.value)}
              placeholder="Verification URL (optional)"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      ))}

      <button
        onClick={handleAddCertification}
        className="w-full px-4 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-500 transition-colors"
      >
        + Add Certification
      </button>
    </div>
  );
}

