import React from 'react';
import { Paperclip, Mic, Send, X, ArrowUp,  MoveUp} from 'lucide-react';
import { formatBytes } from '../../utils/chatHelpers';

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
  placeholder = 'Send us a message…',
  showAttachmentButton = true,
  showMicButton = true,
}) {
  return (
    <div className="aisw-input">
      <div className="aisw-input-shell">
        {selectedFiles.length > 0 && (
          <div className="aisw-attachments">
            {selectedFiles.map((item) => (
              <div key={item.id} className="aisw-attachment">
                {item.previewUrl ? (
                  <img src={item.previewUrl} alt={item.name} className="aisw-attachment-thumb" />
                ) : (
                  <div className="aisw-attachment-icon">{item.ext?.toUpperCase() || 'FILE'}</div>
                )}
                <div className="aisw-attachment-meta">
                  <div className="aisw-attachment-name">{item.name}</div>
                  <div className="aisw-attachment-size">{formatBytes(item.size)}</div>
                </div>
                <button
                  type="button"
                  className="aisw-attachment-remove"
                  onClick={() => removeSelectedFile(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <textarea
          ref={textareaRef}
          className="aisw-textarea"
          rows={2}
          placeholder={placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />

        <div className="aisw-input-row">
          <div className="aisw-tools">
            <span className="aisw-tool-spacer" />
          </div>
          <div className="aisw-actions">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="aisw-file-input"
              accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
              onChange={handleFilesSelected}
              disabled={isLoading}
            />
            {showAttachmentButton && (
              <button
                className="aisw-icon"
                type="button"
                aria-label="Attach file"
                onClick={openFilePicker}
                disabled={isLoading}
              >
                <Paperclip size={15} />
              </button>
            )}
            {showMicButton && (
              <button className="aisw-icon" type="button" aria-label="Voice input" disabled={isLoading}>
                <Mic size={15} />
              </button>
            )}
            <button
              className="aisw-icon aisw-send-btn"
              onClick={handleSend}
              disabled={!canSend}
              aria-label="Send message"
            >
              {isLoading ? <span className="aisw-spinner" aria-hidden="true" /> : <MoveUp size={15} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
