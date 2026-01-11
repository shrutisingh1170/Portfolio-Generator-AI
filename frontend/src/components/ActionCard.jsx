import { motion } from 'framer-motion';

export default function ActionCard({ icon, title, subtitle, onClick, color = 'blue' }) {
  const colorClasses = {
    blue: {
      bg: 'bg-blue-100 dark:bg-blue-900',
      hover: 'group-hover:bg-blue-200 dark:group-hover:bg-blue-800',
      icon: 'text-blue-600 dark:text-blue-400',
      border: 'hover:border-blue-500 dark:hover:border-blue-400'
    },
    purple: {
      bg: 'bg-purple-100 dark:bg-purple-900',
      hover: 'group-hover:bg-purple-200 dark:group-hover:bg-purple-800',
      icon: 'text-purple-600 dark:text-purple-400',
      border: 'hover:border-purple-500 dark:hover:border-purple-400'
    }
  };

  const colors = colorClasses[color] || colorClasses.blue;

  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-left hover:shadow-2xl transition-all border-2 border-transparent ${colors.border} group`}
    >
      <div className="mb-4">
        <div className={`w-16 h-16 ${colors.bg} rounded-lg flex items-center justify-center ${colors.hover} transition-colors`}>
          <div className={colors.icon}>
            {icon}
          </div>
        </div>
      </div>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        {title}
      </h3>
      <p className="text-gray-600 dark:text-gray-400">
        {subtitle}
      </p>
    </motion.button>
  );
}

