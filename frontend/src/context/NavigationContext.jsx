import { createContext, useContext, useState, useCallback } from 'react';

const NavigationContext = createContext();

export function NavigationProvider({ children }) {
  const [currentView, setCurrentView] = useState('onboarding'); // onboarding, templates, editor
  const [navigationHistory, setNavigationHistory] = useState(['onboarding']);

  const navigateTo = useCallback((view, addToHistory = true) => {
    setCurrentView(view);
    if (addToHistory) {
      setNavigationHistory(prev => [...prev, view]);
    }
  }, []);

  const navigateBack = useCallback(() => {
    if (navigationHistory.length > 1) {
      const newHistory = [...navigationHistory];
      newHistory.pop(); // Remove current
      const previousView = newHistory[newHistory.length - 1];
      setNavigationHistory(newHistory);
      setCurrentView(previousView);
    }
  }, [navigationHistory]);

  const goToHome = useCallback(() => {
    setCurrentView('templates');
    setNavigationHistory(['onboarding', 'templates']);
  }, []);

  return (
    <NavigationContext.Provider value={{
      currentView,
      navigateTo,
      navigateBack,
      goToHome,
      canGoBack: navigationHistory.length > 1
    }}>
      {children}
    </NavigationContext.Provider>
  );
}

export const useNavigation = () => useContext(NavigationContext);

