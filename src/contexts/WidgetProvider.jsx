import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getApiBaseUrl } from '../api/client';
import { useWidgetUI } from '../hooks/useWidgetUI';
import { useSessions } from '../hooks/useSessions';
import { useFiles } from '../hooks/useFiles';
import { useChat } from '../hooks/useChat';
import { createSessionId } from '../utils/chatHelpers';
import { sendWidgetMessage } from '../services/message.service';

const WidgetContext = createContext(null);

export function WidgetProvider({ children, widgetData, hostOptions = {} }) {
  const ui = widgetData?.ui;
  const chatbot = widgetData?.chatbot;
  const uiData = useWidgetUI();
  const { setActiveTab } = uiData;

  const [conversations, setConversations] = useState(widgetData?.conversations ?? []);
  const [activeConversationId, setActiveConversationId] = useState(null);

  useEffect(() => {
    if (widgetData?.conversations) {
      setConversations(widgetData.conversations);
    }
  }, [widgetData]);

  useEffect(() => {
    const tab = ui?.default_tab;
    if (tab && ['home', 'messages', 'chat'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [ui?.default_tab, setActiveTab]);

  const greetingMessage = useMemo(
    () => ({
      id: 'greeting',
      role: 'assistant',
      text: ui?.agent_default_message ?? ui?.brand_welcome_message ?? '',
      streaming: false,
    }),
    [ui?.agent_default_message, ui?.brand_welcome_message]
  );

  const endpointBase = useMemo(() => getApiBaseUrl(), []);

  const chatbotId = widgetData?.chatbot_id;

  const widgetApi = useMemo(
    () => ({
      widgetId: widgetData?.widget_id,
      widgetToken: widgetData?.widget_token,
      conversations,
      setConversations,
      activeConversationId,
      setActiveConversationId,
      isLoadingConversations: false,
      conversationsError: null,
      fetchConversations: async () => conversations,
      startConversation: async () => {
        const id = createSessionId();
        setActiveConversationId(id);
        return id;
      },
      sendMessage: async ({ conversationId, message }) => {
        if (!chatbotId || !conversationId || !message) return null;
        return sendWidgetMessage({
          chatbotId,
          conversationId,
          message,
        });
      },
    }),
    [widgetData, conversations, activeConversationId, chatbotId]
  );

  const sessionsData = useSessions();
  const filesData = useFiles();
  const chatData = useChat({
    endpointBase,
    activeSessionId: activeConversationId || sessionsData.activeSessionId,
    rememberSession: sessionsData.rememberSession,
    greetingMessage,
    widgetApi,
  });

  const value = {
    widgetData,
    ui,
    chatbot,
    hostOptions,
    ...uiData,
    greetingMessage,
    endpointBase,
    ...sessionsData,
    ...filesData,
    ...chatData,
    widgetApi,
  };

  return <WidgetContext.Provider value={value}>{children}</WidgetContext.Provider>;
}

export function useWidgetUi() {
  const context = useContext(WidgetContext);
  if (!context) {
    throw new Error('useWidgetUi must be used within a WidgetProvider');
  }
  return context;
}
