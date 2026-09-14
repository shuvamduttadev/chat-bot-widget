import React from 'react';
import { ChevronRight } from 'lucide-react';
import styles from '../../styles/ConversationItem.module.css';

function getInitials(name) {
  return String(name || 'C')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');
}

export default function ConversationItem({ conversation, chatbot, onOpen }) {
  return (
    <button
      type="button"
      className={styles.item}
      onClick={() => onOpen?.(conversation)}
      role="listitem"
    >
      <div className={styles.avatarWrap} aria-hidden="true">
        <div className={styles.avatar}>{getInitials(chatbot?.name) || 'C'}</div>
      </div>
      <div className={styles.meta}>
        <div className={styles.title}>{conversation.title}</div>
        <div className={styles.preview}>{conversation.preview}</div>
      </div>
      <div className={styles.right} aria-hidden="true">
        <span className={styles.time}>{conversation.time}</span>
        <ChevronRight size={18} className={styles.arrow} />
      </div>
    </button>
  );
}
