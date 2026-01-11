import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';
import ProfileSection from './sections/ProfileSection';
import AboutSection from './sections/AboutSection';
import SkillsSection from './sections/SkillsSection';
import ExperienceSection from './sections/ExperienceSection';
import ProjectsSection from './sections/ProjectsSection';
import EducationSection from './sections/EducationSection';
import CertificationsSection from './sections/CertificationsSection';
import LinksSection from './sections/LinksSection';

const allSections = [
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'about', label: 'About', icon: '📝' },
  { id: 'skills', label: 'Skills', icon: '🛠️' },
  { id: 'experience', label: 'Experience', icon: '💼' },
  { id: 'projects', label: 'Projects', icon: '🚀' },
  { id: 'education', label: 'Education', icon: '🎓' },
  { id: 'certifications', label: 'Certifications', icon: '🏆' },
  { id: 'links', label: 'Links', icon: '🔗' }
];

export default function EditorPanel() {
  const { portfolio, updatePortfolio } = usePortfolio();
  const [openSections, setOpenSections] = useState(['profile', 'about']);

  // Get section order from portfolio settings or use default
  const sectionOrder = useMemo(() => {
    if (portfolio.settings?.sectionOrder && Array.isArray(portfolio.settings.sectionOrder)) {
      return portfolio.settings.sectionOrder;
    }
    return allSections.map(s => s.id);
  }, [portfolio.settings?.sectionOrder]);

  // Sort sections based on order
  const sections = useMemo(() => {
    return sectionOrder
      .map(id => allSections.find(s => s.id === id))
      .filter(Boolean);
  }, [sectionOrder]);

  const toggleSection = (id) => {
    setOpenSections(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const moveSection = (id, direction) => {
    // Don't allow moving Profile or About sections
    if (id === 'profile' || id === 'about') {
      return;
    }

    const currentIndex = sectionOrder.indexOf(id);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= sectionOrder.length) return;

    const newOrder = [...sectionOrder];
    [newOrder[currentIndex], newOrder[newIndex]] = [newOrder[newIndex], newOrder[currentIndex]];
    
    // Ensure settings object exists
    const currentSettings = portfolio.settings || {};
    
    updatePortfolio({
      settings: {
        ...currentSettings,
        sectionOrder: newOrder
      }
    });
  };

  return (
    <div className="w-96 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto scrollbar-thin">
      <div className="p-4">
        {/* ATS Mode Toggle */}
        <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              ATS-Friendly Mode
            </span>
            <div className="relative inline-block w-11 h-6">
              <input
                type="checkbox"
                checked={portfolio.settings?.atsMode || false}
                onChange={(e) => updatePortfolio({
                  settings: { ...portfolio.settings, atsMode: e.target.checked }
                })}
                className="sr-only peer"
              />
              <div className="absolute inset-0 bg-gray-300 dark:bg-gray-600 rounded-full transition-colors duration-200 peer-checked:bg-blue-500 dark:peer-checked:bg-blue-600"></div>
              <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${portfolio.settings?.atsMode ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </div>
          </label>
        </div>

        {/* Sections */}
        <AnimatePresence mode="popLayout">
          <div className="space-y-2">
            {sections.map((section, index) => (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 5, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -5, scale: 0.98 }}
                transition={{ 
                  duration: 0.2,
                  ease: [0.4, 0, 0.2, 1],
                  opacity: { duration: 0.15 }
                }}
                style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
                className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm hover:shadow-md"
              >
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="flex-1 px-4 py-3 flex items-center justify-between bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <span className="flex items-center gap-2 font-medium text-gray-900 dark:text-white">
                      <span>{section.icon}</span>
                      {section.label}
                    </span>
                    <svg
                      className={`w-5 h-5 text-gray-500 ${
                        openSections.includes(section.id) ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {/* Position Controls - Only show for sections that can be reordered */}
                  {/* Profile and About sections stay fixed at top, others can be reordered */}
                  {section.id !== 'profile' && section.id !== 'about' && (
                    <div className="flex flex-col pr-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(section.id, 'up');
                        }}
                        disabled={index === 0}
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move up"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                        </svg>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(section.id, 'down');
                        }}
                        disabled={index === sections.length - 1}
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move down"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  {openSections.includes(section.id) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ 
                        duration: 0.2,
                        ease: [0.4, 0, 0.2, 1],
                        opacity: { duration: 0.15 }
                      }}
                      style={{ willChange: 'height, opacity', transform: 'translateZ(0)' }}
                      className="p-4 bg-white dark:bg-gray-800"
                    >
                      {section.id === 'profile' && <ProfileSection />}
                      {section.id === 'about' && <AboutSection />}
                      {section.id === 'skills' && <SkillsSection />}
                      {section.id === 'experience' && <ExperienceSection />}
                      {section.id === 'projects' && <ProjectsSection />}
                      {section.id === 'education' && <EducationSection />}
                      {section.id === 'certifications' && <CertificationsSection />}
                      {section.id === 'links' && <LinksSection />}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      </div>
    </div>
  );
}

