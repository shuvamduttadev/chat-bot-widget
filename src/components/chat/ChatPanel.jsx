import React, { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import styles from '../../styles/ChatPanel.module.css';

export default function ChatPanel({
  header,
  messages,
  messagesRef,
  chatbot,
  selectedFiles,
  handleFilesSelected,
  removeSelectedFile,
  textareaRef,
  fileInputRef,
  input,
  setInput,
  handleKeyDown,
  openFilePicker,
  isLoading,
  canSend,
  handleSend,
  pendingId,
  onCopyAssistantMessage,
  onAssistantFeedback,
  showAttachmentButton = true,
  showMicButton = true,
  inputPlaceholder,
  connectionState,
}) {
  const [showConnected, setShowConnected] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const updateScrollPosition = () => {
    const container = messagesRef.current;
    if (!container) return;
    const distanceFromBottom = container.scrollHeight - container.clientHeight - container.scrollTop;
    setShowScrollToBottom(distanceFromBottom > 48);
  };

  const scrollToBottom = () => {
    const container = messagesRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  };

  useEffect(() => {
    if (connectionState === 'connected') {
      setShowConnected(true);
      const timer = setTimeout(() => setShowConnected(false), 2000);
      return () => clearTimeout(timer);
    }
    setShowConnected(false);
  }, [connectionState]);

  const showBanner = connectionState === 'connecting' || showConnected;
  const bannerState = connectionState === 'connected' ? styles.connected : styles.connecting;

  return (
    <div className={styles.chat}>
      {header}
      {showBanner && (
        <div className={`${styles.connectionBanner} ${bannerState}`}>
          <span className={styles.connectionDot} />
          <span>{connectionState === 'connected' ? 'Connected' : 'Connecting...'}</span>
        </div>
      )}
      <div className={styles.messagesArea}>
        <MessageList
          messages={messages}
          messagesRef={messagesRef}
          onScroll={updateScrollPosition}
          chatbot={chatbot}
          isLoading={isLoading}
          pendingId={pendingId}
          onCopyAssistantMessage={onCopyAssistantMessage}
          onAssistantFeedback={onAssistantFeedback}
        />
        {showScrollToBottom && (
          <button
            className={styles.scrollToBottom}
            type="button"
            aria-label="Scroll to latest message"
            title="Scroll to latest message"
            onClick={scrollToBottom}
          >
            <ArrowDown size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <ChatInput
        selectedFiles={selectedFiles}
        removeSelectedFile={removeSelectedFile}
        textareaRef={textareaRef}
        fileInputRef={fileInputRef}
        input={input}
        setInput={setInput}
        handleKeyDown={handleKeyDown}
        openFilePicker={openFilePicker}
        handleFilesSelected={handleFilesSelected}
        isLoading={isLoading}
        canSend={canSend}
        handleSend={handleSend}
        placeholder={inputPlaceholder}
        showAttachmentButton={showAttachmentButton}
        showMicButton={showMicButton}
      />
    </div>
  );
}
