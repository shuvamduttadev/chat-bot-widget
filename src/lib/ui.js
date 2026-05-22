/**
 * Build chat menu option keys from API `ui` flags
 */
export function getChatMenuOptions(ui) {
  if (!ui) return [];
  return [
    ui.allow_chat_conversation_share && 'share',
    ui.allow_chat_conversation_delete && 'delete',
    ui.allow_chat_conversation_clear && 'clear',
  ].filter(Boolean);
}

/** Whether expand/collapse control should render (from API `ui`) */
export function shouldShowExpandButton(ui, isMobileView) {
  if (isMobileView) return false;
  return ui?.show_window_expand_button === true;
}

/**
 * Expanded panel size from API when provided, otherwise proportional to base window
 */
export function getExpandedDimensions(ui) {
  const width = Number(ui?.chat_window_width) || 420;
  const height = Number(ui?.chat_window_height) || 720;
  return {
    width: Number(ui?.chat_window_expanded_width) || Math.round(width * 1.38),
    height: Number(ui?.chat_window_expanded_height) || Math.round(height * 1.14),
  };
}

/** Whether launcher tooltip should show (from API `ui`) */
export function shouldShowLauncherTooltip(ui, tooltipOverride) {
  if (tooltipOverride) return true;
  return ui?.tooltip_show === true && Boolean(String(ui?.tooltip_text || '').trim());
}

export function getLauncherTooltipText(ui, tooltipOverride) {
  if (tooltipOverride) return String(tooltipOverride).trim();
  return String(ui?.tooltip_text || '').trim();
}
