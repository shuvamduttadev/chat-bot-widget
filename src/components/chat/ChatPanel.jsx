import React, { useState, useEffect } from 'react';
import MessageList from './MessageList';
import ChatInput from './ChatInput';

export default function ChatPanel({
  messages,
  messagesRef,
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
  copyAssistantMessage,
  setAssistantFeedback,
  pendingId,
  showCopyButton = true,
  showFeedbackButtons = true,
  showAttachmentButton = true,
  showMicButton = true,
  inputPlaceholder,
  connectionState,
}) {
  const [showConnected, setShowConnected] = useState(false);

  // Auto-hide the "Connected" banner after 2s
  useEffect(() => {
    if (connectionState === 'connected') {
      setShowConnected(true);
      const timer = setTimeout(() => setShowConnected(false), 2000);
      return () => clearTimeout(timer);
    }
    setShowConnected(false);
  }, [connectionState]);

  const showBanner = connectionState === 'connecting' || showConnected;
  console.log('CHAT_PANEL_MESSAGES', messages);
  return (
    <div className="aisw-chat">
      {showBanner && (
        <div
          className={`aisw-connection-banner ${
            connectionState === 'connected'
              ? 'aisw-connection-banner--connected'
              : 'aisw-connection-banner--connecting'
          }`}
        >
          <span className="aisw-connection-dot" />
          <span className="aisw-connection-label">
            {connectionState === 'connected' ? 'Connected' : 'Connecting…'}
          </span>
        </div>
      )}
      <MessageList
        messages={messages}
        messagesRef={messagesRef}
        isLoading={isLoading}
        pendingId={pendingId}
        copyAssistantMessage={copyAssistantMessage}
        setAssistantFeedback={setAssistantFeedback}
        showCopyButton={showCopyButton}
        showFeedbackButtons={showFeedbackButtons}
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

