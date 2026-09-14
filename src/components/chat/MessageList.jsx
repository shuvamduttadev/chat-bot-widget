import React from 'react';
import { Bot, Check, Copy, FileText, ThumbsDown, ThumbsUp } from 'lucide-react';
import FileChip from './FileChip';
import AssistantBubble from './AssistantBubble';
import styles from '../../styles/MessageList.module.css';

function AssistantSources({ sources }) {
  if (!sources?.length) return null;

  return (
    <div className={styles.sources} aria-label="Sources">
      {sources.map((source) => (
        <span className={styles.sourcePill} key={source}>
          <FileText size={13} />
          {source}
        </span>
      ))}
    </div>
  );
}

function AssistantActions({ chatbot, message, onCopy, onFeedback }) {
  if (message.streaming || !message.text?.trim()) return null;

  return (
    <div className={styles.actions} aria-label="Assistant message actions">
      <span className={styles.avatar} aria-hidden="true">
        {chatbot?.logo ? (
          <img src={chatbot.logo} alt="" />
        ) : (
          <Bot size={14} />
        )}
      </span>
      <button
        type="button"
        className={styles.actionButton}
        aria-label="Like response"
        aria-pressed={message.feedback === 'like'}
        onClick={() => onFeedback(message.id, 'like')}
      >
        <ThumbsUp size={15} />
      </button>
      <button
        type="button"
        className={styles.actionButton}
        aria-label="Dislike response"
        aria-pressed={message.feedback === 'dislike'}
        onClick={() => onFeedback(message.id, 'dislike')}
      >
        <ThumbsDown size={15} />
      </button>
      <button
        type="button"
        className={`${styles.actionButton} ${message.copied ? styles.copied : ''}`}
        aria-label="Copy response"
        data-copied={message.copied ? 'true' : 'false'}
        onClick={() => onCopy(message.id, message.text)}
      >
        {message.copied ? <Check size={15} /> : <Copy size={15} />}
      </button>
    </div>
  );
}

export default function MessageList({
  messages,
  messagesRef,
  chatbot,
  isLoading,
  pendingId,
  onCopyAssistantMessage,
  onAssistantFeedback,
}) {
  return (
    <div className={styles.messages} ref={messagesRef}>
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`${styles.bubble} ${msg.role === 'assistant' ? styles.assistant : styles.user}`}
        >
          {msg.files?.length > 0 && (
            <div className={`${styles.fileChips} ${msg.text ? styles.fileChipsWithText : ''}`}>
              {msg.files.map((f, i) => (
                <FileChip key={`${msg.id}-${i}`} file={f} />
              ))}
            </div>
          )}
          {msg.role === 'assistant' ? (
            <>
              <AssistantBubble msg={msg} isPending={isLoading && msg.id === pendingId} />
              <AssistantSources sources={msg.sources} />
              <AssistantActions
                chatbot={chatbot}
                message={msg}
                onCopy={onCopyAssistantMessage}
                onFeedback={onAssistantFeedback}
              />
            </>
          ) : (
            msg.text && <span>{msg.text}</span>
          )}
        </div>
      ))}
    </div>
  );
}
