import { useState, useEffect, useCallback } from "react";
import { UI, TABS } from '../../config/constants';

export function useWidgetUI() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(TABS.HOME);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);

  // Mobile view detection
  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const resolveMatchMediaWindow = () => {
      try {
        if (window.parent && window.parent !== window && typeof window.parent.matchMedia === "function") {
          return window.parent;
        }
      } catch {
        // Cross-origin parent; fallback to iframe window.
      }
      return typeof window.matchMedia === "function" ? window : null;
    };

    const targetWindow = resolveMatchMediaWindow();
    if (!targetWindow) return undefined;

    const mm = targetWindow.matchMedia(`(max-width: ${UI.MOBILE_BREAKPOINT}px)`);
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

  const close = useCallback(() => {
    setIsOpen(false);
    // stopStream();
    // onClose?.();
  }, [setIsOpen]);

  return {
    isOpen,
    setIsOpen,
    activeTab,
    setActiveTab,
    isExpanded,
    setIsExpanded,
    isMenuOpen,
    setIsMenuOpen,
    isMobileView,
    close,
  };
}
