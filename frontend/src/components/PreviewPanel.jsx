import { useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';
import { useDeviceView } from '../context/DeviceViewContext';
import { renderPortfolio } from '../utils/portfolioRenderer';

export const devices = [
  { id: 'desktop', label: 'Desktop', width: '100%' },
  { id: 'tablet', label: 'Tablet', width: '768px' },
  { id: 'mobile', label: 'Mobile', width: '375px' }
];

export default function PreviewPanel() {
  const { portfolio } = usePortfolio();
  const { selectedDevice } = useDeviceView();
  const previewRef = useRef(null);
  const lastPortfolioRef = useRef(null);

  const deviceWidth = devices.find(d => d.id === selectedDevice)?.width || '100%';

  // Memoize the rendered HTML to prevent unnecessary re-renders
  // Only re-render when portfolio content actually changes
  const renderedHTML = useMemo(() => {
    return renderPortfolio(portfolio);
  }, [
    portfolio.profile?.fullName,
    portfolio.profile?.headline,
    portfolio.profile?.email,
    portfolio.profile?.phone,
    portfolio.profile?.location,
    portfolio.profile?.website,
    portfolio.profile?.linkedin,
    portfolio.profile?.github,
    portfolio.about?.summary,
    JSON.stringify(portfolio.skills),
    JSON.stringify(portfolio.experience),
    JSON.stringify(portfolio.projects),
    JSON.stringify(portfolio.education),
    JSON.stringify(portfolio.certifications),
    portfolio.settings?.templateId,
    portfolio.settings?.atsMode
  ]);

  // Callback ref to set content immediately when element is mounted
  const setPreviewRef = (element) => {
    previewRef.current = element;
    if (element && renderedHTML) {
      element.innerHTML = renderedHTML;
      lastPortfolioRef.current = renderedHTML;
    }
  };

  // Initialize and update preview content smoothly
  useEffect(() => {
    if (!previewRef.current) return;

    // Only update if content actually changed
    if (lastPortfolioRef.current === renderedHTML) return;

    // Preserve scroll position
    const scrollTop = previewRef.current.scrollTop;
    const scrollLeft = previewRef.current.scrollLeft;

    // Use requestAnimationFrame for smooth, non-blocking updates
    let rafId = requestAnimationFrame(() => {
      if (previewRef.current && lastPortfolioRef.current !== renderedHTML) {
        // Fade out slightly during update to prevent flicker
        previewRef.current.style.opacity = '0.95';
        previewRef.current.style.transition = 'opacity 0.1s ease-out';
        
        requestAnimationFrame(() => {
          if (previewRef.current) {
            previewRef.current.innerHTML = renderedHTML;
            lastPortfolioRef.current = renderedHTML;
            
            // Restore scroll position and fade in
            requestAnimationFrame(() => {
              if (previewRef.current) {
                previewRef.current.scrollTop = scrollTop;
                previewRef.current.scrollLeft = scrollLeft;
                previewRef.current.style.opacity = '1';
                previewRef.current.style.transition = 'opacity 0.15s ease-in';
              }
            });
          }
        });
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [renderedHTML]);

  return (
    <div className="flex-1 bg-gray-100 dark:bg-gray-900 flex flex-col">

      {/* Preview Area */}
      <div className="flex-1 overflow-auto scrollbar-thin p-8 flex justify-center">
        <motion.div
          layout
          key={selectedDevice}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ 
            opacity: 1, 
            scale: 1,
            width: deviceWidth
          }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ 
            layout: { 
              duration: 0.4, 
              ease: [0.4, 0, 0.2, 1] 
            },
            opacity: { duration: 0.25 },
            scale: { duration: 0.25 }
          }}
          style={{ 
            maxWidth: '100%',
            willChange: 'transform, opacity, width',
            transform: 'translateZ(0)'
          }}
          className="bg-white dark:bg-gray-800 shadow-2xl rounded-lg overflow-auto scrollbar-thin"
        >
          <div
            ref={setPreviewRef}
            className="portfolio-preview"
          />
        </motion.div>
      </div>
    </div>
  );
}

