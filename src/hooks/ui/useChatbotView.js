import { useState } from 'react';

export function useChatbotView() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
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
