import React, { useEffect } from 'react';
import { MessageSquarePlus, RotateCw } from 'lucide-react';
import { useWidgetUi } from '../../contexts/WidgetProvider';
import PanelHeader from '../common/PanelHeader';
import ConversationItem from './ConversationItem';
import ConversationSkeleton from './ConversationSkeleton';

export default function MessageListPanel({
  ui,
  chatbot,
  handleClose,
  showExpand = false,
  isExpanded = false,
  onToggleExpand,
}) {
  const { widgetApi, setActiveTab, activeTab, widgetData } = useWidgetUi();
  const {
    conversations = [],
    conversationsError,
    isLoadingConversations,
    isStartingConversation,
    fetchConversations,
    startConversation,
    setActiveConversationId,
  } = widgetApi || {};

  useEffect(() => {
    if (activeTab === 'messages' && fetchConversations) {
      fetchConversations();
    }
  }, [activeTab, fetchConversations]);

  const handleOpenConversation = (conversation) => {
    setActiveConversationId?.(conversation.id);
    // openConversation?.(conversation.id);
    setActiveTab?.('chat');
  };

  const handleNewChat = async () => {
    const id = await startConversation?.();
    if (id) setActiveTab?.('chat');
  };

  const newChatButton = (
    <button
      className="aisw-icon"
      type="button"
      aria-label="New conversation"
      onClick={handleNewChat}
      disabled={isStartingConversation}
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
          {isLoadingConversations && (
            <>
              {Array.from({ length: 4 }).map((_, i) => (
                <ConversationSkeleton key={i} />
              ))}
            </>
          )}

          {/* {!isLoadingConversations && conversationsError && (
            <div className="aisw-session-empty" style={{ color: '#ef4444' }}>
              <p style={{ margin: '0 0 8px' }}>{conversationsError}</p>
              <button
                type="button"
                style={{
                  fontSize: 13,
                  padding: '4px 12px',
                  borderRadius: 6,
                  border: '1px solid #ef4444',
                  background: 'transparent',
                  color: '#ef4444',
                  cursor: 'pointer',
                }}
                onClick={() => fetchConversations?.()}
              >
                Retry
              </button>
            </div>
          )} */}
          {!isLoadingConversations && conversationsError && (
            <div
              className="aisw-session-empty"
              style={{
                color: '#ef4444',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100%',
                textAlign: 'center',
                gap: 12,
              }}
            >
              <p style={{ margin: 0 }}>Something went wrong!</p>

              <button
                type="button"
                className="aisw-icon"
                style={{
                  color: '#ef4444',
                  cursor: 'pointer',
                }}
                onClick={() => fetchConversations?.()}
              >
                <RotateCw size={14} />
              </button>
            </div>
          )}

          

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
                    padding: '6px 16px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'var(--aisw-primary)',
                    color: '#fff',
                    cursor: 'pointer',
                  }}
                  onClick={handleNewChat}
                  disabled={isStartingConversation}
                >
                  Start a conversation
                </button>
              </div>
            )}

          {!isLoadingConversations &&
            !conversationsError &&
            conversations.map((conv) => (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                onOpen={handleOpenConversation}
                widgetData={widgetData}
              />
            ))}
        </div>
      </div>
    </>
  );
}
