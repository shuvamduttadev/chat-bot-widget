import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Home, MessageSquare, MessagesSquare, X } from "lucide-react";
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { createSessionId, formatBytes } from "./utils/chatHelpers";
import HomePanel from "./components/HomePanel";
import MessageListPanel from "./components/MessageListPanel";
import ChatPanel from "./components/ChatPanel";
import { useWidgetUi } from "./contexts/WidgetUiContext";

function usePostMessageClose() {
  return useCallback(() => {
    try {
      window.parent?.postMessage({ type: "AISW_CLOSE" }, "*");
    } catch {
      // ignore
    }
  }, []);
}

function HomeRoute({ onClose }) {
  const { config, greetingMessage, stopStream, clearSelectedFiles, setMessages, setIsExpanded, rememberSession } =
    useWidgetUi();
  const navigate = useNavigate();

  const startNewConversation = useCallback(() => {
    stopStream();
    clearSelectedFiles();
    setIsExpanded(false);

    const id = createSessionId();
    rememberSession(id);
    setMessages([greetingMessage]);
    navigate(`/chat/${encodeURIComponent(id)}`);
  }, [stopStream, clearSelectedFiles, setIsExpanded, rememberSession, setMessages, greetingMessage, navigate]);

  return (
    <HomePanel
      config={config}
      activeTab="home"
      handleClose={onClose}
      onStartConversation={startNewConversation}
    />
  );
}

function MessagesRoute({ onClose }) {
  const { config, sessions, refreshSessions } = useWidgetUi();
  const navigate = useNavigate();

  useEffect(() => {
    refreshSessions();
  }, [refreshSessions]);

  return (
    <MessageListPanel
      config={config}
      activeTab="messages"
      handleClose={onClose}
      sessions={sessions}
      onOpenSession={(id) => navigate(`/chat/${encodeURIComponent(id)}`)}
    />
  );
}

function ChatRoute({ onClose }) {
  const {
    config,
    greetingMessage,
    stopStream,
    clearSelectedFiles,
    selectedFiles,
    setSelectedFiles,
    handleFilesSelected,
    removeSelectedFile,
    messages,
    setMessages,
    isLoading,
    handleSend: triggerSend,
    loadConversation: fetchConversation,
    rememberSession,
    copyAssistantMessage,
    setAssistantFeedback,
    pendingIdRef,
  } = useWidgetUi();

  const navigate = useNavigate();
  const { sessionId: rawSessionId } = useParams();
  const sessionId = useMemo(() => {
    if (!rawSessionId) return "";
    try {
      return decodeURIComponent(rawSessionId);
    } catch {
      return rawSessionId;
    }
  }, [rawSessionId]);

  const [input, setInput] = useState("");

  const messagesRef = useRef(null);
  const prevMessagesRef = useRef([]);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!sessionId) {
      setMessages([greetingMessage]);
      return;
    }
    stopStream();
    clearSelectedFiles();
    setInput("");
    rememberSession(sessionId);
    fetchConversation(sessionId);
  }, [sessionId, stopStream, clearSelectedFiles, rememberSession, fetchConversation, setMessages, greetingMessage]);

  // Auto-scroll
  useEffect(() => {
    const prevMessages = prevMessagesRef.current;
    const lastMessage = messages[messages.length - 1];
    const prevLastMessage = prevMessages[prevMessages.length - 1];

    const shouldScroll = (() => {
      if (!messagesRef.current) return false;
      if (messages.length !== prevMessages.length) return true;
      if (!lastMessage) return false;
      if (!prevLastMessage) return true;
      if (lastMessage.id !== prevLastMessage.id) return true;
      if (lastMessage.streaming && lastMessage.text !== prevLastMessage.text) return true;
      if (prevLastMessage.streaming && !lastMessage.streaming) return true;
      return false;
    })();

    if (shouldScroll) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }

    prevMessagesRef.current = messages;
  }, [messages]);

  // Textarea auto-resize
  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.overflowY = "hidden";
    if (el.scrollHeight <= 120) {
      el.style.height = `${el.scrollHeight}px`;
    } else {
      el.style.height = "120px";
      el.style.overflowY = "auto";
    }
  }, []);

  useEffect(() => {
    resizeTextarea();
  }, [input, resizeTextarea]);

  const openFilePicker = useCallback(() => fileInputRef.current?.click(), []);
  const canSend = !isLoading && (input.trim().length > 0 || selectedFiles.length > 0);

  const handleSendAction = useCallback(() => {
    if (!input.trim() && selectedFiles.length === 0) return;
    triggerSend(input, selectedFiles);
    setInput("");
    setSelectedFiles([]);
  }, [input, selectedFiles, triggerSend, setSelectedFiles]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSendAction();
      }
    },
    [handleSendAction]
  );

  return (
    <>
      <div className="aisw-header">
        <div className="aisw-header-left">
          <button type="button" className="aisw-icon aisw-back-btn" onClick={() => navigate("/messages")} aria-label="Back">
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="aisw-header-title">{config?.title || "Chat"}</div>
            <div className="aisw-subtitle">{sessionId ? `Session ${String(sessionId).slice(0, 10)}` : ""}</div>
          </div>
        </div>
        <div className="aisw-header-actions">
          <button className="aisw-icon" aria-label="Close widget" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
      </div>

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
      />
    </>
  );
}

