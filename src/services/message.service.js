import { apiRequest } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';

/**
 * @param {{ chatbotId: string, conversationId: string, message: string }} params
 */
export async function sendWidgetMessage({ chatbotId, conversationId, message }) {
  return apiRequest(ENDPOINTS.WIDGET_MESSAGE_SEND, {
    method: 'POST',
    body: {
      chatbot_id: chatbotId,
      conversation_id: conversationId,
      message,
    },
  });
}
