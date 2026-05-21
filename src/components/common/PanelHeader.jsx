import React from 'react';
import { Maximize2, Minimize2, X } from 'lucide-react';

export default function PanelHeader({
  ui,
  chatbot,
  title,
  showLogo = false,
  showExpand = false,
  isExpanded = false,
  onToggleExpand,
  onClose,
  extraActions = null,
}) {
  const logo = ui?.brand_logo;

  return (
    <div className="aisw-header aisw-header--white">
      <div className="aisw-header-left">
        {showLogo && (
          logo ? (
            <img src={logo} alt={chatbot?.name || 'Logo'} className="aisw-logo" />
          ) : (
            <div className="aisw-logo-placeholder">{chatbot?.name?.[0] || 'L'}</div>
          )
        )}
        {title ? <div className="aisw-header-title">{title}</div> : null}
      </div>

      <div className="aisw-header-actions">
        {extraActions}
        {showExpand && typeof onToggleExpand === 'function' && (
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
        {typeof onClose === 'function' && (
          <button className="aisw-icon" aria-label="Close chat" onClick={onClose}>
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
