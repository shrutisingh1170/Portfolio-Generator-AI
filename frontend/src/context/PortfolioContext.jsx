import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import axios from 'axios';
import { templates, getTemplateById } from '../data/templates';
import { useAuth } from './AuthContext';
import { getAxiosConfig } from '../utils/apiHelpers';

const PortfolioContext = createContext();

const API_BASE = '/api';

const initialPortfolio = {
  _id: null,
  name: null,
  isPublished: false,
  slug: null,
  profile: {
    fullName: '',
    headline: '',
    email: '',
    phone: '+91',
    location: '',
    website: '',
    linkedin: '',
    github: ''
  },
  about: {
    summary: ''
  },
  skills: [],
  experience: [],
  projects: [],
  education: [],
  certifications: [],
  links: [],
  settings: {
    atsMode: false,
    theme: 'bootstrap',
    sectionOrder: ['profile', 'about', 'skills', 'experience', 'projects', 'education', 'certifications', 'links']
  }
};

const STORAGE_KEY = 'portfolio_draft';

// Load portfolio from localStorage
const loadFromStorage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      
      // Migrate old links format (object) to new format (array)
      let migratedLinks = parsed.links;
      if (parsed.links && !Array.isArray(parsed.links)) {
        migratedLinks = [];
        if (parsed.links.website) migratedLinks.push({ label: 'Website', url: parsed.links.website });
        if (parsed.links.linkedin) migratedLinks.push({ label: 'LinkedIn', url: parsed.links.linkedin });
        if (parsed.links.github) migratedLinks.push({ label: 'GitHub', url: parsed.links.github });
      }
      
      // Merge with initialPortfolio to ensure all fields exist
      return {
        ...initialPortfolio,
        ...parsed,
        profile: { ...initialPortfolio.profile, ...(parsed.profile || {}) },
        about: { ...initialPortfolio.about, ...(parsed.about || {}) },
        settings: { ...initialPortfolio.settings, ...(parsed.settings || {}) },
        links: migratedLinks || []
      };
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error);
  }
  return initialPortfolio;
};

// Save portfolio to localStorage
const saveToStorage = (portfolioData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolioData));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

