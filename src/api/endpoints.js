/** Widget API paths (relative to VITE_BASE_ENDPOINT, which already includes /v1). */
export const ENDPOINTS = {
  WIDGET_MOUNT:
    import.meta.env.VITE_WIDGET_MOUNT_ENDPOINT || '/chatbot/widgets/mount',
  WIDGET_MESSAGE_SEND:
    import.meta.env.VITE_WIDGET_MESSAGE_SEND_ENDPOINT || '/chatbot/widgets/message/send',
  PUSHER_AUTH: import.meta.env.VITE_PUSHER_AUTH_ENDPOINT || '/pusher/auth',
  HEALTH: '/api/health',
};
