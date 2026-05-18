import React, { createContext, useContext, useMemo } from 'react';

// Custom hooks
import { useWidgetUI } from '../hooks/useWidgetUI';
import { useSessions } from '../hooks/useSessions';
import { useFiles } from '../hooks/useFiles';
import { useChat } from '../hooks/useChat';

const WidgetUiContext = createContext();

/**
 * WidgetUiProvider
 *
 * Accepts:
 *   config – chatbot configuration object (from API or defaults)
 *   api    – the full return value of useWidgetApi, forwarded into context
 *            so any child component can call startConversation, sendMessage,
 *            fetchConversations, etc. without prop-drilling.
 */
export const WidgetUiProvider = ({ children, config, api = {} }) => {
  // UI state (open/close, tabs, expand, mobile detection)
  const uiData = useWidgetUI();

  // Greeting message derived from config
  const greetingMessage = useMemo(() => ({
    id: 'greeting',
    role: 'assistant',
    text: config?.greeting,
    streaming: false,
  }), [config?.greeting]);

  // Endpoint helpers (kept for legacy stream-based chat if still needed)
  const endpointBase = useMemo(() => {
    const ep = config?.endpoint || '';
    const normalized = ep.replace(/\/$/, '');
    return normalized.replace(/\/api\/chat\/stream$/, '');
  }, [config?.endpoint]);

  const streamUrl = useMemo(
    () => `${endpointBase}/api/chat/stream`,
    [endpointBase]
  );

  // Hooks
  const sessionsData = useSessions();
  const filesData = useFiles();
  const chatData = useChat({
    config,
    endpointBase,
    activeSessionId: api.activeConversationId || sessionsData.activeSessionId,
    rememberSession: sessionsData.rememberSession,
    greetingMessage,
    widgetApi: api,
  });

  const value = {
    // Config
    config,

    // UI states
    ...uiData,

    // Computed
    greetingMessage,
    endpointBase,
    streamUrl,

    // Data hooks
    ...sessionsData,
    ...filesData,
    ...chatData,

    // Widget API (register/verify/config/conversations/startConv/sendMsg)
    widgetApi: api,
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
