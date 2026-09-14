import React, { useEffect } from 'react';
import { Mic, MoveUp, Paperclip, X } from 'lucide-react';
import { formatBytes } from '../../lib/format';
import styles from '../../styles/ChatInput.module.css';

function AttachmentPreview({ item, onRemove }) {
  return (
    <div className={styles.attachment}>
      {item.previewUrl ? (
        <img src={item.previewUrl} alt={item.name} className={styles.attachmentThumb} />
      ) : (
        <div className={styles.attachmentIcon}>{item.ext?.toUpperCase() || 'FILE'}</div>
      )}
      <div className={styles.attachmentMeta}>
        <div className={styles.attachmentName}>{item.name}</div>
        <div className={styles.attachmentSize}>{formatBytes(item.size)}</div>
      </div>
      <button
        type="button"
        className={styles.attachmentRemove}
        onClick={() => onRemove(item.id)}
        aria-label={`Remove ${item.name}`}
      >
        <X size={12} />
      </button>
    </div>
  );
}

export default function ChatInput({
  selectedFiles,
  removeSelectedFile,
  textareaRef,
  fileInputRef,
  input,
  setInput,
  handleKeyDown,
  openFilePicker,
  handleFilesSelected,
  isLoading,
  canSend,
  handleSend,
  placeholder = 'Send us a message...',
  showAttachmentButton = true,
  showMicButton = true,
}) {
  const handleTextareaFocus = () => {
    window.setTimeout(() => {
      textareaRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
    }, 80);
  };

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const lineHeight = Number.parseFloat(window.getComputedStyle(textarea).lineHeight) || 20;
    const maxHeight = lineHeight * 10;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
    textarea.style.overflowY = textarea.scrollHeight > maxHeight ? 'auto' : 'hidden';
  }, [input, textareaRef]);

  return (
    <div className={styles.input}>
      <div className={styles.shell}>
        {selectedFiles.length > 0 && (
          <div className={styles.attachments}>
            {selectedFiles.map((item) => (
              <AttachmentPreview
                key={item.id}
                item={item}
                onRemove={removeSelectedFile}
              />
            ))}
          </div>
        )}

        <textarea
          ref={textareaRef}
          className={styles.textarea}
          rows={2}
          placeholder={placeholder}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onFocus={handleTextareaFocus}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />

        <div className={styles.row}>
          <div className={styles.tools}>
            <span className={styles.toolSpacer} />
          </div>
          <div className={styles.actions}>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className={styles.fileInput}
              accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
              onChange={handleFilesSelected}
              disabled={isLoading}
            />
            {showAttachmentButton && (
              <button
                className={styles.iconButton}
                type="button"
                aria-label="Attach file"
                onClick={openFilePicker}
                disabled={isLoading}
              >
                <Paperclip size={15} />
              </button>
            )}
            {showMicButton && (
              <button className={styles.iconButton} type="button" aria-label="Voice input" disabled={isLoading}>
                <Mic size={15} />
              </button>
            )}
            <button
              className={`${styles.iconButton} ${styles.sendButton}`}
              onClick={handleSend}
              disabled={!canSend}
              aria-label="Send message"
            >
              {isLoading ? <span className={styles.spinner} aria-hidden="true" /> : <MoveUp size={15} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
