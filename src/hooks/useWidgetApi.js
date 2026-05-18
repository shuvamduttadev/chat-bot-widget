/**
 * useWidgetApi — Central hook for all widget API interactions.
 *
 * All fetch() calls use credentials: 'include' so the browser automatically
 * sends the widget_token cookie the backend set via Set-Cookie on register.
 *
 * Flow 1 – No cookie found:
 *   POST /v1/chatbot/widgets/register  → backend sets widget_token cookie
 *
 * Flow 2 – Cookie found:
 *   GET  /v1/chatbot/widgets/{chatbot_id}/verify  → browser sends cookie automatically
 *
 * Flow 3 – Conversation list:
 *   GET  /v1/chatbot/widgets/conversations?chatbot_id=...
 *
 * Additional:
 *   GET  /v1/chatbot/widgets/{chatbot_id}/config
 *   POST /v1/chatbot/widgets/conversation/start
 *   POST /v1/chatbot/widgets/message/send
 */

import { useState, useCallback, useEffect, useRef } from "react";
import { getWidgetToken, saveWidgetToken, clearWidgetToken } from "../utils/cookies";

async function parseResponse(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Non-JSON response (${res.status}): ${text.slice(0, 120)}`);
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useWidgetApi({ apiBaseUrl, chatbotId }) {
  const base = (apiBaseUrl || "").replace(/\/$/, "");

  // ── Registration state ───────────────────────────────────────────────────
  const [widgetId, setWidgetId] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerError, setRegisterError] = useState(null);
  const [isReady, setIsReady] = useState(false);

  // ── Config ───────────────────────────────────────────────────────────────
  const [config, setConfig] = useState(null);
  const [isLoadingConfig, setIsLoadingConfig] = useState(false);
  const [configError, setConfigError] = useState(null);

  // ── Conversations ────────────────────────────────────────────────────────
  const [conversations, setConversations] = useState([]);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [conversationsError, setConversationsError] = useState(null);

  // ── Active conversation ──────────────────────────────────────────────────
  const [activeConversationId, setActiveConversationId] = useState(null);

  // ── Send message ─────────────────────────────────────────────────────────
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [sendMessageError, setSendMessageError] = useState(null);

  const registrationStarted = useRef(false);

  // ── API calls ────────────────────────────────────────────────────────────

  /**
   * POST /v1/chatbot/widgets/register
   * The backend responds with widget_token in the body AND sets it as
   * a Set-Cookie header. We manually save it too as a fallback in case
   * the Set-Cookie is not present (e.g. cross-origin without credentials).
   */
  const registerWidget = useCallback(async () => {
    if (!chatbotId || !base) return;
    setIsRegistering(true);
    setRegisterError(null);
    try {
      const res = await fetch(`${base}/chatbot/widgets/register`, {
        method: "POST",
        credentials: "include",               // allow backend to Set-Cookie
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatbot_id: chatbotId }),
      });
      const json = await parseResponse(res);
      if (!res.ok || !json.success) {
        throw new Error(json?.error?.message || `Register failed (${res.status})`);
      }
      const { widget_token, widget_id, expires_at } = json.data;

      // Fallback: manually persist the token cookie in case Set-Cookie was
      // blocked (e.g. SameSite restrictions on cross-origin requests).
      saveWidgetToken(widget_token, expires_at);

      setWidgetId(widget_id);
      setIsReady(true);
    } catch (err) {
      setRegisterError(err.message);
      setIsReady(false);
    } finally {
      setIsRegistering(false);
    }
  }, [base, chatbotId]);

  /**
   * GET /v1/chatbot/widgets/{chatbot_id}/verify
   * credentials:'include' makes the browser send the widget_token cookie
   * automatically — no manual header needed.
   */
  const verifyWidget = useCallback(async () => {
    if (!chatbotId || !base) return;
    setIsRegistering(true);
    setRegisterError(null);
    try {
      const res = await fetch(`${base}/chatbot/widgets/${chatbotId}/verify`, {
        credentials: "include",               // browser sends widget_token cookie
      });

      if (res.ok) {
        const json = await parseResponse(res);
        if (json.success) {
          const { is_valid, widget_id } = json.data;
          if (is_valid) {
            setWidgetId(widget_id ?? null);
            setIsReady(true);
            return;
          } else {
            // Server says token is invalid — clear cookie and re-register
            clearWidgetToken();
            await registerWidget();
            return;
          }
        }
      }

      // Non-OK or unexpected response — optimistically keep token and render.
      // This avoids wiping a valid token on network hiccups.
      console.warn("[useWidgetApi] verify non-OK, keeping token optimistically");
      setIsReady(true);
    } catch (err) {
      console.warn("[useWidgetApi] verify network error, keeping token:", err.message);
      setIsReady(true);
    } finally {
      setIsRegistering(false);
    }
  }, [base, chatbotId, registerWidget]);

  /**
   * GET /v1/chatbot/widgets/{chatbot_id}/config
   */
  const fetchConfig = useCallback(async () => {
    if (!chatbotId || !base) return null;
    setIsLoadingConfig(true);
    setConfigError(null);
    try {
      const res = await fetch(`${base}/chatbot/widgets/${chatbotId}/config`, {
        credentials: "include",
      });
      const json = await parseResponse(res);
      if (!res.ok || !json.success) {
        throw new Error(json?.error?.message || `Config fetch failed (${res.status})`);
      }
      setConfig(json.data);
      return json.data;
    } catch (err) {
      setConfigError(err.message);
      return null;
    } finally {
      setIsLoadingConfig(false);
    }
  }, [base, chatbotId]);

  /**
   * GET /v1/chatbot/widgets/conversations?chatbot_id=...
   * Browser sends widget_token cookie via credentials:'include'.
   */
  const fetchConversations = useCallback(async () => {
    if (!chatbotId || !base) return;
    setIsLoadingConversations(true);
    setConversationsError(null);
    try {
      const url = `${base}/chatbot/widgets/conversations?chatbot_id=${encodeURIComponent(chatbotId)}`;
      const res = await fetch(url, {
        credentials: "include",               // sends widget_token cookie
      });
      const json = await parseResponse(res);
      if (!res.ok || !json.success) {
        throw new Error(json?.error?.message || `Conversations fetch failed (${res.status})`);
      }
      setConversations(json.data?.conversations ?? []);
    } catch (err) {
      setConversationsError(err.message);
    } finally {
      setIsLoadingConversations(false);
    }
  }, [base, chatbotId]);

  /**
   * POST /v1/chatbot/widgets/conversation/start
   */
  const startConversation = useCallback(async () => {
    if (!chatbotId || !base) return null;
    try {
      const res = await fetch(`${base}/chatbot/widgets/conversation/start`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatbot_id: chatbotId }),
      });
      const json = await parseResponse(res);
      if (!res.ok || !json.success) {
        throw new Error(json?.error?.message || `Start conversation failed (${res.status})`);
      }
      const { conversation_id } = json.data;
      setActiveConversationId(conversation_id);
      return conversation_id;
    } catch (err) {
      console.error("[useWidgetApi] startConversation:", err.message);
      return null;
    }
  }, [base, chatbotId]);

  /**
   * POST /v1/chatbot/widgets/message/send
   */
  const sendMessage = useCallback(async ({ conversationId, message }) => {
    if (!chatbotId || !base || !conversationId || !message) return null;
    setIsSendingMessage(true);
    setSendMessageError(null);
    try {
      const res = await fetch(`${base}/chatbot/widgets/message/send`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatbot_id: chatbotId,
          conversation_id: conversationId,
          message,
        }),
      });
      const json = await parseResponse(res);
      if (!res.ok || !json.success) {
        throw new Error(json?.error?.message || `Send message failed (${res.status})`);
      }
      return json.data; // { message_id, status }
    } catch (err) {
      setSendMessageError(err.message);
      return null;
    } finally {
      setIsSendingMessage(false);
    }
  }, [base, chatbotId]);

  // ── Boot sequence ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!chatbotId || !base) return;
    if (registrationStarted.current) return;
    registrationStarted.current = true;

    const existingToken = getWidgetToken();   // reads document.cookie "widget_token"
    console.log("[useWidgetApi] boot —", existingToken ? "Flow 2: verify" : "Flow 1: register");

    if (existingToken) {
      verifyWidget();    // browser sends cookie automatically via credentials:'include'
    } else {
      registerWidget();  // backend will Set-Cookie: widget_token
    }
  }, [chatbotId, base]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Return ───────────────────────────────────────────────────────────────
  return {
    widgetId,
    isRegistering,
    registerError,
    isReady,

    config,
    isLoadingConfig,
    configError,
    fetchConfig,

    conversations,
    isLoadingConversations,
    conversationsError,
    fetchConversations,

    activeConversationId,
    setActiveConversationId,
    startConversation,

    isSendingMessage,
    sendMessageError,
    sendMessage,
  };
}
