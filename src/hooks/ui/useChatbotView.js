import { useState } from 'react';

export function useChatbotView() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  return {
    isMenuOpen,
    setIsMenuOpen,
    isHistoryOpen,
    setIsHistoryOpen,
  };
}
