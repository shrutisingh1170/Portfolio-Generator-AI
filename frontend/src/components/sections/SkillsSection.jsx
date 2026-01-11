import { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';

export default function SkillsSection() {
  const { portfolio, updatePortfolio } = usePortfolio();
  const [newSkill, setNewSkill] = useState('');

  const skills = portfolio.skills || [];

  const handleAddSkill = () => {
    if (newSkill.trim()) {
      updatePortfolio({
        skills: [...skills, newSkill.trim()]
      });
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (index) => {
    updatePortfolio({
      skills: skills.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
          placeholder="Add a skill (e.g., JavaScript, React)"
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={handleAddSkill}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Add
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {skills.map((skill, index) => (
          <span
            key={index}
            className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm flex items-center gap-2"
          >
            {skill}
            <button
              onClick={() => handleRemoveSkill(index)}
              className="text-blue-600 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-100"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

