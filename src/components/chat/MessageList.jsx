import React from 'react';
import { Bot, Check, Copy, Link2, ThumbsDown, ThumbsUp } from 'lucide-react';
import FileChip from './FileChip';
import AssistantBubble from './AssistantBubble';
import styles from '../../styles/MessageList.module.css';

function AssistantSources({ sources }) {
  if (!sources?.length) return null;

  const visibleSources = sources.slice(0, 4);
  const hiddenSources = sources.slice(4);
  const getLabel = (source) => typeof source === 'string'
    ? source
    : source?.label || source?.title || source?.name || source?.url || source?.href || source?.link || 'Source';

  return (
    <div className={styles.sources} aria-label="Sources">
      {visibleSources.map((source, index) => {
        const label = getLabel(source);
        const candidateUrl = typeof source === 'string' ? source : source?.url || source?.href || source?.link;
        const href = /^https?:\/\//i.test(candidateUrl || '') ? candidateUrl : null;
        const icon = <Link2 size={15} aria-hidden="true" />;

        return href ? (
          <a
            className={styles.sourceIcon}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${label}`}
            title={label}
            key={`${label}-${index}`}
          >
            {icon}
          </a>
        ) : (
          <span
            className={styles.sourceIcon}
            role="img"
            aria-label={`Source: ${label}`}
            title={label}
            key={`${label}-${index}`}
          >
            {icon}
          </span>
        );
      })}
      {hiddenSources.length > 0 && (
        <span className={styles.moreSources} title={hiddenSources.map(getLabel).join(', ')}>
          +{hiddenSources.length}
        </span>
      )}
    </div>
  );
}

function AssistantActions({ message, onCopy, onFeedback }) {
  if (message.streaming || !message.text?.trim()) return null;

  return (
    <div className={styles.actions} aria-label="Assistant message actions">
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
      <AssistantSources sources={message.sources} />
    </div>
  );
}

export default function MessageList({
  messages,
  messagesRef,
  onScroll,
  chatbot,
  isLoading,
  pendingId,
  onCopyAssistantMessage,
  onAssistantFeedback,
}) {
  return (
    <div className={styles.messages} ref={messagesRef} onScroll={onScroll}>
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
              <span className={styles.avatar} role="img" aria-label="AI agent avatar">
                {chatbot?.logo ? (
                  <img src={chatbot.logo} alt="" />
                ) : (
                  <Bot size={18} aria-hidden="true" />
                )}
              </span>
              <div className={styles.assistantContent}>
                <AssistantBubble msg={msg} isPending={isLoading && msg.id === pendingId} />
                <AssistantActions
                  message={msg}
                  onCopy={onCopyAssistantMessage}
                  onFeedback={onAssistantFeedback}
                />
              </div>
            </>
          ) : (
            msg.text && <span>{msg.text}</span>
          )}
        </div>
      ))}
    </div>
  );
}
