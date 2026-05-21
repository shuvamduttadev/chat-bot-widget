import React from 'react';
import { MessageSquarePlus } from 'lucide-react';
import { useWidgetUi } from '../../contexts/WidgetProvider';
import PanelHeader from '../common/PanelHeader';
import ConversationItem from './ConversationItem';

export default function MessageListPanel({
  ui,
  chatbot,
  handleClose,
  showExpand = false,
  isExpanded = false,
  onToggleExpand,
}) {
  const { widgetApi, setActiveTab } = useWidgetUi();
  const {
    conversations = [],
    conversationsError,
    setActiveConversationId,
    startConversation,
  } = widgetApi || {};

  const handleOpenConversation = (conversation) => {
    setActiveConversationId?.(conversation.id);
    setActiveTab?.('chat');
  };

  const handleNewChat = async () => {
    const id = await startConversation?.();
    if (id) setActiveConversationId?.(id);
    setActiveTab?.('chat');
  };

  const newChatButton = (
    <button
      className="aisw-icon"
      type="button"
      aria-label="New conversation"
      onClick={handleNewChat}
      title="New chat"
    >
      <MessageSquarePlus size={16} />
    </button>
  );

  return (
    <>
      <PanelHeader
        ui={ui}
        chatbot={chatbot}
        title="Messages"
        showExpand={showExpand}
        isExpanded={isExpanded}
        onToggleExpand={onToggleExpand}
        onClose={handleClose}
        extraActions={newChatButton}
      />

      <div className="aisw-messages-page">
        <div className="aisw-message-list" role="list">
          {conversationsError && (
            <div className="aisw-session-empty" style={{ color: '#ef4444' }}>
              <p style={{ margin: '0 0 8px' }}>Failed to load conversations.</p>
            </div>
          )}

          {!conversationsError && conversations.length === 0 && (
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
                  padding: '6px 16px',
                  borderRadius: 8,
                  border: 'none',
                  background: 'var(--aisw-primary)',
                  color: '#fff',
                  cursor: 'pointer',
                }}
                onClick={handleNewChat}
              >
                Start a conversation
              </button>
            </div>
          )}

          {!conversationsError &&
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
