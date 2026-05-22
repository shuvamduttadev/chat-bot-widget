import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MessagesSquare } from 'lucide-react';
import { useWidgetUi } from '../../contexts/WidgetProvider';
import { copyText } from '../../utils/chatHelpers';
import HomePanel from '../home/HomePanel';
import MessageListPanel from '../messages/MessageListPanel';
import ChatHeader from '../chats/ChatHeader';
import ChatPanel from '../chats/ChatPanel';
import BottomNav from './BottomNav';
import {
  getChatMenuOptions,
  shouldShowExpandButton,
} from '../../utils/widgetUiHelpers';
import WidgetLauncher from '../common/WidgetLauncher';

export default function Layout() {
  const {
    ui,
    chatbot,
    hostOptions,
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
    activeConversationId,
    resetToGreeting,
    selectedFiles,
    handleFilesSelected,
    removeSelectedFile,
    clearSelectedFiles,
    messages,
    setMessages,
    isLoading,
    stopStream,
    handleSend,
    setAssistantFeedback,
    copyAssistantMessage,
    pendingIdRef,
    widgetApi,
    connectionState,
  } = useWidgetUi();

  const [shouldRenderPanel, setShouldRenderPanel] = useState(isOpen);
  const [isOpening, setIsOpening] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [input, setInput] = useState('');

  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const messagesRef = useRef(null);
  const prevMessagesRef = useRef([]);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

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

  const handleStartConversation = useCallback(async () => {
    const conversationId = await widgetApi?.startConversation?.();
    if (conversationId) setActiveTab('chat');
  }, [setActiveTab, widgetApi]);

  const handleClearConversation = useCallback(() => {
    setIsMenuOpen(false);
    stopStream();
    clearSelectedFiles();
    setInput('');
    setMessages([greetingMessage]);
  }, [setIsMenuOpen, stopStream, clearSelectedFiles, setMessages, greetingMessage]);

  // const handleLeaveChat = useCallback(() => {
  //   stopStream();
  //   clearSelectedFiles();
  //   setInput('');
  //   resetToGreeting?.();
  //   widgetApi?.setActiveConversationId?.(null);
  // }, [stopStream, clearSelectedFiles, resetToGreeting, widgetApi]);
  const handleLeaveChat = useCallback(() => {
    stopStream();
    clearSelectedFiles();
    setInput('');

    widgetApi?.setActiveConversationId?.(null);

    resetToGreeting?.();
  }, [stopStream, clearSelectedFiles, resetToGreeting, widgetApi]);

  const handleDeleteConversation = useCallback(() => {
    setIsMenuOpen(false);
    setIsExpanded(false);
    handleLeaveChat();
    setActiveTab('messages');
  }, [setIsMenuOpen, setIsExpanded, handleLeaveChat, setActiveTab]);

  const handleShareConversation = useCallback(() => {
    setIsMenuOpen(false);
    const transcript = (Array.isArray(messages) ? messages : [])
      .filter(
        (m) => (m?.role === 'user' || m?.role === 'assistant') && String(m?.text || '').trim()
      )
      .map((m) => `${m.role === 'user' ? 'You' : 'Assistant'}: ${String(m.text).trim()}`)
      .join('\n\n')
      .trim();

    if (!transcript) return;
    copyText(transcript);
  }, [setIsMenuOpen, messages]);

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

    if (shouldScroll) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    prevMessagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handle = (event) => {
      const target = event.target;
      if (menuRef.current?.contains(target) || menuButtonRef.current?.contains(target)) return;
      setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', handle);
    document.addEventListener('touchstart', handle);
    return () => {
      document.removeEventListener('mousedown', handle);
      document.removeEventListener('touchstart', handle);
    };
  }, [isMenuOpen, setIsMenuOpen]);

  const canSend = !isLoading && (input.trim().length > 0 || selectedFiles.length > 0);

  const onSendClick = useCallback(() => {
    if (canSend) {
      handleSend(input, selectedFiles);
      setInput('');
      clearSelectedFiles();
    }
  }, [canSend, handleSend, input, selectedFiles, clearSelectedFiles]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendClick();
    }
  };

  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.overflowY = 'hidden';
    if (el.scrollHeight <= 120) {
      el.style.height = `${el.scrollHeight}px`;
    } else {
      el.style.height = '120px';
      el.style.overflowY = 'auto';
    }
  }, []);

  useEffect(() => {
    resizeTextarea();
  }, [input, resizeTextarea]);

  const openFilePicker = () => fileInputRef.current?.click();

  const toggleExpand = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, [setIsExpanded]);

  const handleClose = useCallback(() => {
    setIsExpanded(false);
    setIsOpen(false);
  }, [setIsOpen, setIsExpanded]);

  const panelClassName = [
    'aisw-panel',
    isExpanded ? 'aisw-panel--expanded' : '',
    isMobileView ? 'aisw-panel--fullscreen' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const wrapperStyle = useMemo(() => {
    if (isMobileView) {
      return shouldRenderPanel
        ? { position: 'fixed', inset: 0, zIndex: 9999 }
        : { position: 'fixed', bottom: 24, right: 24, zIndex: 9999 };
    }
    const pos = hostOptions?.position;
    const style = { position: 'fixed', zIndex: 9999 };
    if (pos === 'top-left') return { ...style, top: 24, left: 24 };
    if (pos === 'top-right') return { ...style, top: 24, right: 24 };
    if (pos === 'bottom-left') return { ...style, bottom: 24, left: 24 };
    return { ...style, bottom: 24, right: 24 };
  }, [isMobileView, hostOptions?.position, shouldRenderPanel]);

  const showExpand = shouldShowExpandButton(ui, isMobileView);
  const showMenuButton = !!ui?.show_chat_menu;
  const menuOptions = getChatMenuOptions(ui);

  return (
    <div style={wrapperStyle}>
      <div className="aisw" dir={ui?.rtl_mode ? 'rtl' : 'ltr'}>
        {!isOpen && !shouldRenderPanel && (
          <WidgetLauncher
            ui={ui}
            onClick={() => setIsOpen(true)}
            ariaLabel="Open chat"
            icon={<MessagesSquare size={22} />}
          />
        )}

        {shouldRenderPanel && (
          <div
            className={[
              panelClassName,
              isOpening ? 'aisw-panel--enter' : '',
              isClosing ? 'aisw-panel--exit' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            role="dialog"
            aria-live="polite"
          >
            <div className="aisw-content">
              {activeTab === 'home' && (
                <HomePanel
                  ui={ui}
                  chatbot={chatbot}
                  handleClose={handleClose}
                  onStartConversation={handleStartConversation}
                  showExpand={showExpand}
                  isExpanded={isExpanded}
                  onToggleExpand={toggleExpand}
                />
              )}

              {activeTab === 'messages' && (
                <MessageListPanel
                  ui={ui}
                  chatbot={chatbot}
                  handleClose={handleClose}
                  showExpand={showExpand}
                  isExpanded={isExpanded}
                  onToggleExpand={toggleExpand}
                />
              )}
              {console.log('LAYOUT_MESSAGES', messages)}

              {activeTab === 'chat' && (
                <>
                  <ChatHeader
                    chatbot={chatbot}
                    sessionId={activeConversationId}
                    showExpand={showExpand}
                    isExpanded={isExpanded}
                    onToggleExpand={toggleExpand}
                    showMenuButton={showMenuButton}
                    isMenuOpen={isMenuOpen}
                    setIsMenuOpen={setIsMenuOpen}
                    menuRef={menuRef}
                    menuButtonRef={menuButtonRef}
                    menuOptions={menuOptions}
                    onClear={handleClearConversation}
                    onDelete={handleDeleteConversation}
                    onShare={handleShareConversation}
                    onClose={(action) => {
                      if (action === 'messages') {
                        handleLeaveChat();
                        setActiveTab('messages');
                      }
                      if (action === 'close') handleClose();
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
                    handleSend={onSendClick}
                    copyAssistantMessage={copyAssistantMessage}
                    setAssistantFeedback={setAssistantFeedback}
                    pendingId={pendingIdRef.current}
                    showCopyButton={!!ui?.show_copy_button}
                    showFeedbackButtons={!!ui?.show_feedback_button}
                    showAttachmentButton={!!ui?.allow_file_upload}
                    showMicButton={!!ui?.allow_voice_to_text}
                    inputPlaceholder={ui?.input_placeholder}
                    connectionState={connectionState}
                  />
                </>
              )}
            </div>

            {activeTab !== 'chat' && (
              <BottomNav
                activeTab={activeTab}
                onHome={() => setActiveTab('home')}
                onMessages={() => setActiveTab('messages')}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
