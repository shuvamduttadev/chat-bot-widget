import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Mic, Paperclip, X } from 'lucide-react';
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
  const rowRef = useRef(null);
  const actionsRef = useRef(null);
  const measureRef = useRef(null);
  const [isMultiline, setIsMultiline] = useState(false);

  const handleTextareaFocus = () => {
    window.setTimeout(() => {
      textareaRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
    }, 80);
  };

  useLayoutEffect(() => {
    const row = rowRef.current;
    const actions = actionsRef.current;
    const measure = measureRef.current;
    const textarea = textareaRef.current;
    if (!row || !actions || !measure || !textarea) return undefined;

    const updateLayout = () => {
      const style = window.getComputedStyle(textarea);
      const oneLineHeight = Number.parseFloat(style.lineHeight)
        + Number.parseFloat(style.paddingTop)
        + Number.parseFloat(style.paddingBottom);

      if (!isMultiline) {
        setIsMultiline(textarea.scrollHeight > oneLineHeight + 1);
        return;
      }

      // Keep the wide layout until the text fits comfortably beside the buttons.
      const inlineWidth = row.clientWidth - actions.offsetWidth - 8;
      measure.style.width = `${Math.max(0, inlineWidth - 24)}px`;
      measure.textContent = `${input || ' '}\u200b`;
      setIsMultiline(measure.scrollHeight > oneLineHeight + 1);
    };

    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(row);
    return () => observer.disconnect();
  }, [input, isMultiline, showAttachmentButton, showMicButton, textareaRef]);

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const lineHeight = Number.parseFloat(window.getComputedStyle(textarea).lineHeight) || 20;
    const maxHeight = lineHeight * 10;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
    textarea.style.overflowY = textarea.scrollHeight > maxHeight ? 'auto' : 'hidden';
  }, [input, isMultiline, textareaRef]);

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

        <div className={`${styles.row} ${isMultiline ? styles.multiline : ''}`} ref={rowRef}>
          <div className={styles.measure} ref={measureRef} aria-hidden="true" />
          <textarea
            ref={textareaRef}
            className={styles.textarea}
            rows={1}
            placeholder={placeholder}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onFocus={handleTextareaFocus}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />
          <div className={styles.actions} ref={actionsRef}>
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
                <Paperclip size={19} />
              </button>
            )}
            {showMicButton && (
              <button className={styles.iconButton} type="button" aria-label="Voice input" disabled={isLoading}>
                <Mic size={19} />
              </button>
            )}
            <button
              className={`${styles.iconButton} ${styles.sendButton}`}
              type="button"
              onClick={handleSend}
              disabled={!canSend}
              aria-label="Send message"
            >
              {isLoading ? <span className={styles.spinner} aria-hidden="true" /> : <ArrowRight size={19} />}
            </button>
          </div>
        </div>
      </div>
      <p className={styles.disclaimer}>
        Please check important information before relying on it.
      </p>
    </div>
  );
}
