import React from "react";
import { ArrowRight, Maximize2, Minimize2, X } from "lucide-react";

export default function HomePanel({
  config,
  handleClose,
  activeTab,
  // onStartConversation,
  showExpand = false,
  isExpanded = false,
  onToggleExpand,
}) {
  return (
    <>
      <div className={`aisw-header aisw-header--white`}>
        <div className="aisw-header-left">
          {activeTab === "home" ? (
            config.logo ? (
              <img src={config.logo} alt="Company logo" className="aisw-logo" />
            ) : (
              <div className="aisw-logo-placeholder">Logo</div>
            )
          ) : null}
          {/* {activeTab === "messages" && (
            <div className="aisw-header-title">Messages</div>
          )} */}
        </div>

        <div className="aisw-header-actions">
          {/* {activeTab === "chat" && (
            <>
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
              {isMenuOpen && (
                <div className="aisw-menu" ref={menuRef} role="menu">
                  <button
                    type="button"
                    className="aisw-menu-item"
                    onClick={handleDeleteConversation}
                  >
                    Delete conversation
                  </button>
                </div>
              )}
              {!isMobileView && (
                <button
                  className="aisw-icon aisw-expand-btn"
                  type="button"
                  aria-label={isExpanded ? "Collapse chat width" : "Expand chat width"}
                  aria-pressed={isExpanded}
                  onClick={() => setIsExpanded((prev) => !prev)}
                >
                  {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                </button>
              )}
            </>
          )} */}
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
          {typeof handleClose === "function" && (
            <button className="aisw-icon" aria-label="Close chat" onClick={handleClose}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>


      <div className="aisw-home">
        <div className="aisw-home-hero">
          <div className="aisw-home-title">Hi there</div>
          <div className="aisw-home-subtitle">Ask us a question to get started!</div>
        </div>

        <button type="button" className="aisw-card aisw-card--primary">
          <div className="aisw-card-text">
            <div className="aisw-card-title">Send us a message</div>
            <div className="aisw-card-subtitle">We typically reply quickly</div>
          </div>
          <span className="aisw-card-icon" aria-hidden="true">
            <ArrowRight size={18} />
          </span>
        </button>
      </div>
    </>
  );
}
