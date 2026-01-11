import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TemplateSelector from './TemplateSelector';

export default function OnboardingSelector() {
  const [mode, setMode] = useState(null); // null, 'create', 'edit'

  const handleCreateNew = () => {
    setMode('create');
  };

  const handleEditExisting = () => {
    setMode('edit');
  };

  const handleBackToLanding = () => {
    setMode(null);
  };

  // If user selected "Create New", show template selector with options bar (Choose Your Template)
  if (mode === 'create') {
    return (
      <TemplateSelector 
        onSelect={() => {}} 
        showEditOption={true}
        initialView="templates" // Show templates by default
        onBackToLanding={handleBackToLanding}
      />
    );
  }

  // If user selected "Edit Existing", show template selector with portfolio list view
  if (mode === 'edit') {
    return (
      <TemplateSelector 
        onSelect={() => {}} 
        showEditOption={true}
        initialView="portfolios" // Show portfolio list by default
        onBackToLanding={handleBackToLanding}
      />
    );
  }

  // Initial landing page - show two options
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-8">
      <AnimatePresence mode="wait">
        <motion.div
          key="landing"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="max-w-4xl w-full"
        >
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Portfolio Builder
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Create a professional resume or CV in minutes
          </p>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create New Portfolio */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCreateNew}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-left hover:shadow-2xl transition-all border-2 border-transparent hover:border-blue-500 dark:hover:border-blue-400 group"
          >
            <div className="mb-4">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-800 transition-colors">
                <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Create New Portfolio
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Start fresh with a new portfolio. Choose from our collection of professional templates.
            </p>
          </motion.button>

          {/* Edit Existing Portfolio */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleEditExisting}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-left hover:shadow-2xl transition-all border-2 border-transparent hover:border-purple-500 dark:hover:border-purple-400 group"
          >
            <div className="mb-4">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center group-hover:bg-purple-200 dark:group-hover:bg-purple-800 transition-colors">
                <svg className="w-8 h-8 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Edit Existing Portfolio
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Continue working on a saved portfolio. Load and edit your previous work.
            </p>
          </motion.button>
        </div>
      </motion.div>
      </AnimatePresence>
    </div>
  );
}
