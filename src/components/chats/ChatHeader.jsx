import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eraser,
  Maximize2,
  Minimize2,
  MoreVertical,
  Share2,
  Trash2,
  X,
} from 'lucide-react';

export default function ChatHeader({
  chatbot,
  sessionId,
  showExpand,
  isExpanded,
  onToggleExpand,
  showMenuButton,
  isMenuOpen,
  setIsMenuOpen,
  menuRef,
  menuButtonRef,
  menuOptions,
  onClear,
  onDelete,
  onShare,
  onClose,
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
    <div className="aisw-header aisw-header--white">
      <div className="aisw-header-left">
        <button
          type="button"
          className="aisw-icon aisw-back-btn"
          onClick={() => onClose('messages')}
          aria-label="Back"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <div className="aisw-header-title">{chatbot?.name}</div>
          {/* <div className="aisw-subtitle">{sessionId ? 'Team' : ''}</div> */}
        </div>
      </div>

      <div className="aisw-header-actions">
        {showExpand && (
          <button
            className="aisw-icon aisw-expand-btn"
            type="button"
            aria-label={isExpanded ? 'Collapse widget' : 'Expand widget'}
            aria-pressed={isExpanded}
            onClick={onToggleExpand}
          >
            {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        )}

        {showMenuButton && (
          <div className="aisw-menu-wrap">
            <button
              className="aisw-icon aisw-menu-btn"
              type="button"
              ref={menuButtonRef}
              aria-label="More actions"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((prev) => !prev)}
            >
              <MoreVertical size={16} />
            </button>

            {shouldRenderMenu && (
              <div
                className={`aisw-menu${isMenuOpen ? ' is-open' : ' is-closed'}`}
                ref={menuRef}
                role="menu"
              >
                {menuOptions.includes('share') && (
                  <button type="button" className="aisw-menu-item" onClick={onShare} role="menuitem">
                    <Share2 size={14} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                    Share
                  </button>
                )}
                {menuOptions.includes('delete') && (
                  <button type="button" className="aisw-menu-item" onClick={onDelete} role="menuitem">
                    <Trash2 size={14} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                    Delete
                  </button>
                )}
                {menuOptions.includes('clear') && (
                  <button type="button" className="aisw-menu-item" onClick={onClear} role="menuitem">
                    <Eraser size={14} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                    Clear
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <button className="aisw-icon" aria-label="Close widget" onClick={() => onClose('close')}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
