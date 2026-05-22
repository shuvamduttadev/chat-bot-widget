/**
 * Application constants
 * Centralized configuration values used throughout the application
 */

// Storage keys
export const STORAGE_KEYS = {
  SESSIONS: 'aisw_sessions',
  ACTIVE_SESSION: 'aisw_active_session',
  WIDGET_TOKEN: 'widget_token',
};

// Default values
export const DEFAULTS = {
  GREETING: 'Hello! How can I help you today?',
};

// File extensions
export const FILE_EXTENSIONS = {
  IMAGES: new Set(['jpg', 'jpeg', 'png', 'gif', 'webp']),
  ALLOWED: new Set([
    'jpg', 'jpeg', 'png', 'gif', 'webp',
    'pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'txt'
  ]),
};

// UI constants
export const UI = {
  MOBILE_BREAKPOINT: 640,
  TOOLTIP_DELAY: 1200,
  ANIMATION_DURATION: 190,
};

// Pusher connection states
export const PUSHER_STATES = {
  IDLE: 'idle',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  FAILED: 'failed',
};

// Tab names
export const TABS = {
  HOME: 'home',
  MESSAGES: 'messages',
  CHAT: 'chat',
};
