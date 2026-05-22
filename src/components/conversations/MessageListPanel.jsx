import React, { useEffect, useState, useRef } from 'react';
import { MessageSquarePlus, RotateCw, Loader2 } from 'lucide-react';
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
  const { widgetApi, setActiveTab, activeTab, widgetData, isLoadingConversation, loadConversationMessages } = useWidgetUi();
  const {
    conversations = [],
    conversationsError,
    isLoadingConversations,
    isStartingConversation,
    fetchConversations,
    startConversation,
    setActiveConversationId,
  } = widgetApi || {};

  const [openingConversationId, setOpeningConversationId] = useState(null);
  const hasFetchedConversations = useRef(false);

  // Reset fetch flag when conversations are empty (e.g., after deleting all)
  useEffect(() => {
    if (conversations.length === 0) {
      hasFetchedConversations.current = false;
    }
  }, [conversations.length]);

  useEffect(() => {
    // Only fetch conversations if they're empty (not already loaded from widget mount)
    if (activeTab === 'messages' && fetchConversations && conversations.length === 0 && !hasFetchedConversations.current) {
      fetchConversations();
      hasFetchedConversations.current = true;
    }
  }, [activeTab, fetchConversations, conversations.length]);

  const handleOpenConversation = async (conversation) => {
    console.log('[MessageListPanel] Opening conversation:', conversation.id);
    setOpeningConversationId(conversation.id);
    console.log('[MessageListPanel] Set openingConversationId, loading messages...');

    // Load messages directly and wait for completion
    await loadConversationMessages?.(conversation.id);

    console.log('[MessageListPanel] Messages loaded, setting active conversation and switching to chat tab');
    setActiveConversationId?.(conversation.id);
    setOpeningConversationId(null);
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

      <div className="aisw-messages-page" style={{ position: 'relative' }}>
        {/* Loading overlay when opening a conversation */}
        {openingConversationId && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
            }}
          >
            <Loader2 size={32} className="aisw-spinning" style={{ marginBottom: 12, color: 'var(--aisw-primary)' }} />
            <p style={{ margin: 0, fontSize: 14, opacity: 0.7 }}>Loading conversation...</p>
          </div>
        )}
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
