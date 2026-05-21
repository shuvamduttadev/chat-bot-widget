import React from 'react';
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
}) {
  return (
    <div className="aisw-chat">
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
