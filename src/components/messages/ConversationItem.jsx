import React from 'react';
import { ChevronRight } from 'lucide-react';

function relativeTime(epochMs) {
  if (!epochMs) return '';
  const diff = Date.now() - epochMs;
  const secs = Math.floor(diff / 1000);
  if (secs < 60) return 'now';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(epochMs).toLocaleDateString();
}

export default function ConversationItem({ conversation, onOpen, widgetData }) {
  const initials = (widgetData.chatbot?.name || 'C')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  const lastTs = conversation.last_message_at
    ? conversation.last_message_at * 1000
    : conversation.started_at * 1000;

  const isActive = conversation.status === 'active';

  return (
    <button
      type="button"
      className="aisw-message-item"
      onClick={() => onOpen?.(conversation)}
      role="listitem"
    >
      <div className="aisw-message-avatar-wrap" aria-hidden="true">
        <div className="aisw-message-avatar">{initials || 'C'}</div>
        {/* {isActive && <span className="aisw-message-unread-dot" />} */}
      </div>
      <div className="aisw-message-meta">
        <div className="aisw-message-title">
          {/* {conversation.title || `Conversation ${conversation.id.slice(0, 8)}`} */}
          {widgetData.chatbot?.name}
        </div>
        <div className="aisw-message-text">
          {isActive ? 'Active · Tap to continue' : 'Tap to view'}
        </div>
      </div>
      <div className="aisw-message-right" aria-hidden="true">
        <span className="aisw-message-time">{relativeTime(lastTs)}</span>
        <ChevronRight size={18} className="aisw-session-arrow" />
      </div>
    </button>
  );
}
