/** Widget API paths (relative to VITE_BASE_ENDPOINT, which already includes /v1). */
export const ENDPOINTS = {
  WIDGET_MOUNT:
    import.meta.env.VITE_WIDGET_MOUNT_ENDPOINT || '/chatbot/widgets/mount',
  WIDGET_MESSAGE_SEND:
    import.meta.env.VITE_WIDGET_MESSAGE_SEND_ENDPOINT || '/chatbot/widgets/message/send',
  WIDGET_CONVERSATION_START:
    import.meta.env.VITE_WIDGET_CONVERSATION_START_ENDPOINT ||
    '/chatbot/widgets/conversation/start',
  WIDGET_CONVERSATIONS:
    import.meta.env.VITE_WIDGET_CONVERSATIONS_ENDPOINT || '/chatbot/widgets/conversations',
  PUSHER_AUTH: import.meta.env.VITE_PUSHER_AUTH_ENDPOINT || '/pusher/auth',
  WIDGET_CONVERSATION_MESSAGES:
    import.meta.env.VITE_WIDGET_CONVERSATION_MESSAGES_ENDPOINT ||
    '/chatbot/widgets/conversation/messages',
  HEALTH: '/api/health',
};
