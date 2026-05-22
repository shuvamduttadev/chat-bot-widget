import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getApiBaseUrl } from '../api/client';
import { useWidgetUI } from '../hooks/ui/useWidgetUI';
import { useSessions } from '../hooks/data/useSessions';
import { useFiles } from '../hooks/data/useFiles';
import { useChat } from '../hooks/chat/useChat';
import { sendWidgetMessage } from '../services/message.service';
import {
  startConversation as startConversationApi,
  fetchConversations as fetchConversationsApi,
  fetchConversationMessages as fetchConversationMessagesApi,
} from '../services/conversation.service';

const WidgetContext = createContext(null);

export function WidgetProvider({ children, widgetData, hostOptions = {} }) {
  const ui = widgetData?.ui;
  const chatbot = widgetData?.chatbot;
  const uiData = useWidgetUI();
  const { setActiveTab } = uiData;

  const [conversations, setConversations] = useState(widgetData?.conversations ?? []);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [conversationsError, setConversationsError] = useState(null);
  const [isStartingConversation, setIsStartingConversation] = useState(false);

  const chatbotId = widgetData?.chatbot_id;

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

  const fetchConversations = useCallback(async () => {
    if (!chatbotId) return [];
    setIsLoadingConversations(true);
    setConversationsError(null);
    try {
      const list = await fetchConversationsApi(chatbotId);
      setConversations(list);
      return list;
    } catch (err) {
      setConversationsError(err?.message || 'Failed to load conversations');
      return [];
    } finally {
      setIsLoadingConversations(false);
    }
  }, [chatbotId]);

  const startConversation = useCallback(async () => {
    if (!chatbotId) return null;
    setIsStartingConversation(true);
    try {
      const conversationId = await startConversationApi(chatbotId);
      setActiveConversationId(conversationId);
      await fetchConversations();
      return conversationId;
    } catch (err) {
      console.error('[Widget] startConversation:', err);
      return null;
    } finally {
      setIsStartingConversation(false);
    }
  }, [chatbotId, fetchConversations]);

  const openConversation = useCallback((conversationId) => {
    if (!conversationId) return;

    setActiveConversationId(conversationId);
    setActiveTab('chat');
  }, [setActiveTab]);

  const widgetApi = useMemo(
    () => ({
      widgetId: widgetData?.widget_id,
      widgetToken: widgetData?.widget_token,
      conversations,
      setConversations,
      activeConversationId,
      setActiveConversationId,
      openConversation,
      isLoadingConversations,
      conversationsError,
      isStartingConversation,
      fetchConversations,
      startConversation,
      fetchConversationMessages: fetchConversationMessagesApi,
      sendMessage: async ({ conversationId, message }) => {
        if (!chatbotId || !conversationId || !message) return null;
        return sendWidgetMessage({
          chatbotId,
          conversationId,
          message,
        });
      },
    }),
    [
      widgetData,
      conversations,
      activeConversationId,
      openConversation,
      isLoadingConversations,
      conversationsError,
      isStartingConversation,
      fetchConversations,
      startConversation,
      chatbotId,
    ]
  );

  const sessionsData = useSessions();
  const filesData = useFiles();
  const chatData = useChat({
    endpointBase,
    activeConversationId,
    greetingMessage,
    widgetApi,
  });

  const value = {
    widgetData,
    ui,
    chatbot,
    hostOptions,
    activeConversationId,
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
