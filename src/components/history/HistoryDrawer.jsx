import React from 'react';
import { X } from 'lucide-react';
import ConversationItem from '../conversations/ConversationItem';
import styles from '../../styles/HistoryDrawer.module.css';

export default function HistoryDrawer({
  chatbot,
  conversations,
  isOpen,
  onClose,
  onSelectConversation,
}) {
  return (
    <>
      <div
        className={`${styles.backdrop} ${isOpen ? styles.backdropOpen : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <section
        className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ''}`}
        aria-hidden={!isOpen}
        aria-label="Chat history"
      >
        {/* <div className={styles.grabber} aria-hidden="true" /> */}
        <div className={styles.header}>
          <div>
            <div className={styles.title}>Chat history</div>
            <div className={styles.subtitle}>{conversations.length} recent chats</div>
          </div>
          <button type="button" className={styles.iconButton} aria-label="Close history" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className={styles.list} role="list">
          {conversations.map((conversation) => (
            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              chatbot={chatbot}
              onOpen={(item) => {
                onSelectConversation(item);
                onClose();
              }}
            />
          ))}
        </div>
      </section>
    </>
  );
}
