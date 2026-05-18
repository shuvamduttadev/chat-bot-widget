import React, { useEffect } from "react";
import { ChevronRight, Maximize2, MessageSquarePlus, Minimize2, X } from "lucide-react";
import { useWidgetUi } from "../contexts/WidgetUiContext";

// ---------------------------------------------------------------------------
// Skeleton row while conversations are loading
// ---------------------------------------------------------------------------
function ConversationSkeleton() {
  return (
    <div
      className="aisw-message-item"
      aria-hidden="true"
      style={{ pointerEvents: "none", cursor: "default" }}
    >
      <div className="aisw-message-avatar-wrap">
        <div
          className="aisw-message-avatar"
          style={{
            background: "linear-gradient(90deg, #e2e8f0 25%, #cbd5e1 50%, #e2e8f0 75%)",
            backgroundSize: "200% 100%",
            animation: "aisw-shimmer 1.4s infinite",
            color: "transparent",
          }}
        >
          &nbsp;
        </div>
      </div>
      <div className="aisw-message-meta" style={{ flex: 1, gap: 6, display: "flex", flexDirection: "column" }}>
        <div
          style={{
            height: 13,
            width: "60%",
            borderRadius: 6,
            background: "linear-gradient(90deg, #e2e8f0 25%, #cbd5e1 50%, #e2e8f0 75%)",
            backgroundSize: "200% 100%",
            animation: "aisw-shimmer 1.4s infinite",
          }}
        />
        <div
          style={{
            height: 11,
            width: "85%",
            borderRadius: 6,
            background: "linear-gradient(90deg, #e2e8f0 25%, #cbd5e1 50%, #e2e8f0 75%)",
            backgroundSize: "200% 100%",
            animation: "aisw-shimmer 1.4s 0.15s infinite",
          }}
        />
      </div>
      <style>{`
        @keyframes aisw-shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Relative-time formatter (no dependency required)
// ---------------------------------------------------------------------------
function relativeTime(epochMs) {
  if (!epochMs) return "";
  const diff = Date.now() - epochMs;
  const secs = Math.floor(diff / 1000);
  if (secs < 60) return "now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(epochMs).toLocaleDateString();
}

// ---------------------------------------------------------------------------
// Conversation item
// ---------------------------------------------------------------------------
function ConversationItem({ conversation, onOpen }) {
  const initials = (conversation.title || "C")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  const lastTs =
    conversation.last_message_at
      ? conversation.last_message_at * 1000
      : conversation.started_at * 1000;

  const isActive = conversation.status === "active";

  return (
    <button
      type="button"
      className="aisw-message-item"
      onClick={() => onOpen?.(conversation)}
      role="listitem"
    >
      <div className="aisw-message-avatar-wrap" aria-hidden="true">
        <div className="aisw-message-avatar">{initials || "C"}</div>
        {isActive && <span className="aisw-message-unread-dot" />}
      </div>
      <div className="aisw-message-meta">
        <div className="aisw-message-title">
          {conversation.title || `Conversation ${conversation.id.slice(0, 8)}`}
        </div>
        <div className="aisw-message-text">
          {isActive ? "Active · Tap to continue" : "Tap to view"}
        </div>
      </div>
      <div className="aisw-message-right" aria-hidden="true">
        <span className="aisw-message-time">{relativeTime(lastTs)}</span>
        <ChevronRight size={18} className="aisw-session-arrow" />
      </div>
    </button>
  );
}

// ---------------------------------------------------------------------------
// MessageListPanel
// ---------------------------------------------------------------------------
export default function MessageListPanel({
  config,
  activeTab,
  handleClose,
  showExpand = false,
  isExpanded = false,
  onToggleExpand,
}) {
  const { widgetApi, setActiveTab } = useWidgetUi();

  const {
    conversations,
    isLoadingConversations,
    conversationsError,
    fetchConversations,
    setActiveConversationId,
    startConversation,  // lives inside widgetApi, not top-level context
  } = widgetApi || {};

  // Fetch conversations when the messages tab becomes active
  useEffect(() => {
    if (activeTab === "messages" && fetchConversations) {
      fetchConversations();
    }
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleOpenConversation = (conversation) => {
    if (setActiveConversationId) {
      setActiveConversationId(conversation.id);
    }
    if (setActiveTab) setActiveTab("chat");
  };

  const handleNewChat = async () => {
    // Call backend to create a new conversation, then navigate to chat tab
    const id = await startConversation?.();
    if (id && setActiveConversationId) {
      setActiveConversationId(id);
    }
    setActiveTab?.("chat");
  };

  return (
    <>
      {/* ── Header ──────────────────────────────────────────────── */}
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
          {/* New chat shortcut */}
          <button
            className="aisw-icon"
            type="button"
            aria-label="New conversation"
            onClick={handleNewChat}
            title="New chat"
          >
            <MessageSquarePlus size={16} />
          </button>
          {typeof handleClose === "function" && (
            <button className="aisw-icon" aria-label="Close chat" onClick={handleClose}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* ── List ────────────────────────────────────────────────── */}
      <div className="aisw-messages-page">
        <div className="aisw-message-list" role="list">
          {/* Loading skeleton */}
          {isLoadingConversations && (
            <>
              {Array.from({ length: 5 }).map((_, i) => (
                <ConversationSkeleton key={i} />
              ))}
            </>
          )}

          {/* Error state */}
          {!isLoadingConversations && conversationsError && (
            <div className="aisw-session-empty" style={{ color: "#ef4444" }}>
              <p style={{ margin: "0 0 8px" }}>Failed to load conversations.</p>
              <button
                type="button"
                style={{
                  fontSize: 13,
                  padding: "4px 12px",
                  borderRadius: 6,
                  border: "1px solid #ef4444",
                  background: "transparent",
                  color: "#ef4444",
                  cursor: "pointer",
                }}
                onClick={fetchConversations}
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty state */}
          {!isLoadingConversations &&
            !conversationsError &&
            conversations.length === 0 && (
              <div className="aisw-session-empty">
                <MessageSquarePlus size={32} style={{ opacity: 0.3, marginBottom: 8 }} />
                <p style={{ margin: 0, opacity: 0.6, fontSize: 14 }}>
                  No conversations yet.
                </p>
                <button
                  type="button"
                  style={{
                    marginTop: 12,
                    fontSize: 13,
                    padding: "6px 16px",
                    borderRadius: 8,
                    border: "none",
                    background: "var(--aisw-primary, #2563EB)",
                    color: "#fff",
                    cursor: "pointer",
                  }}
                  onClick={handleNewChat}
                >
                  Start a conversation
                </button>
              </div>
            )}

          {/* Conversation list */}
          {!isLoadingConversations &&
            !conversationsError &&
            conversations.map((conv) => (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                onOpen={handleOpenConversation}
              />
            ))}
        </div>
      </div>
    </>
  );
}
