import React from "react";
import { ChevronRight, X } from "lucide-react";
// import { X, ArrowLeft, MoreVertical, Maximize2, Minimize2 } from "lucide-react";
export default function MessageListPanel({ config, activeTab, handleClose }) {
  return (
    <>
      <div className={`aisw-header${activeTab !== "chat" ? " aisw-header--white" : ""}`}>
        <div className="aisw-header-left">
          {activeTab === "messages" && (
            <div className="aisw-header-title">Messages</div>
          )}
        </div>

        <div className="aisw-header-actions">
          <button
            className="aisw-icon"
            aria-label="Close chat"
            onClick={handleClose}
          >
            <X size={16} />
          </button>
        </div>
      </div>
      <div className="aisw-home">
        <div className="aisw-message-list" role="list">
           <button
                // key={id}
                type="button"
                className="aisw-message-item"
                // onClick={() => loadConversation(id)}
                role="listitem"
              >
                <div className="aisw-message-avatar">
                  S
                </div>
                <div className="aisw-message-meta">
                  <div className="aisw-message-title">Team</div>
                  <div className="aisw-message-text">Hello how can i help you today?</div>
                </div>
                <div className="aisw-message-status">
                  <span className="aisw-message-time">1h</span>
                  <span className="aisw-message-dot" aria-hidden="true" />
                </div>
                <ChevronRight size={18} className="aisw-session-arrow" aria-hidden="true" />
              </button>
          {/* {sessions.length > 0 ? (
            sessions.slice(0, 20).map((id) => (
              <button
                key={id}
                type="button"
                className="aisw-message-item"
                onClick={() => loadConversation(id)}
                role="listitem"
              >
                <div className="aisw-message-avatar">{id.slice(0, 1).toUpperCase()}</div>
                <div className="aisw-message-meta">
                  <div className="aisw-message-title">Conversation {id.slice(0, 8)}</div>
                  <div className="aisw-message-text">Tap to continue</div>
                </div>
                <div className="aisw-message-status">
                  <span className="aisw-message-time">1h</span>
                  <span className="aisw-message-dot" aria-hidden="true" />
                </div>
                <ChevronRight size={18} className="aisw-session-arrow" aria-hidden="true" />
              </button>
            ))
          ) : (
            <div className="aisw-session-empty">No conversations yet.</div>
          )} */}
        </div>
      </div>
    </>
  );
}
