import React from "react";
import { ChevronRight, Maximize2, Minimize2, X } from "lucide-react";
// import { X, ArrowLeft, MoreVertical, Maximize2, Minimize2 } from "lucide-react";
export default function MessageListPanel({
  config,
  activeTab,
  handleClose,
  sessions = [],
  // onOpenSession,
  showExpand = false,
  isExpanded = false,
  onToggleExpand,
}) {
  return (
    <>
      <div className={`aisw-header${activeTab !== "chat" ? " aisw-header--white" : ""}`}>
        <div className="aisw-header-left">
          {activeTab === "messages" && (
            <div className="aisw-header-title">Messages</div>
          )}
        </div>

        <div className="aisw-header-actions">
          {showExpand && typeof onToggleExpand === "function" && (
            <button
              className="aisw-icon aisw-expand-btn"
              type="button"
              aria-label={isExpanded ? "Collapse widget" : "Expand widget"}
              aria-pressed={isExpanded}
              onClick={onToggleExpand}
            >
              {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          )}
          {typeof handleClose === "function" && (
            <button className="aisw-icon" aria-label="Close chat" onClick={handleClose}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>
      <div className="aisw-messages-page">
        <div className="aisw-message-list" role="list">
          {/* {sessions.length > 0 ? (
            sessions.slice(0, 50).map((id) => (
              <button
                key={id}
                type="button"
                className="aisw-message-item"
                // onClick={() => onOpenSession?.(id)}
                role="listitem"
              >
                <div className="aisw-message-avatar">{id.slice(0, 1).toUpperCase()}</div>
                <div className="aisw-message-meta">
                  <div className="aisw-message-title">Conversation {id.slice(0, 8)}</div>
                  <div className="aisw-message-text">Tap to continue</div>
                </div>
                <div className="aisw-message-status">
                  <span className="aisw-message-time">—</span>
                  <span className="aisw-message-dot" aria-hidden="true" />
                </div>
                <ChevronRight size={18} className="aisw-session-arrow" aria-hidden="true" />
              </button>
            ))
          ) : (
            <div className="aisw-session-empty">No conversations yet.</div>
          )} */}
          {Array.from({length: 10}, (_, i) => (
            <button
              key={i}
              type="button"
              className="aisw-message-item"
              // onClick={() => onOpenSession?.(id)}
              role="listitem"
            >
              <div className="aisw-message-avatar-wrap" aria-hidden="true">
                <div className="aisw-message-avatar">PR</div>
                <span className="aisw-message-unread-dot" />
              </div>
              <div className="aisw-message-meta">
                <div className="aisw-message-title">Product Roadmap</div>
                <div className="aisw-message-text">The quarterly goals have been…</div>
              </div>
              <div className="aisw-message-right" aria-hidden="true">
                <span className="aisw-message-time">1h</span>
                <ChevronRight size={18} className="aisw-session-arrow" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
