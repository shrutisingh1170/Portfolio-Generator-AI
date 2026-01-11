import { motion } from 'framer-motion';
import { renderPortfolio } from '../utils/portfolioRenderer';
import { getSamplePortfolio } from '../utils/portfolioHelpers';

export default function TemplateCard({ template, onSelect, onPreview }) {

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ 
        duration: 0.25,
        ease: [0.4, 0, 0.2, 1],
        opacity: { duration: 0.2 }
      }}
      style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-xl cursor-pointer"
      onClick={onSelect}
    >
      {/* Template Preview */}
      <div className="h-64 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-gray-700 dark:to-gray-600 p-2 relative">
        <div className="absolute top-2 right-2 flex gap-2 z-10">
          {template.isATS && (
            <span className="px-2 py-1 bg-green-500 text-white text-xs font-semibold rounded shadow-md">
              ATS
            </span>
          )}
          {template.recommended && (
            <span className="px-2 py-1 bg-blue-500 text-white text-xs font-semibold rounded shadow-md">
              Recommended
            </span>
          )}
        </div>
        <div className="h-full bg-white dark:bg-gray-800 rounded shadow-inner overflow-hidden relative">
          {/* Actual Template Preview */}
          <iframe
            srcDoc={`
              <!DOCTYPE html>
              <html>
                <head>
                  <meta charset="UTF-8">
                  <meta name="viewport" content="width=device-width, initial-scale=1.0">
                  <script src="https://cdn.tailwindcss.com"></script>
                  <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    html, body { 
                      width: 100%;
                      height: 100%;
                      overflow: hidden;
                    }
                    body {
                      transform: scale(0.3);
                      transform-origin: top left;
                      width: 333.33%;
                      height: 333.33%;
                    }
                  </style>
                </head>
                <body>
                  ${renderPortfolio(getSamplePortfolio(template))}
                </body>
              </html>
            `}
            className="w-full h-full border-0"
            title={`Preview of ${template.name}`}
            style={{ 
              pointerEvents: 'none'
            }}
          />
        </div>
      </div>

      {/* Template Info */}
      <div className="p-4">
        <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-1">
          {template.name}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
          {template.description}
        </p>
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onPreview) {
                onPreview(template);
              }
            }}
            className="flex-1 px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
          >
            Preview
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
          >
            Select Template
          </button>
        </div>
      </div>
    </motion.div>
  );
}

