import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useChatbotView } from '../../hooks/ui/useChatbotView';
import { useFiles } from '../../hooks/data/useFiles';
import { copyText } from '../../lib/clipboard';
import { getChatMenuOptions } from '../../lib/ui';
import ChatHeader from '../chat/ChatHeader';
import ChatPanel from '../chat/ChatPanel';
import styles from '../../styles/Layout.module.css';

function buildReply(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return 'Thanks for the files. A support specialist can review them once this UI is connected to your backend.';
  }
  return `Thanks for your message: "${trimmed}". This demo UI keeps the conversation local so the design stays simple and easy to maintain.`;
}

function getAssistantSources(text) {
  if (!text?.trim()) return [];
  return ['Help center', 'Product guide'];
}

export default function Layout({ ui, chatbot, initialMessages, embedded = false }) {
  const {
    isMenuOpen,
    setIsMenuOpen,
    isExpanded,
    setIsExpanded,
    isClosed,
    setIsClosed,
  } = useChatbotView(!embedded);
  const {
    selectedFiles,
    handleFilesSelected,
    removeSelectedFile,
    clearSelectedFiles,
  } = useFiles();

  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');
  const [pendingId, setPendingId] = useState(null);
  const pendingTimeoutRef = useRef(null);
  const messagesRef = useRef(null);
  const prevMessageCount = useRef(null);
  const prevPendingId = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => () => window.clearTimeout(pendingTimeoutRef.current), []);

  useEffect(() => {
    const replyFinished = prevPendingId.current && !pendingId;
    if ((messages.length !== prevMessageCount.current || replyFinished) && messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
    prevMessageCount.current = messages.length;
    prevPendingId.current = pendingId;
  }, [messages, pendingId]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleOutsideClick = (event) => {
      const target = event.target;
      if (menuRef.current?.contains(target) || menuButtonRef.current?.contains(target)) return;
      setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isMenuOpen, setIsMenuOpen]);

  const resetChat = useCallback(() => {
    window.clearTimeout(pendingTimeoutRef.current);
    pendingTimeoutRef.current = null;
    setPendingId(null);
    setMessages(initialMessages);
    setInput('');
    clearSelectedFiles();
  }, [clearSelectedFiles, initialMessages]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if ((!text && selectedFiles.length === 0) || pendingTimeoutRef.current !== null) return;

    const assistantId = `assistant-${Date.now()}`;

    const files = selectedFiles.map(({ id, name, size, ext, previewUrl }) => ({
      id,
      name,
      size,
      ext,
      previewUrl,
    }));

    setMessages((current) => [
      ...current,
      {
        id: `user-${Date.now()}`,
        role: 'user',
        text,
        files,
      },
      {
        id: assistantId,
        role: 'assistant',
        text: '',
        sources: [],
        streaming: false,
      },
    ]);
    setPendingId(assistantId);
    pendingTimeoutRef.current = window.setTimeout(() => {
      setMessages((current) => current.map((message) =>
        message.id === assistantId
          ? { ...message, text: buildReply(text), sources: getAssistantSources(text) }
          : message
      ));
      setPendingId(null);
      pendingTimeoutRef.current = null;
    }, 2000);
    setInput('');
    clearSelectedFiles();
  }, [clearSelectedFiles, input, selectedFiles]);

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const shareTranscript = () => {
    setIsMenuOpen(false);
    const transcript = messages
      .filter((message) => message.text?.trim())
      .map((message) => `${message.role === 'user' ? 'You' : 'Assistant'}: ${message.text}`)
      .join('\n\n');
    copyText(transcript);
  };

  const handleAssistantFeedback = (messageId, feedback) => {
    setMessages((current) =>
      current.map((message) => {
        if (message.id !== messageId) return message;
        return {
          ...message,
          feedback: message.feedback === feedback ? null : feedback,
        };
      })
    );
  };

  const handleCopyAssistantMessage = (messageId, text) => {
    if (!text?.trim()) return;
    copyText(text).then(() => {
      setMessages((current) =>
        current.map((message) =>
          message.id === messageId ? { ...message, copied: true } : message
        )
      );

      window.setTimeout(() => {
        setMessages((current) =>
          current.map((message) =>
            message.id === messageId ? { ...message, copied: false } : message
          )
        );
      }, 1200);
    });
  };

  const openFilePicker = () => fileInputRef.current?.click();
  const canSend = input.trim().length > 0 || selectedFiles.length > 0;
  const menuOptions = getChatMenuOptions(ui);

  return (
      <div className={styles.shell}>
        {isClosed ? (
          <button
            className={styles.launcher}
            type="button"
            aria-label="Open chat"
            onClick={() => setIsClosed(false)}
          >
            <MessageCircle size={24} />
          </button>
        ) : (
        <div className={`${styles.panel} ${isExpanded ? '' : styles.collapsed} ${embedded ? styles.embedded : ''}`} aria-live="polite">
          <div className={styles.content}>
            <ChatPanel
              header={(
                <ChatHeader
                  chatbot={chatbot}
                  showMenuButton={!!ui?.show_chat_menu}
                  isMenuOpen={isMenuOpen}
                  setIsMenuOpen={setIsMenuOpen}
                  menuRef={menuRef}
                  menuButtonRef={menuButtonRef}
                  menuOptions={menuOptions}
                  isExpanded={isExpanded}
                  onToggleExpanded={() => {
                    setIsMenuOpen(false);
                    const nextExpanded = !isExpanded;
                    setIsExpanded(nextExpanded);
                    if (embedded) {
                      window.parent.postMessage({ type: 'chatbot-widget:expanded', expanded: nextExpanded }, '*');
                    }
                  }}
                  onClose={() => {
                    setIsMenuOpen(false);
                    if (embedded) {
                      window.parent.postMessage({ type: 'chatbot-widget:close' }, '*');
                    } else {
                      setIsClosed(true);
                    }
                  }}
                  onClear={() => {
                    setIsMenuOpen(false);
                    resetChat();
                  }}
                  onDelete={() => {
                    setIsMenuOpen(false);
                    resetChat();
                  }}
                  onShare={shareTranscript}
                />
              )}
              messages={messages}
              messagesRef={messagesRef}
              chatbot={chatbot}
              selectedFiles={selectedFiles}
              handleFilesSelected={handleFilesSelected}
              removeSelectedFile={removeSelectedFile}
              textareaRef={textareaRef}
              fileInputRef={fileInputRef}
              input={input}
              setInput={setInput}
              handleKeyDown={handleKeyDown}
              openFilePicker={openFilePicker}
              isLoading={pendingId !== null}
              canSend={canSend}
              handleSend={handleSend}
              pendingId={pendingId}
              onCopyAssistantMessage={handleCopyAssistantMessage}
              onAssistantFeedback={handleAssistantFeedback}
              showAttachmentButton={!!ui?.allow_file_upload}
              showMicButton={!!ui?.allow_voice_to_text}
              inputPlaceholder={ui?.input_placeholder}
              connectionState="idle"
            />
          </div>

        </div>
        )}
      </div>
  );
}
