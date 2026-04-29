import { useState, useEffect, useCallback } from "react";

export function useWidgetUI() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("home"); // home | messages | chat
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
