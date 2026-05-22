import { apiRequest } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';

/**
 * POST /v1/chatbot/widgets/conversation/start
 * @param {string} chatbotId
 * @returns {Promise<string>} conversation_id
 */
export async function startConversation(chatbotId) {
  const data = await apiRequest(ENDPOINTS.WIDGET_CONVERSATION_START, {
    method: 'POST',
    body: { chatbot_id: chatbotId },
  });
  return data.conversation_id;
}

/**
 * GET /v1/chatbot/widgets/conversations?chatbot_id=...
 * @param {string} chatbotId
 * @returns {Promise<Array>}
 */
export async function fetchConversations(chatbotId) {
  const query = `?chatbot_id=${encodeURIComponent(chatbotId)}`;
  const data = await apiRequest(`${ENDPOINTS.WIDGET_CONVERSATIONS}${query}`);
  return data.conversations ?? [];
}


export async function fetchConversationMessages(conversationId) {
  const query = `?conversation_id=${encodeURIComponent(conversationId)}`;
  const data = await apiRequest(`${ENDPOINTS.WIDGET_CONVERSATION_MESSAGES}${query}`);
  return Array.isArray(data) ? data : (data.data ?? []);
}