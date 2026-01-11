import { usePortfolio } from '../../context/PortfolioContext';

export default function LinksSection() {
  const { portfolio, updatePortfolio } = usePortfolio();

  const links = portfolio.links || [];

  const handleAddLink = () => {
    updatePortfolio({
      links: [...links, { label: '', url: '' }]
    });
  };

  const handleUpdateLink = (index, field, value) => {
    const updated = [...links];
    updated[index] = { ...updated[index], [field]: value };
    updatePortfolio({ links: updated });
  };

  const handleRemoveLink = (index) => {
    updatePortfolio({
      links: links.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="space-y-4">
      {links.map((link, index) => (
        <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <h4 className="font-medium text-gray-900 dark:text-white">Link {index + 1}</h4>
            <button
              onClick={() => handleRemoveLink(index)}
              className="text-red-500 hover:text-red-700 text-sm"
            >
              Remove
            </button>
          </div>

          <div className="space-y-2">
            <input
              type="text"
              value={link.label || ''}
              onChange={(e) => handleUpdateLink(index, 'label', e.target.value)}
              placeholder="Label (e.g., Website, LinkedIn, GitHub, Instagram, Twitter, YouTube)"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="url"
              value={link.url || ''}
              onChange={(e) => handleUpdateLink(index, 'url', e.target.value)}
              placeholder="https://example.com"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      ))}

      <button
        onClick={handleAddLink}
        className="text-sm text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
      >
        + Add Link
      </button>
    </div>
  );
}