export function PortfolioProvider({ children }) {
  const { user } = useAuth();
  const [portfolio, setPortfolio] = useState(() => loadFromStorage());
  const [isLoading, setIsLoading] = useState(false);
  const [isAILoading, setIsAILoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle'); // idle, saving, saved, error
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const autoSaveTimerRef = useRef(null);
  const portfolioRef = useRef(portfolio);
  
  // Keep ref in sync with state
  useEffect(() => {
    portfolioRef.current = portfolio;
  }, [portfolio]);

  // Check if portfolio has any user content
  const hasContent = useCallback((p) => {
    if (!p) return false;
    return !!(
      p.profile?.fullName ||
      p.profile?.headline ||
      p.profile?.email ||
      p.about?.summary ||
      (p.skills && p.skills.length > 0) ||
      (p.experience && p.experience.length > 0) ||
      (p.projects && p.projects.length > 0) ||
      (p.education && p.education.length > 0) ||
      (p.certifications && p.certifications.length > 0)
    );
  }, []);

  const updatePortfolio = useCallback((updates) => {
    setPortfolio(prev => {
      const updated = { ...prev, ...updates };
      // Check if there are unsaved changes
      const hasContentNow = hasContent(updated);
      // Save to localStorage immediately for persistence across refreshes
      saveToStorage(updated);
      
      // Auto-save to backend if portfolio has been saved before (_id exists)
      // Only auto-save if portfolio has _id (not first time) and has content
      if (updated._id && hasContentNow) {
        // Clear previous auto-save timer
        if (autoSaveTimerRef.current) {
          clearTimeout(autoSaveTimerRef.current);
        }
        
        // Don't set hasUnsavedChanges immediately - wait for auto-save to complete
        // This prevents the banner from showing during normal auto-save flow
        
        // Debounce auto-save - wait 2 seconds after last update
        autoSaveTimerRef.current = setTimeout(async () => {
          try {
            // Use ref to get latest portfolio state
            const currentPortfolio = portfolioRef.current;
            const currentName = currentPortfolio.name || 'Untitled Portfolio';
            // Call savePortfolio with latest state
            await savePortfolio(currentName, false);
            setHasUnsavedChanges(false);
          } catch (error) {
            console.error('Auto-save failed:', error);
            // Only set hasUnsavedChanges to true if auto-save fails
            setHasUnsavedChanges(true);
          }
        }, 2000);
      } else {
        // If no _id (first time), mark as unsaved but don't auto-save
        // User must save manually first
        setHasUnsavedChanges(hasContentNow);
      }
      
      return updated;
    });
  }, [hasContent]);

  const savePortfolio = useCallback(async (name = 'Untitled Portfolio', skipTimestamp = false) => {
    // Check if user is authenticated
    if (!user?.id) {
      console.error('User not authenticated. Cannot save portfolio.');
      setSaveStatus('error');
      throw new Error('Please log in to save your portfolio');
    }
    
    setIsLoading(true);
    setSaveStatus('saving');
    try {
      // Use ref to get latest portfolio state
      const currentPortfolio = portfolioRef.current;
      let finalName = name.trim();
      let response;
      
      // Check if portfolio has _id (already saved before)
      if (currentPortfolio._id) {
        // UPDATE existing portfolio (subsequent saves)
        // Remove existing timestamp pattern if present before adding new one
        const timestampPattern = /_\d{4}_\d{2}_\d{2}--\d{2}-\d{2}-\d{2}$/;
        if (timestampPattern.test(finalName)) {
          finalName = finalName.replace(timestampPattern, '').trim();
        }
        
        // Generate timestamp in format YYYY_MM_DD--HH-MM-SS
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        const timestamp = `${year}_${month}_${day}--${hours}-${minutes}-${seconds}`;
        
        // Add timestamp to name for uniqueness
        if (!finalName || finalName === 'Untitled Portfolio') {
          finalName = `Portfolio_${timestamp}`;
        } else {
          // Append timestamp to the name
          finalName = `${finalName}_${timestamp}`;
        }
        
        // Use PUT to update existing portfolio
        response = await axios.put(
          `${API_BASE}/portfolios/${currentPortfolio._id}`,
          {
            name: finalName,
            portfolio: currentPortfolio,
            userId: user?.id
          },
          getAxiosConfig(user?.id)
        );
      } else {
        // CREATE new portfolio (first save)
        // For first save, if skipTimestamp is true, use the name as-is (user provided name)
        // If skipTimestamp is false or name is empty, add timestamp
        if (!skipTimestamp) {
          // Generate timestamp in format YYYY_MM_DD--HH-MM-SS
          const now = new Date();
          const year = now.getFullYear();
          const month = String(now.getMonth() + 1).padStart(2, '0');
          const day = String(now.getDate()).padStart(2, '0');
          const hours = String(now.getHours()).padStart(2, '0');
          const minutes = String(now.getMinutes()).padStart(2, '0');
          const seconds = String(now.getSeconds()).padStart(2, '0');
          const timestamp = `${year}_${month}_${day}--${hours}-${minutes}-${seconds}`;
          
          // Add timestamp to name to avoid duplicates
          if (!finalName || finalName === 'Untitled Portfolio') {
            finalName = `Portfolio_${timestamp}`;
          } else {
            // Append timestamp to the name
            finalName = `${finalName}_${timestamp}`;
          }
        }
        // If skipTimestamp is true, use the name as provided (no timestamp)
        
        // Use POST to create new portfolio
        response = await axios.post(
          `${API_BASE}/portfolios`,
          {
            name: finalName,
            portfolio: currentPortfolio,
            userId: user?.id
          },
          getAxiosConfig(user?.id)
        );
      }
      
      // Update portfolio state with name and _id
      const updatedPortfolio = {
        ...currentPortfolio,
        name: finalName,
        _id: response.data.id || currentPortfolio._id // Store _id from response
      };
      
      setPortfolio(prev => updatedPortfolio);
      setSaveStatus('saved');
      setHasUnsavedChanges(false); // Mark as saved
      // Update localStorage with saved portfolio
      saveToStorage(updatedPortfolio);
      setTimeout(() => setSaveStatus('idle'), 2000);
      return response.data;
    } catch (error) {
      setSaveStatus('error');
      console.error('Save error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [portfolio, user]);

  const loadPortfolio = useCallback(async (id) => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        `${API_BASE}/portfolios/${id}`,
        getAxiosConfig(user?.id)
      );
      // Merge loaded data with initial structure to ensure all fields exist
      const loadedData = response.data.portfolio || {};
      
      // Migrate old links format (object) to new format (array)
      let migratedLinks = loadedData.links;
      if (loadedData.links && !Array.isArray(loadedData.links)) {
        migratedLinks = [];
        if (loadedData.links.website) migratedLinks.push({ label: 'Website', url: loadedData.links.website });
        if (loadedData.links.linkedin) migratedLinks.push({ label: 'LinkedIn', url: loadedData.links.linkedin });
        if (loadedData.links.github) migratedLinks.push({ label: 'GitHub', url: loadedData.links.github });
      }
      
      const loadedPortfolio = {
        ...initialPortfolio,
        ...loadedData,
        profile: { ...initialPortfolio.profile, ...(loadedData.profile || {}) },
        about: { ...initialPortfolio.about, ...(loadedData.about || {}) },
        settings: { ...initialPortfolio.settings, ...(loadedData.settings || {}) },
        links: migratedLinks || [],
        _id: response.data.id || id, // Store _id from response for tracking
        name: response.data.name || loadedData.name || 'Untitled Portfolio', // Store name
        isPublished: response.data.isPublished || false, // Store publish status
        slug: response.data.slug || null // Store slug for sharing
      };
      setPortfolio(loadedPortfolio);
      setHasUnsavedChanges(false); // Reset unsaved changes when loading
      // Save loaded portfolio to localStorage
      saveToStorage(loadedPortfolio);
      return response.data;
    } catch (error) {
      console.error('Load error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  const loadPortfolioList = useCallback(async () => {
    try {
      const response = await axios.get(
        `${API_BASE}/portfolios`,
        getAxiosConfig(user?.id)
      );
      return response.data;
    } catch (error) {
      console.error('Load list error:', error);
      throw error;
    }
  }, [user?.id]);

  const improveWithAI = useCallback(async (task, text, context = null) => {
    setIsAILoading(true);
    try {
      const response = await axios.post(`${API_BASE}/ai/refine`, {
        task,
        text,
        context: context || portfolio
      });
      return response.data;
    } catch (error) {
      console.error('AI error:', error);
      // Return error in same format as backend
      if (error.response && error.response.data) {
        return {
          ok: false,
          text: text, // Return original text as fallback
          layout: null,
          notes: [],
          needs_input: [],
          error: error.response.data.error || error.message || 'Failed to improve text'
        };
      }
      return {
        ok: false,
        text: text,
        layout: null,
        notes: [],
        needs_input: [],
        error: error.message || 'Network error. Please check your connection.'
      };
    } finally {
      setIsAILoading(false);
    }
  }, [portfolio]);

  const exportPDF = useCallback(async (html) => {
    try {
      const response = await axios.post(`${API_BASE}/export/pdf`, { html }, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'portfolio.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('PDF export error:', error);
      throw error;
    }
  }, []);

  const fetchGitHub = useCallback(async (url, type = 'profile') => {
    try {
      const response = await axios.post(`${API_BASE}/export/github`, { url, type });
      return response.data;
    } catch (error) {
      console.error('GitHub fetch error:', error);
      throw error;
    }
  }, []);

  const importFromGitHub = useCallback(async (repoUrl) => {
    try {
      const response = await axios.post(`${API_BASE}/export/import/github`, { repoUrl });
      return response.data;
    } catch (error) {
      console.error('GitHub import error:', error);
      return {
        ok: false,
        error: error.response?.data?.error || error.message || 'Failed to import from GitHub'
      };
    }
  }, []);

  // Template functions
  const getTemplates = useCallback(() => {
    return templates;
  }, []);

  const applyTemplate = useCallback((templateId) => {
    const template = getTemplateById(templateId);
    if (!template) {
      throw new Error('Template not found');
    }

    setPortfolio(prev => {
      const updated = { ...prev };
      
      // Apply structure (section order, visibility)
      updated.settings = {
        ...prev.settings,
        sectionOrder: template.structure?.sectionOrder || prev.settings?.sectionOrder || [],
        sectionVisibility: template.structure?.sectionVisibility || prev.settings?.sectionVisibility || {},
        templateId: template.id
      };

      // Apply placeholders ONLY if field is empty (preserve user content)
      if (template.placeholders) {
        // Profile placeholders
        if (template.placeholders.headline && !updated.profile?.headline) {
          updated.profile = {
            ...updated.profile,
            headline: template.placeholders.headline
          };
        }
        if (template.placeholders.location && !updated.profile?.location) {
          updated.profile = {
            ...updated.profile,
            location: template.placeholders.location
          };
        }
        
        // About summary placeholder
        if (template.placeholders.summary && !updated.about?.summary) {
          updated.about = {
            ...updated.about,
            summary: template.placeholders.summary
          };
        }
      }

      // Apply styling (merge, don't overwrite existing user preferences)
      if (template.styling) {
        updated.settings = {
          ...updated.settings,
          primaryColor: template.styling.primaryColor || updated.settings?.primaryColor,
          spacing: template.styling.spacing || updated.settings?.spacing
        };
      }

      // Apply ATS mode if template is ATS-optimized
      if (template.isATS) {
        updated.settings.atsMode = true;
      }

      // Save to localStorage
      saveToStorage(updated);
      // Don't mark as unsaved when applying template - wait for first save
      return updated;
    });
  }, []);

  const switchTemplate = useCallback((templateId) => {
    // Same as applyTemplate, but can add warning/confirmation logic here if needed
    return applyTemplate(templateId);
  }, [applyTemplate]);

  const togglePublish = useCallback(async (isPublished) => {
    if (!user?.id) {
      throw new Error('Please log in to publish/unpublish your portfolio');
    }

    if (!portfolio._id) {
      throw new Error('Please save your portfolio first before publishing');
    }

    setIsLoading(true);
    try {
      const response = await axios.patch(
        `${API_BASE}/portfolios/${portfolio._id}/publish`,
        { isPublished },
        getAxiosConfig(user.id)
      );

      // Update local portfolio state
      setPortfolio(prev => ({ 
        ...prev, 
        isPublished: response.data.isPublished,
        slug: response.data.slug || prev.slug
      }));
      
      // Update localStorage
      const updated = { 
        ...portfolio, 
        isPublished: response.data.isPublished,
        slug: response.data.slug || portfolio.slug
      };
      saveToStorage(updated);

      return response.data;
    } catch (error) {
      console.error('Toggle publish error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [portfolio, user?.id]);

  // Check if portfolio has been saved to backend at least once
  const isFirstTime = useCallback(() => {
    // If portfolio has no _id, it hasn't been saved to backend yet (first time)
    return !portfolio._id;
  }, [portfolio._id]);

  // Reset portfolio to initial state (clears all input data but preserves template selection)
  const resetPortfolio = useCallback(() => {
    // Preserve important metadata - template selection and preferences
    const preservedSettings = {
      ...initialPortfolio.settings,
      templateId: portfolio.settings?.templateId || null, // Keep templateId - template stays selected
      atsMode: portfolio.settings?.atsMode || false, // Keep ATS mode preference
      // Preserve any template-specific styling if exists
      primaryColor: portfolio.settings?.primaryColor,
      spacing: portfolio.settings?.spacing,
      theme: portfolio.settings?.theme || 'bootstrap'
    };
    
    const resetData = {
      ...initialPortfolio,
      _id: portfolio._id, // Keep the _id if portfolio was saved
      name: portfolio.name || 'Untitled Portfolio', // Keep the name or use default
      isPublished: false, // Reset publish status
      slug: null, // Reset slug
      settings: preservedSettings, // Preserve template and ATS settings
      // Clear all user input data but keep template selection
      profile: { ...initialPortfolio.profile },
      about: { ...initialPortfolio.about },
      skills: [],
      experience: [],
      projects: [],
      education: [],
      certifications: [],
      links: []
    };
    setPortfolio(resetData);
    saveToStorage(resetData);
    setHasUnsavedChanges(false);
  }, [portfolio._id, portfolio.name, portfolio.settings]);

  return (
    <PortfolioContext.Provider value={{
      portfolio,
      updatePortfolio,
      savePortfolio,
      loadPortfolio,
      loadPortfolioList,
      improveWithAI,
      exportPDF,
      fetchGitHub,
      importFromGitHub,
      getTemplates,
      applyTemplate,
      switchTemplate,
      togglePublish,
      resetPortfolio,
      isLoading,
      isAILoading,
      saveStatus,
      hasUnsavedChanges,
      hasContent,
      isFirstTime
    }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export const usePortfolio = () => useContext(PortfolioContext);

