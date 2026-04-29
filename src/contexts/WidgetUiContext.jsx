import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const WidgetUiContext = createContext();

export const WidgetUiProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("home");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);

  // Mobile view detection
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const mm = window.matchMedia("(max-width: 640px)");
    const handle = () => setIsMobileView(mm.matches);
    handle();
    mm.addEventListener("change", handle);
    return () => mm.removeEventListener("change", handle);
  }, []);

  // Ensure isExpanded is false when in mobile view
  useEffect(() => {
    if (isMobileView && isExpanded) {
      setIsExpanded(false);
    }
  }, [isMobileView, isExpanded]);

  // Close menu if widget is closed
  useEffect(() => {
    if (!isOpen && isMenuOpen) {
      setIsMenuOpen(false);
    }
  }, [isOpen, isMenuOpen]);

  const handleClose = useCallback(() => {
        setIsOpen(false);
        // stopStream();
        // onClose?.();
    }, [setIsOpen]);

  const value = {
    isOpen,
    setIsOpen,
    handleClose,
    activeTab,
    setActiveTab,
    isExpanded,
    setIsExpanded,
    isMenuOpen,
    setIsMenuOpen,
    isMobileView,
  };

  return (
    <WidgetUiContext.Provider value={value}>
      {children}
    </WidgetUiContext.Provider>
  );
};

export const useWidgetUi = () => {
  const context = useContext(WidgetUiContext);
  if (!context) {
    throw new Error('useWidgetUi must be used within a WidgetUiProvider');
  }
  return context;
};