import React, { useEffect, useState } from 'react';
import {
  Bot,
  Eraser,
  Maximize2,
  Minimize2,
  MoreVertical,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import styles from '../../styles/ChatHeader.module.css';

export default function ChatHeader({
  chatbot,
  showMenuButton,
  isMenuOpen,
  setIsMenuOpen,
  menuRef,
  menuButtonRef,
  menuOptions,
  isExpanded,
  onToggleExpanded,
  onClose,
  onClear,
  onDelete,
  onShare,
}) {
  const [shouldRenderMenu, setShouldRenderMenu] = useState(false);

  useEffect(() => {
    if (isMenuOpen) {
      setShouldRenderMenu(true);
      return undefined;
    }
    if (!shouldRenderMenu) return undefined;
    const t = setTimeout(() => setShouldRenderMenu(false), 140);
    return () => clearTimeout(t);
  }, [isMenuOpen, shouldRenderMenu]);

  return (
    <div className={styles.header}>
      <button
        className={styles.iconButton}
        type="button"
        aria-label={isExpanded ? 'Collapse chat' : 'Expand chat'}
        onClick={onToggleExpanded}
      >
        {isExpanded ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
      </button>

      <div className={styles.identity}>
        <span className={styles.avatar} aria-hidden="true">
          {chatbot?.logo ? <img src={chatbot.logo} alt="" /> : <Bot size={20} />}
        </span>
        <div>
          <div className={styles.title}>{chatbot?.name}</div>
        </div>
      </div>

      <div className={styles.actions}>
        {showMenuButton && (
          <div className={styles.menuWrap}>
            <button
              className={styles.iconButton}
              type="button"
              ref={menuButtonRef}
              aria-label="More actions"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((prev) => !prev)}
            >
              <MoreVertical size={20} />
            </button>

            {shouldRenderMenu && (
              <div
                className={`${styles.menu} ${isMenuOpen ? styles.menuOpen : styles.menuClosed}`}
                ref={menuRef}
                role="menu"
              >
                {menuOptions.includes('share') && (
                  <button type="button" className={styles.menuItem} onClick={onShare} role="menuitem">
                    <Share2 size={14} className={styles.menuIcon} />
                    Share
                  </button>
                )}
                {menuOptions.includes('delete') && (
                  <button type="button" className={styles.menuItem} onClick={onDelete} role="menuitem">
                    <Trash2 size={14} className={styles.menuIcon} />
                    Delete
                  </button>
                )}
                {menuOptions.includes('clear') && (
                  <button type="button" className={styles.menuItem} onClick={onClear} role="menuitem">
                    <Eraser size={14} className={styles.menuIcon} />
                    Clear
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        <button className={styles.iconButton} type="button" aria-label="Close chat" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
    </div>
  );
}
