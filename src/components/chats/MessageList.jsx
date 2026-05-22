import React from 'react';
import {
  ThumbsUp,
  ThumbsDown,
  Copy as CopyIcon,
  Check as CheckIcon,
} from 'lucide-react';
import FileChip from './FileChip';
import AssistantBubble from './AssistantBubble';

export default function MessageList({
  messages,
  messagesRef,
  isLoading,
  pendingId,
  copyAssistantMessage,
  setAssistantFeedback,
  showCopyButton = true,
  showFeedbackButtons = true,
}) {
  console.log('MESSAGE_LIST_MESSAGES', messages);
  return (
    <div className="aisw-messages" ref={messagesRef}>
      {messages.map((msg) => (
        <div key={msg.id} className={`aisw-bubble ${msg.role}`}>
          {msg.files?.length > 0 && (
            <div className={`aisw-file-chips${msg.text ? ' aisw-file-chips--with-text' : ''}`}>
              {msg.files.map((f, i) => (
                <FileChip key={`${msg.id}-${i}`} file={f} />
              ))}
            </div>
          )}
          {msg.role === 'assistant' ? (
            <>
              <AssistantBubble msg={msg} isPending={isLoading && msg.id === pendingId} />
              {/* {msg.id !== 'greeting' && !msg.streaming && msg.text?.trim() && (
                <div className="aisw-bubble-actions" aria-label="Message actions">
                  {showCopyButton && (
                    <button
                      type="button"
                      className="aisw-bubble-action aisw-bubble-action--copy"
                      aria-label="Copy response"
                      data-copied={msg.copied ? 'true' : 'false'}
                      onClick={() => copyAssistantMessage(msg.id, msg.text)}
                    >
                      {msg.copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
                    </button>
                  )}
                  {showFeedbackButtons && (
                    <button
                      type="button"
                      className="aisw-bubble-action"
                      aria-label="Like response"
                      aria-pressed={msg.feedback === 'like'}
                      onClick={() => setAssistantFeedback(msg.id, 'like')}
                    >
                      <ThumbsUp size={16} />
                    </button>
                  )}
                  {showFeedbackButtons && (
                    <button
                      type="button"
                      className="aisw-bubble-action"
                      aria-label="Dislike response"
                      aria-pressed={msg.feedback === 'dislike'}
                      onClick={() => setAssistantFeedback(msg.id, 'dislike')}
                    >
                      <ThumbsDown size={16} />
                    </button>
                  )}
                </div>
              )} */}
            </>
          ) : (
            msg.text && <span>{msg.text}</span>
          )}
        </div>
      ))}
    </div>
  );
}
