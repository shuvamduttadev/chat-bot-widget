import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Eraser, Home, Maximize2, MessageSquare, MessagesSquare, Minimize2, MoreVertical, Share2, Trash2, X } from "lucide-react";
import { copyText, createSessionId, formatBytes } from "./utils/chatHelpers";
import HomePanel from "./components/HomePanel";
import MessageListPanel from "./components/MessageListPanel";
import ChatPanel from "./components/ChatPanel";
import { useWidgetUi } from "./contexts/WidgetUiContext";

function ChatHeader({
  config,
  sessionId,
  showExpand,
  isExpanded,
  onToggleExpand,
  showMenuButton,
  isMenuOpen,
  setIsMenuOpen,
  menuOptions,
  onClear,
  onDelete,
  onShare,
  onClose,
}) {
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handle = (event) => {
      const target = event.target;
      if (menuRef.current?.contains(target) || menuButtonRef.current?.contains(target)) return;
      setIsMenuOpen(false);
    };
    document.addEventListener("mousedown", handle);
    document.addEventListener("touchstart", handle);
    return () => {
      document.removeEventListener("mousedown", handle);
      document.removeEventListener("touchstart", handle);
    };
  }, [isMenuOpen, setIsMenuOpen]);

  return (
    <div className="aisw-header">
      <div className="aisw-header-left">
        <button type="button" className="aisw-icon aisw-back-btn" onClick={() => onClose("messages")} aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <div>
          <div className="aisw-header-title">{config?.title}</div>
          <div className="aisw-subtitle">{sessionId ? `Session ${String(sessionId).slice(0, 10)}` : ""}</div>
        </div>
      </div>

      <div className="aisw-header-actions">
        {showExpand && (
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

        {showMenuButton && (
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
        )}

        {showMenuButton && isMenuOpen && (
          <div className="aisw-menu" ref={menuRef} role="menu">
            {menuOptions.includes("clear") && (
              <button type="button" className="aisw-menu-item" onClick={onClear} role="menuitem">
                <Eraser size={14} style={{ marginRight: 8, verticalAlign: "middle" }} />
                Clear conversation
              </button>
            )}
            {menuOptions.includes("delete") && (
              <button type="button" className="aisw-menu-item" onClick={onDelete} role="menuitem">
                <Trash2 size={14} style={{ marginRight: 8, verticalAlign: "middle" }} />
                Delete conversation
              </button>
            )}
            {menuOptions.includes("share") && (
              <button type="button" className="aisw-menu-item" onClick={onShare} role="menuitem">
                <Share2 size={14} style={{ marginRight: 8, verticalAlign: "middle" }} />
                Share conversation
              </button>
            )}
          </div>
        )}

        <button className="aisw-icon" aria-label="Close widget" onClick={() => onClose("close")}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export default function Widget2() {
  const {
    config,
    isOpen,
    setIsOpen,
    activeTab,
    setActiveTab,
    isExpanded,
    setIsExpanded,
    isMobileView,
    isMenuOpen,
    setIsMenuOpen,
    greetingMessage,
    endpointBase,
    sessions,
    activeSessionId,
    rememberSession,
    forgetSession,
    refreshSessions,
    selectedFiles,
    setSelectedFiles,
    handleFilesSelected,
    removeSelectedFile,
    clearSelectedFiles,
    messages,
    setMessages,
    isLoading,
    handleSend: triggerSend,
    stopStream,
    loadConversation: fetchConversation,
    setAssistantFeedback,
    copyAssistantMessage,
    pendingIdRef,
  } = useWidgetUi();

  const [shouldRenderPanel, setShouldRenderPanel] = useState(isOpen);
  const [isOpening, setIsOpening] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRenderPanel(true);
      setIsClosing(false);
      setIsOpening(true);
      const raf = requestAnimationFrame(() => setIsOpening(false));
      return () => cancelAnimationFrame(raf);
    }

    if (!isOpen && shouldRenderPanel) {
      setIsClosing(true);
      const t = setTimeout(() => {
        setShouldRenderPanel(false);
        setIsClosing(false);
      }, 190);
      return () => clearTimeout(t);
    }

    return undefined;
  }, [isOpen, shouldRenderPanel]);

  // const [input, setInput] = useState("");
  // const messagesRef = useRef(null);
  // const prevMessagesRef = useRef([]);
  // const textareaRef = useRef(null);
  // const fileInputRef = useRef(null);

  // useEffect(() => {
  //   const prevMessages = prevMessagesRef.current;
  //   const lastMessage = messages[messages.length - 1];
  //   const prevLastMessage = prevMessages[prevMessages.length - 1];

  //   const shouldScroll = (() => {
  //     if (!messagesRef.current) return false;
  //     if (messages.length !== prevMessages.length) return true;
  //     if (!lastMessage) return false;
  //     if (!prevLastMessage) return true;
  //     if (lastMessage.id !== prevLastMessage.id) return true;
  //     if (lastMessage.streaming && lastMessage.text !== prevLastMessage.text) return true;
  //     if (prevLastMessage.streaming && !lastMessage.streaming) return true;
  //     return false;
  //   })();

  //   if (shouldScroll) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  //   prevMessagesRef.current = messages;
  // }, [messages]);

  // useEffect(() => {
  //   if (!isOpen) return;
  //   refreshSessions();
  //   setActiveTab("home");
  // }, [isOpen, refreshSessions, setActiveTab]);

  // useEffect(() => {
  //   const isAutoOpen = !!config?.widget?.autoOpen;
  //   if (!isAutoOpen) return undefined;
  //   const timer = window.setTimeout(() => {
  //     setIsOpen(true);
  //   }, Number(config.widget.autoOpenDelayMs));
  //   return () => window.clearTimeout(timer);
  // }, [config, setIsOpen]);

  // const resizeTextarea = useCallback(() => {
  //   const el = textareaRef.current;
  //   if (!el) return;
  //   el.style.height = "auto";
  //   el.style.overflowY = "hidden";
  //   if (el.scrollHeight <= 120) {
  //     el.style.height = `${el.scrollHeight}px`;
  //   } else {
  //     el.style.height = "120px";
  //     el.style.overflowY = "auto";
  //   }
  // }, []);

  // useEffect(() => {
  //   resizeTextarea();
  // }, [input, resizeTextarea]);

  const requestResize = useCallback(
    (expanded) => {
      const width = expanded ? Number(config?.widget?.expandedWidth) : Number(config?.widget?.width);
      const height = expanded ? Number(config?.widget?.expandedHeight) : Number(config?.widget?.height);
      window.dispatchEvent(new CustomEvent("aisw:resize", { detail: { width, height, expanded } }));
    },
    [config]
  );

  const toggleExpand = useCallback(() => {
    setIsExpanded((prev) => {
      const next = !prev;
      requestResize(next);
      return next;
    });
  }, [setIsExpanded, requestResize]);

  // const startNewConversation = useCallback(() => {
  //   stopStream();
  //   setIsMenuOpen(false);
  //   clearSelectedFiles();
  //   setInput("");
  //   setIsExpanded(false);
  //   const id = createSessionId();
  //   rememberSession(id);
  //   setMessages([greetingMessage]);
  //   setActiveTab("chat");
  // }, [stopStream, setIsMenuOpen, clearSelectedFiles, setIsExpanded, rememberSession, setMessages, greetingMessage, setActiveTab]);

  // const loadConversation = useCallback((id) => {
  //   stopStream();
  //   setIsMenuOpen(false);
  //   clearSelectedFiles();
  //   setInput("");
  //   setIsExpanded(false);
  //   rememberSession(id);
  //   setActiveTab("chat");
  //   fetchConversation(id);
  // }, [stopStream, setIsMenuOpen, clearSelectedFiles, setIsExpanded, rememberSession, setActiveTab, fetchConversation]);

  // const handleDeleteConversation = useCallback(async () => {
  //   setIsMenuOpen(false);
  //   stopStream();
  //   clearSelectedFiles();
  //   setInput("");
  //   setMessages([greetingMessage]);
  //   setIsExpanded(false);
  //   try {
  //     if (activeSessionId) {
  //       await fetch(`${endpointBase}/api/history/${encodeURIComponent(activeSessionId)}`, { method: "DELETE" });
  //       forgetSession(activeSessionId);
  //     }
  //   } catch {
  //     // ignore
  //   }
  //   setActiveTab("home");
  // }, [setIsMenuOpen, stopStream, clearSelectedFiles, setMessages, greetingMessage, setIsExpanded, activeSessionId, endpointBase, forgetSession, setActiveTab]);

  // const handleClearConversation = useCallback(() => {
  //   setIsMenuOpen(false);
  //   stopStream();
  //   clearSelectedFiles();
  //   setInput("");
  //   setMessages([greetingMessage]);
  // }, [setIsMenuOpen, stopStream, clearSelectedFiles, setMessages, greetingMessage]);

  // const handleShareConversation = useCallback(() => {
  //   setIsMenuOpen(false);
  //   copyText(window.location.href);
  // }, [setIsMenuOpen]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    // stopStream();
  }, [setIsOpen, stopStream]);

  // const handleSendAction = useCallback(() => {
  //   if (!input.trim() && selectedFiles.length === 0) return;
  //   triggerSend(input, selectedFiles);
  //   setInput("");
  //   setSelectedFiles([]);
  // }, [input, selectedFiles, triggerSend, setSelectedFiles]);

  // const handleKeyDown = useCallback((event) => {
  //   if (event.key === "Enter" && !event.shiftKey) {
  //     event.preventDefault();
  //     handleSendAction();
  //   }
  // }, [handleSendAction]);

  // const openFilePicker = useCallback(() => fileInputRef.current?.click(), []);
  // const canSend = !isLoading && (input.trim().length > 0 || selectedFiles.length > 0);

  const panelClassName = [
    "aisw-panel",
    isExpanded ? "aisw-panel--expanded" : "",
    isMobileView ? "aisw-panel--fullscreen" : "",
  ].filter(Boolean).join(" ");

  const wrapperStyle = useMemo(() => {
    if (isMobileView) {
      if (shouldRenderPanel) {
        return { position: "fixed", inset: 0, zIndex: 9999 };
      }
      return { position: "fixed", bottom: 24, right: 24, zIndex: 9999 };
    }
    const pos = config?.widget?.position;
    const style = { position: "fixed", zIndex: 9999 };
    if (pos === "top-left") return { ...style, top: 24, left: 24 };
    if (pos === "top-right") return { ...style, top: 24, right: 24 };
    if (pos === "bottom-left") return { ...style, bottom: 24, left: 24 };
    return { ...style, bottom: 24, right: 24 };
  }, [isMobileView, config, shouldRenderPanel]);

  const showExpand = !!config?.features?.showExpandButton && !isMobileView;

  return (
    <div style={wrapperStyle}>
      <div className="aisw">
        {!isOpen && !shouldRenderPanel && (
          <button className="aisw-fab" aria-label="Open chat" onClick={() => setIsOpen(true)}>
            <MessagesSquare size={22} />
          </button>
        )}

        {shouldRenderPanel && (
          <div
            className={[panelClassName, isOpening ? "aisw-panel--enter" : "", isClosing ? "aisw-panel--exit" : ""]
              .filter(Boolean)
              .join(" ")}
            role="dialog"
            aria-live="polite"
          >
            <div className="aisw-content">
              {activeTab === "home" && (
                <HomePanel
                  config={config}
                  activeTab="home"
                  handleClose={handleClose}
                  // onStartConversation={startNewConversation}
                  showExpand={showExpand}
                  isExpanded={isExpanded}
                  onToggleExpand={toggleExpand}
                />
              )}

              {activeTab === "messages" && (
                <MessageListPanel
                  config={config}
                  activeTab="messages"
                  handleClose={handleClose}
                  sessions={sessions}
                  // onOpenSession={loadConversation}
                  showExpand={showExpand}
                  isExpanded={isExpanded}
                  onToggleExpand={toggleExpand}
                />
              )}

              {/* {activeTab === "chat" && (
                <>
                  <ChatHeader
                    config={config}
                    sessionId={activeSessionId}
                    showExpand={showExpand}
                    isExpanded={isExpanded}
                    onToggleExpand={toggleExpand}
                    showMenuButton={!!config?.features?.showChatMenuButton}
                    isMenuOpen={isMenuOpen}
                    setIsMenuOpen={setIsMenuOpen}
                    menuOptions={config?.features?.chatMenuOptions || []}
                    onClear={handleClearConversation}
                    onDelete={handleDeleteConversation}
                    onShare={handleShareConversation}
                    onClose={(action) => {
                      if (action === "messages") setActiveTab("messages");
                      if (action === "close") handleClose();
                    }}
                  />
                  <ChatPanel
                    messages={messages}
                    messagesRef={messagesRef}
                    selectedFiles={selectedFiles}
                    handleFilesSelected={handleFilesSelected}
                    removeSelectedFile={removeSelectedFile}
                    textareaRef={textareaRef}
                    fileInputRef={fileInputRef}
                    input={input}
                    setInput={setInput}
                    handleKeyDown={handleKeyDown}
                    openFilePicker={openFilePicker}
                    isLoading={isLoading}
                    canSend={canSend}
                    handleSend={handleSendAction}
                    copyAssistantMessage={copyAssistantMessage}
                    setAssistantFeedback={setAssistantFeedback}
                    pendingId={pendingIdRef.current}
                    formatBytes={formatBytes}
                    showCopyButton={!!config?.features?.showCopyButton}
                    showFeedbackButtons={!!config?.features?.showFeedbackButtons}
                    showAttachmentButton={!!config?.features?.showAttachmentButton}
                    showMicButton={!!config?.features?.showMicButton}
                  />
                </>
              )} */}
            </div>

            {activeTab !== "chat" && (
              <div className="aisw-bottom-nav" role="navigation" aria-label="Navigation">
                <button
                  type="button"
                  className={`aisw-nav-btn${activeTab === "home" ? " is-active" : ""}`}
                  onClick={() => setActiveTab("home")}
                >
                  <Home size={18} />
                  <span>Home</span>
                </button>
                <button
                  type="button"
                  className={`aisw-nav-btn${activeTab === "messages" ? " is-active" : ""}`}
                  onClick={() => setActiveTab("messages")}
                >
                  <MessageSquare size={18} />
                  <span>Messages</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
