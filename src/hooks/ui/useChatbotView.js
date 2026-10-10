import { useState } from 'react';

export function useChatbotView(initialExpanded = true) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  const [isClosed, setIsClosed] = useState(false);

  return {
    isMenuOpen,
    setIsMenuOpen,
    isExpanded,
    setIsExpanded,
    isClosed,
    setIsClosed,
  };
}