export default function Widget2() {
  const { isExpanded, isMobileView, isOpen, setIsOpen, stopStream, clearSelectedFiles } = useWidgetUi();
  const location = useLocation();
  const navigate = useNavigate();
  const postMessageClose = usePostMessageClose();

  const wrapperStyle = useMemo(() => {
    if (isMobileView) {
      return {
        position: "fixed",
        inset: 0,
        zIndex: 9999,
      };
    }
    return {
      position: "fixed",
      bottom: 24,
      right: 24,
      zIndex: 9999,
    };
  }, [isMobileView]);

  const panelClassName = useMemo(() => {
    return ["aisw-panel", isExpanded ? "aisw-panel--expanded" : "", isMobileView ? "aisw-panel--fullscreen" : ""]
      .filter(Boolean)
      .join(" ");
  }, [isExpanded, isMobileView]);

  const handleClose = useCallback(() => {
    stopStream();
    clearSelectedFiles();
    setIsOpen(false);
    postMessageClose();
  }, [stopStream, clearSelectedFiles, setIsOpen, postMessageClose]);

  useEffect(() => {
    const params = new URLSearchParams(location.search || "");
    if (params.get("open") === "1") {
      setIsOpen(true);
    }
  }, [location.search, setIsOpen]);

  useEffect(() => {
    const handle = (event) => {
      const data = event?.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "AISW_OPEN") {
        setIsOpen(true);
        if (typeof data.path === "string" && data.path) {
          navigate(data.path);
        }
      }

      if (data.type === "AISW_CLOSE") {
        setIsOpen(false);
      }
    };
    window.addEventListener("message", handle);
    return () => window.removeEventListener("message", handle);
  }, [navigate, setIsOpen]);

  return (
    <div style={wrapperStyle}>
      <div className="aisw">
        {!isOpen && (
          <button
            className="aisw-fab"
            style={isMobileView ? { position: "fixed", bottom: 24, right: 24 } : undefined}
            onClick={() => {
              setIsOpen(true);
              if (location.pathname === "/" || location.pathname === "") navigate("/home");
            }}
            aria-label="Open chat"
          >
            <MessagesSquare size={22} />
          </button>
        )}

        {isOpen && (
          <div className={panelClassName} role="dialog" aria-live="polite">
            <div className="aisw-content">
              <Routes>
                <Route path="/" element={<Navigate to="/home" replace />} />
                <Route path="/home" element={<HomeRoute onClose={handleClose} />} />
                <Route path="/messages" element={<MessagesRoute onClose={handleClose} />} />
                <Route path="/chat/:sessionId" element={<ChatRoute onClose={handleClose} />} />
                <Route path="*" element={<Navigate to="/home" replace />} />
              </Routes>
            </div>

            <Routes>
              <Route path="/chat/:sessionId" element={null} />
              <Route
                path="*"
                element={
                  <div className="aisw-bottom-nav" role="navigation" aria-label="Navigation">
                    <NavButton to="/home" icon={<Home size={18} />} label="Home" />
                    <NavButton to="/messages" icon={<MessageSquare size={18} />} label="Messages" />
                  </div>
                }
              />
            </Routes>
          </div>
        )}
      </div>
    </div>
  );
}

function NavButton({ to, icon, label }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <button
      type="button"
      className={`aisw-nav-btn${isActive ? " is-active" : ""}`}
      aria-current={isActive ? "page" : undefined}
      onClick={() => navigate(to)}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
