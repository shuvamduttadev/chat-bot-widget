/** Build chat menu option keys from local UI flags. */
export function getChatMenuOptions(ui) {
  if (!ui) return [];
  return [
    ui.allow_chat_conversation_share && 'share',
    ui.allow_chat_conversation_delete && 'delete',
    ui.allow_chat_conversation_clear && 'clear',
  ].filter(Boolean);
}

