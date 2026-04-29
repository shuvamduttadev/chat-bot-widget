import React, { useMemo, useRef, useState, useCallback, useEffect } from "react";
import { MessagesSquare, Home, MessageSquare } from "lucide-react";
import { DEFAULT_GREETING, createSessionId, formatBytes } from "./utils/chatHelpers";
import WidgetHeader from "./components/WidgetHeader";
import HomePanel from "./components/HomePanel";
import MessageListPanel from "./components/MessageListPanel";
import ChatPanel from "./components/ChatPanel";
import { useWidgetUi } from "./contexts/WidgetUiContext";

// Custom hooks for business logic
// import { useWidgetUI } from "./hooks/useWidgetUI";
// import { useSessions } from "./hooks/useSessions";
// import { useFiles } from "./hooks/useFiles";
import { useChat } from "./hooks/useChat";

export default function Widget({ config, onClose }) {
    // const greetingMessage = useMemo(() => ({
    //     id: "greeting",
    //     role: "assistant",
    //     text: config?.greeting || DEFAULT_GREETING,
    //     streaming: false,
    // }), [config?.greeting]);

    // const endpointBase = useMemo(() => {
    //     const normalized = (config?.endpoint).replace(/\/$/, "");
    //     return normalized.replace(/\/api\/chat\/stream$/, "");
    // }, [config?.endpoint]);

    // const streamUrl = useMemo(() => `${endpointBase}/api/chat/stream`, [endpointBase]);

    const { isOpen, setIsOpen, isExpanded, isMenuOpen, isMobileView, handleClose, activeTab, setActiveTab } = useWidgetUi();

    // const {
    //     isOpen, setIsOpen,
    //     activeTab, setActiveTab,
    //     isExpanded, setIsExpanded,
    //     isMenuOpen, setIsMenuOpen,
    //     isMobileView,
    // } = useWidgetUi();

    //   const {
    //     isOpen, setIsOpen,
    //     activeTab, setActiveTab,
    //     isExpanded, setIsExpanded,
    //     isMenuOpen, setIsMenuOpen,
    //     isMobileView,
    //   } = useWidgetUI();

    //   const {
    //     sessions,
    //     activeSessionId,
    //     rememberSession,
    //     forgetSession,
    //     refreshSessions,
    //   } = useSessions();

    //   const {
    //     selectedFiles,
    //     setSelectedFiles,
    //     handleFilesSelected,
    //     removeSelectedFile,
    //     clearSelectedFiles,
    //   } = useFiles();

      const {
        messages,
        setMessages,
        isLoading,
        handleSend: triggerSend,
        stopStream,
        loadConversation: fetchConversation,
        setAssistantFeedback,
        copyAssistantMessage,
        pendingIdRef,
      } = useChat({
        config,
        endpointBase,
        streamUrl,
        activeSessionId,
        rememberSession,
        greetingMessage,
      });

    // const [input, setInput] = useState("");

    // const menuRef = useRef(null);
    // const menuButtonRef = useRef(null);
    // const messagesRef = useRef(null);
    // const prevMessagesRef = useRef([]);
    // const textareaRef = useRef(null);
    // const fileInputRef = useRef(null);

    // Auto-scroll
    //   useEffect(() => {
    //     const prevMessages = prevMessagesRef.current;
    //     const lastMessage = messages[messages.length - 1];
    //     const prevLastMessage = prevMessages[prevMessages.length - 1];

    //     const shouldScroll = (() => {
    //       if (!messagesRef.current) return false;
    //       if (messages.length !== prevMessages.length) return true;
    //       if (!lastMessage) return false;
    //       if (!prevLastMessage) return true;
    //       if (lastMessage.id !== prevLastMessage.id) return true;
    //       if (lastMessage.streaming && lastMessage.text !== prevLastMessage.text) return true;
    //       if (prevLastMessage.streaming && !lastMessage.streaming) return true;
    //       return false;
    //     })();

    //     if (shouldScroll) {
    //       messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    //     }

    //     prevMessagesRef.current = messages;
    //   }, [messages]);

    // Refresh sessions when opening
    //   useEffect(() => {
    //     if (!isOpen) return;
    //     refreshSessions();
    //     setActiveTab("home");
    //   }, [isOpen, refreshSessions, setActiveTab]);

    // Click outside menu
    //   useEffect(() => {
    //     if (!isMenuOpen) return undefined;
    //     const handle = (event) => {
    //       const target = event.target;
    //       if (menuRef.current?.contains(target) || menuButtonRef.current?.contains(target)) {
    //         return;
    //       }
    //       setIsMenuOpen(false);
    //     };
    //     document.addEventListener("mousedown", handle);
    //     document.addEventListener("touchstart", handle);
    //     return () => {
    //       document.removeEventListener("mousedown", handle);
    //       document.removeEventListener("touchstart", handle);
    //     };
    //   }, [isMenuOpen, setIsMenuOpen]);

    // Textarea auto-resize
    //   const resizeTextarea = useCallback(() => {
    //     const el = textareaRef.current;
    //     if (!el) return;
    //     el.style.height = "auto";
    //     el.style.overflowY = "hidden";
    //     if (el.scrollHeight <= 120) {
    //       el.style.height = `${el.scrollHeight}px`;
    //     } else {
    //       el.style.height = "120px";
    //       el.style.overflowY = "auto";
    //     }
    //   }, []);

    //   useEffect(() => { resizeTextarea(); }, [input, resizeTextarea]);

    //   const openFilePicker = () => fileInputRef.current?.click();

    //   const handleSendAction = useCallback(() => {
    //     if (!input.trim() && selectedFiles.length === 0) return;
    //     triggerSend(input, selectedFiles);
    //     setInput("");
    //     setSelectedFiles([]);
    //   }, [input, selectedFiles, triggerSend, setSelectedFiles]);

    //   const handleKeyDown = (e) => {
    //     if (e.key === "Enter" && !e.shiftKey) { 
    //       e.preventDefault(); 
    //       handleSendAction(); 
    //     }
    //   };

    //   const startNewConversation = useCallback(() => {
    //     stopStream();
    //     setIsMenuOpen(false);
    //     clearSelectedFiles();
    //     setInput("");
    //     setIsExpanded(false);
    //     const id = createSessionId();
    //     rememberSession(id);
    //     setMessages([greetingMessage]);
    //     setActiveTab("chat");
    //   }, [stopStream, setIsMenuOpen, clearSelectedFiles, setIsExpanded, rememberSession, setMessages, greetingMessage, setActiveTab]);

    //   const loadConversation = useCallback((id) => {
    //     stopStream();
    //     setIsMenuOpen(false);
    //     clearSelectedFiles();
    //     setInput("");
    //     setIsExpanded(false);
    //     rememberSession(id);
    //     setActiveTab("chat");
    //     fetchConversation(id);
    //   }, [stopStream, setIsMenuOpen, clearSelectedFiles, setIsExpanded, rememberSession, setActiveTab, fetchConversation]);

    //   const handleDeleteConversation = useCallback(async () => {
    //     setIsMenuOpen(false);
    //     stopStream();
    //     clearSelectedFiles();
    //     setInput("");
    //     setMessages([greetingMessage]);
    //     setIsExpanded(false);
    //     try {
    //       if (activeSessionId) {
    //         await fetch(`${endpointBase}/api/history/${encodeURIComponent(activeSessionId)}`, { method: "DELETE" });
    //         forgetSession(activeSessionId);
    //       }
    //     } catch (err) {
    //       console.error("Failed to delete history", err);
    //     }
    //     setActiveTab("home");
    //   }, [setIsMenuOpen, stopStream, clearSelectedFiles, setMessages, greetingMessage, setIsExpanded, activeSessionId, endpointBase, forgetSession, setActiveTab]);

    //   const handleClose = useCallback(() => {
    //     setIsOpen(false);
    //     stopStream();
    //     onClose?.();
    //   }, [setIsOpen, stopStream, onClose]);

    //   const canSend = !isLoading && (input.trim().length > 0 || selectedFiles.length > 0);

    const panelClassName = [
        "aisw-panel",
        isExpanded ? "aisw-panel--expanded" : "",
        isMobileView ? "aisw-panel--fullscreen" : "",
    ].filter(Boolean).join(" ");

    return (
        <div className="aisw">
            {!isOpen && (
                <button
                    className="aisw-fab"
                    onClick={() => { setIsOpen(true); /* setActiveTab("home"); */ }}
                    aria-label="Open chat"
                >
                    <MessagesSquare size={22} />
                </button>
            )}

            {isOpen && (
                <div className={panelClassName} role="dialog" aria-live="polite">
                    {/* <WidgetHeader
                        // activeTab={activeTab}
                        config={config}
                    // isMenuOpen={isMenuOpen}
                    // menuButtonRef={menuButtonRef}
                    // menuRef={menuRef}
                    // setIsMenuOpen={setIsMenuOpen}
                    // handleDeleteConversation={handleDeleteConversation}
                    // isMobileView={isMobileView}
                    // isExpanded={isExpanded}
                    // setIsExpanded={setIsExpanded}
                    // handleClose={handleClose}
                    // setActiveTab={setActiveTab}
                    /> */}

                    <div className="aisw-content">
                        {activeTab === "home" &&  (
                            <HomePanel config={config} activeTab={activeTab} handleClose={handleClose} />
                        )}

                        {activeTab === "messages" && (
                            <MessageListPanel sessions={sessions} loadConversation={loadConversation} />
                        )}

                        {/* {activeTab === "chat" && (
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
                        )} */}
                    </div>

                    {activeTab !== "chat" && (
                        <div className="aisw-bottom-nav" role="tablist" aria-label="Navigation">
                            <button
                                type="button"
                                className={`aisw-nav-btn${activeTab === "home" ? " is-active" : ""}`}
                                aria-pressed={activeTab === "home"}
                                onClick={() => { setActiveTab("home"); }}
                            >
                                <Home size={18} />
                                <span>Home</span>
                            </button>
                            <button
                                type="button"
                                className={`aisw-nav-btn${activeTab === "messages" ? " is-active" : ""}`}
                                aria-pressed={activeTab === "messages"}
                                onClick={() => { setActiveTab("messages") }}
                            >
                                <MessageSquare size={18} />
                                <span>Messages</span>
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
