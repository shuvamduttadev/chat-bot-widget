import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { DEFAULT_GREETING } from '../utils/chatHelpers';

// Custom hooks
import { useWidgetUI } from '../hooks/useWidgetUI';
import { useSessions } from '../hooks/useSessions';
import { useFiles } from '../hooks/useFiles';
import { useChat } from '../hooks/useChat';

const WidgetUiContext = createContext();

export const WidgetUiProvider = ({ children, config }) => {
  // Use the custom hook for UI state management
  const uiData = useWidgetUI();

  // Computed values for hooks
  const greetingMessage = useMemo(() => ({
    id: "greeting",
    role: "assistant",
    text: config?.greeting || DEFAULT_GREETING,
    streaming: false,
  }), [config?.greeting]);

  const endpointBase = useMemo(() => {
    const normalized = (config?.endpoint).replace(/\/$/, "");
    return normalized.replace(/\/api\/chat\/stream$/, "");
  }, [config?.endpoint]);

  const streamUrl = useMemo(() => `${endpointBase}/api/chat/stream`, [endpointBase]);

  // Use custom hooks
  const sessionsData = useSessions();
  const filesData = useFiles();
  const chatData = useChat({
    config,
    endpointBase,
    streamUrl,
    activeSessionId: sessionsData.activeSessionId,
    rememberSession: sessionsData.rememberSession,
    greetingMessage,
  });

  const value = {
    // Config
    config,
    // UI states from hook
    ...uiData,
    // Computed
    greetingMessage,
    endpointBase,
    streamUrl,
    // Hooks data
    ...sessionsData,
    ...filesData,
    ...chatData,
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