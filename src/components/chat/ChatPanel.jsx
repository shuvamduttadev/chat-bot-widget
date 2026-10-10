import React, { useEffect, useState } from 'react';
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
      <MessageList
        messages={messages}
        messagesRef={messagesRef}
        chatbot={chatbot}
        isLoading={isLoading}
        pendingId={pendingId}
        onCopyAssistantMessage={onCopyAssistantMessage}
        onAssistantFeedback={onAssistantFeedback}
      />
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
