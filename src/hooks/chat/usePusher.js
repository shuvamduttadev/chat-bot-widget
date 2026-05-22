import Pusher from "pusher-js";
import { useEffect, useRef, useState, useCallback } from "react";
import { getApiBaseUrl } from "../../api/client";
import { PUSHER_STATES } from "../../config/constants";

const PUSHER_KEY = import.meta.env.VITE_PUSHER_APP_KEY;
const PUSHER_CLUSTER = import.meta.env.VITE_PUSHER_CLUSTER || "ap2";
const PUSHER_AUTH_ENDPOINT = import.meta.env.VITE_PUSHER_AUTH_ENDPOINT || '/pusher/auth';

function resolveAuthUrl() {
  if (PUSHER_AUTH_ENDPOINT.startsWith("http")) return PUSHER_AUTH_ENDPOINT;
  const base = getApiBaseUrl();
  if (!base) {
    console.error('[ChatBot] VITE_BASE_ENDPOINT is required for Pusher auth.');
    return '';
  }
  try {
    return new URL(PUSHER_AUTH_ENDPOINT, `${base}/`).toString();
  } catch {
    return `${base}${PUSHER_AUTH_ENDPOINT.startsWith("/") ? "" : "/"}${PUSHER_AUTH_ENDPOINT}`;
  }
}

export function usePusher({ conversationId, onChunk, onDone, onError }) {
  const pusherRef = useRef(null);
  const channelRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionState, setConnectionState] = useState(PUSHER_STATES.IDLE);

  // Initialize Pusher once
  useEffect(() => {
    if (!PUSHER_KEY) {
      console.error("Missing PUSHER_KEY");
      return;
    }

    if (pusherRef.current) return;

    setConnectionState(PUSHER_STATES.CONNECTING);

    const authEndpoint = resolveAuthUrl();

    const pusher = new Pusher(PUSHER_KEY, {
      cluster: PUSHER_CLUSTER,
      forceTLS: true,

      // 🔥 IMPORTANT: Do NOT manually set Content-Type
      authEndpoint,
      authTransport: "ajax",

      // Credentials must be enabled here
      withCredentials: true,
    });

    pusher.connection.bind("connected", () => {
      // console.log("Pusher connected");
      setIsConnected(true);
      setConnectionState(PUSHER_STATES.CONNECTED);
    });

    pusher.connection.bind("disconnected", () => {
      setIsConnected(false);
      setConnectionState(PUSHER_STATES.DISCONNECTED);
    });

    pusher.connection.bind("connecting", () => {
      setConnectionState(PUSHER_STATES.CONNECTING);
    });

    pusher.connection.bind("error", (err) => {
      setConnectionState(PUSHER_STATES.FAILED);
      console.error("Pusher connection error:", err);
    });

    pusherRef.current = pusher;

    return () => {
      pusher.disconnect();
      pusherRef.current = null;
    };
  }, []);

  const latestCallbacks = useRef({ onChunk, onDone, onError });
  
  useEffect(() => {
    latestCallbacks.current = { onChunk, onDone, onError };
  }, [onChunk, onDone, onError]);

  // Subscribe to private channel
  useEffect(() => {
    if (!pusherRef.current || !conversationId) return;

    const channelName = `private-session-${conversationId}`;

    // Cleanup previous channel
    if (channelRef.current) {
      channelRef.current.unbind_all();
      pusherRef.current.unsubscribe(channelRef.current.name);
    }

    const channel = pusherRef.current.subscribe(channelName);
    channelRef.current = channel;

    // 🔐 Subscription error (auth failed etc.)
    channel.bind("pusher:subscription_error", (err) => {
      console.error("Subscription error:", err);
      latestCallbacks.current.onError?.("Subscription failed");
    });

    // Streaming chunk
    channel.bind("message.chunk", (data) => {
      // The backend sends a JSON string or parsed object
      const payload = typeof data === "string" ? JSON.parse(data) : data;
      
      if (payload?.chunk) {
        latestCallbacks.current.onChunk?.(payload.chunk);
      }
      
      if (payload?.is_final) {
        latestCallbacks.current.onDone?.(payload.message_id ?? null);
      }
    });

    // Fallback Done event if the backend sends it separately
    channel.bind("message.done", (data) => {
      const payload = typeof data === "string" ? JSON.parse(data) : data;
      latestCallbacks.current.onDone?.(payload?.message_id ?? null);
    });

    // Error event
    channel.bind("message.error", (data) => {
      const payload = typeof data === "string" ? JSON.parse(data) : data;
      latestCallbacks.current.onError?.(payload?.error || "Streaming error");
    });

    return () => {
      channel.unbind_all();
      pusherRef.current.unsubscribe(channelName);
      channelRef.current = null;
    };
  }, [conversationId]);

  // Manual re-auth if needed
  const refreshAuth = useCallback(() => {
    if (!pusherRef.current) return;
    pusherRef.current.disconnect();
    pusherRef.current.connect();
  }, []);

  return { isConnected, connectionState, refreshAuth };
}