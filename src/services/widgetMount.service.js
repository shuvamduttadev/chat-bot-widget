import { apiRequest } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';

/**
 * POST /v1/chatbot/widgets/mount — returns API `data` as-is.
 * @param {string} chatbotId
 */
export async function mountWidget(chatbotId, { signal } = {}) {
  return apiRequest(ENDPOINTS.WIDGET_MOUNT, {
    method: 'POST',
    body: { chatbot_id: chatbotId },
    signal,
  });
}
