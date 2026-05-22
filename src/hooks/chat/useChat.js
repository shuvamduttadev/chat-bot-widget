import { useState, useRef, useCallback, useEffect } from 'react';
import { emitWidgetEvent } from '../../lib/events';
import { copyText } from '../../lib/clipboard';
import { usePusher } from './usePusher';

export function useChat({
  endpointBase,
  activeConversationId,
  greetingMessage,
  widgetApi,
}) {
  const [messages, setMessages] = useState(() => [greetingMessage]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);

  const pendingIdRef = useRef(null);
  const isManualLoadRef = useRef(false);

  const resetToGreeting = useCallback(() => {
    const pid = pendingIdRef.current;

    if (pid) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === pid ? { ...m, streaming: false } : m
        )
      );

      pendingIdRef.current = null;
    }

    setIsLoading(false);
    setMessages([greetingMessage]);
  }, [greetingMessage]);

  useEffect(() => {
    setMessages([greetingMessage]);
  }, [greetingMessage]);

  const stopStream = useCallback(() => {
    const pid = pendingIdRef.current;

    if (pid) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === pid ? { ...m, streaming: false } : m
        )
      );

      pendingIdRef.current = null;
    }

    setIsLoading(false);
  }, []);

  const loadConversationMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;

    try {
      isManualLoadRef.current = true;
      setIsLoadingConversation(true);
      console.log('[Widget] Loading messages for conversation:', conversationId);

      const backendMessages =
        await widgetApi.fetchConversationMessages(conversationId);

      console.log('[Widget] Backend messages:', backendMessages);

      const formattedMessages = backendMessages.map((msg) => ({
        id: msg.id,
        role: msg.role,
        text: msg.content ?? '',
        files: msg.attachments ?? [],
        feedback: msg.feedback ?? null,
        streaming: false,
      }));

      console.log('[Widget] Formatted messages:', formattedMessages);

      setMessages([
        greetingMessage,
        ...formattedMessages,
      ]);
    } catch (err) {
      console.error('[Widget] loadConversationMessages:', err);
    } finally {
      setIsLoadingConversation(false);
      isManualLoadRef.current = false;
      console.log('[Widget] Finished loading messages');
    }
  }, [widgetApi.fetchConversationMessages, greetingMessage]);

  // IMPORTANT:
  // this MUST come AFTER loadConversationMessages declaration
  useEffect(() => {
    console.log('[useChat] activeConversationId changed:', activeConversationId, 'isManualLoad:', isManualLoadRef.current);
    if (!activeConversationId) return;

    // Skip if manually loading (to prevent duplicate calls)
    if (isManualLoadRef.current) return;

    loadConversationMessages(activeConversationId);
  }, [activeConversationId, loadConversationMessages]);

  const { connectionState } = usePusher({
    conversationId: activeConversationId,

    onChunk: (delta) => {
      const pid = pendingIdRef.current;

      if (!pid) return;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === pid
            ? { ...m, text: m.text + delta }
            : m
        )
      );
    },

    onDone: () => {
      const pid = pendingIdRef.current;

      if (pid) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === pid
              ? { ...m, streaming: false }
              : m
          )
        );

        pendingIdRef.current = null;
      }

      setIsLoading(false);
    },

    onError: (errorMsg) => {
      const pid = pendingIdRef.current;

      if (pid) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === pid
              ? {
                  ...m,
                  text: `Error: ${errorMsg}`,
                  streaming: false,
                }
              : m
          )
        );

        pendingIdRef.current = null;
      }

      setIsLoading(false);
    },
  });

  const setAssistantFeedback = useCallback((messageId, value) => {
    setMessages((prev) => {
      let nextFeedback = value;
      let found = false;

      const next = prev.map((m) => {
        if (m.id !== messageId) return m;

        found = true;

        nextFeedback =
          m.feedback === value ? null : value;

        return {
          ...m,
          feedback: nextFeedback,
        };
      });

      if (found) {
        emitWidgetEvent('aisw:feedback', {
          session_id: activeConversationId || '',
          messageId,
          feedback: nextFeedback,
        });
      }

      return next;
    });
  }, [activeConversationId]);

  const copyAssistantMessage = useCallback((messageId, text) => {
    const trimmed = String(text ?? '').trim();

    if (!trimmed) return;

    copyText(trimmed).then(() => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, copied: true }
            : m
        )
      );

      emitWidgetEvent('aisw:copy', {
        session_id: activeConversationId || '',
        messageId,
        chars: trimmed.length,
      });

      setTimeout(() => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? { ...m, copied: false }
              : m
          )
        );
      }, 1200);
    });
  }, [activeConversationId]);

  const handleSend = async (text, selectedFiles) => {
    const hasFiles = selectedFiles.length > 0;

    if ((!text && !hasFiles) || isLoading) return;

    let conversationId = activeConversationId;

    if (!conversationId) {
      conversationId = await widgetApi?.startConversation?.();

      if (!conversationId) {
        setMessages((p) => [
          ...p,
          {
            id: 'sys-err',
            role: 'assistant',
            text: 'Failed to start conversation.',
            streaming: false,
          },
        ]);

        return;
      }
    }

    if (text) {
      setMessages((p) => [
        ...p,
        {
          id: `user-${Date.now()}`,
          role: 'user',
          text,
        },
      ]);
    }

    const assistantId = `assistant-${Date.now()}`;

    pendingIdRef.current = assistantId;

    setMessages((p) => [
      ...p,
      {
        id: assistantId,
        role: 'assistant',
        text: '',
        streaming: true,
      },
    ]);

    setIsLoading(true);

    try {
      const result = await widgetApi.sendMessage({
        conversationId,
        message: text || 'Please review the attached files.',
      });

      if (!result) {
        throw new Error('Failed to send message via API.');
      }
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                text: `Connection error: ${err.message}`,
                streaming: false,
              }
            : m
        )
      );

      pendingIdRef.current = null;
      setIsLoading(false);
    }
  };

  return {
    messages,
    setMessages,
    isLoading,
    isLoadingConversation,
    setIsLoading,
    handleSend,
    stopStream,
    resetToGreeting,
    setAssistantFeedback,
    copyAssistantMessage,
    pendingIdRef,
    connectionState,
    loadConversationMessages,
  };
}