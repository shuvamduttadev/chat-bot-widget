import { useState, useRef, useCallback, useEffect } from "react";
import { createSessionId, emitWidgetEvent, copyText } from "../utils/chatHelpers";
import { usePusher } from "./usePusher";

export function useChat({
  config,
  endpointBase,
  activeSessionId,
  rememberSession,
  greetingMessage,
  widgetApi,
}) {
  const [messages, setMessages] = useState(() => [greetingMessage]);
  const [isLoading, setIsLoading] = useState(false);
  
  const pendingIdRef = useRef(null);

  const extractTurn = useCallback((turn) => {
    const content = Array.isArray(turn?.content) ? turn.content : [];
    const textParts = [];
    const files = [];
    for (const item of content) {
      if (item?.type === "text" && typeof item.text === "string") textParts.push(item.text);
      if (item?.type === "file_ref") {
        files.push({
          name: item.name || "file",
          ext: item.ext || "",
          size: item.size,
          stored: item.stored,
          mime: item.mime,
        });
      }
    }
    return { text: textParts.join("\n").trim(), files };
  }, []);

  const stopStream = useCallback(() => {
    const pid = pendingIdRef.current;
    if (pid) {
      setMessages((prev) =>
        prev.map((m) => m.id === pid ? { ...m, streaming: false } : m)
      );
      pendingIdRef.current = null;
    }
    setIsLoading(false);
  }, []);

  // ── Pusher Real-time Events ───────────────────────────────────────────────
  const { isConnected } = usePusher({
    apiBaseUrl: endpointBase,
    conversationId: activeSessionId,
    onChunk: (delta) => {
      const pid = pendingIdRef.current;
      if (!pid) return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === pid ? { ...m, text: m.text + delta } : m
        )
      );
    },
    onDone: (messageId) => {
      const pid = pendingIdRef.current;
      if (pid) {
        setMessages((prev) =>
          prev.map((m) => m.id === pid ? { ...m, streaming: false } : m)
        );
        pendingIdRef.current = null;
      }
      setIsLoading(false);
    },
    onError: (errorMsg) => {
      const pid = pendingIdRef.current;
      if (pid) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === pid
              ? { ...m, text: `Error: ${errorMsg}`, streaming: false }
              : m
          )
        );
        pendingIdRef.current = null;
      }
      setIsLoading(false);
    },
  });

  const loadConversation = useCallback(async (sessionIdToLoad) => {
    if (!sessionIdToLoad) return;
    stopStream();
    setIsLoading(true);

    try {
      const res = await fetch(`${endpointBase}/api/history/${encodeURIComponent(sessionIdToLoad)}`);
      if (!res.ok) throw new Error(`Failed to load history (${res.status})`);
      const payload = await res.json();
      const turns = Array.isArray(payload?.turns) ? payload.turns : [];
      const mapped = turns.map((t, idx) => {
        const { text, files } = extractTurn(t);
        const role = t?.role === "assistant" ? "assistant" : "user";
        const ts = typeof t?.ts === "number" ? t.ts : idx;
        const id = `${role}-${sessionIdToLoad}-${ts}-${idx}`;
        const msg = { id, role, text, streaming: false };
        if (role === "user" && files.length) msg.files = files;
        return msg;
      }).filter((m) => m.text || (m.role === "user" && m.files?.length));

      setMessages(mapped.length ? mapped : [greetingMessage]);
    } catch (err) {
      setMessages([{
        id: "load-error",
        role: "assistant",
        text: `Error loading conversation: ${err.message}`,
        streaming: false,
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [endpointBase, extractTurn, greetingMessage, stopStream]);

  const setAssistantFeedback = useCallback((messageId, value) => {
    setMessages((prev) => {
      let nextFeedback = value;
      let found = false;
      const next = prev.map((m) => {
        if (m.id !== messageId) return m;
        found = true;
        nextFeedback = m.feedback === value ? null : value;
        return { ...m, feedback: nextFeedback };
      });
      if (found) {
        emitWidgetEvent("aisw:feedback", { session_id: activeSessionId || "", messageId, feedback: nextFeedback });
      }
      return next;
    });
  }, [activeSessionId]);

  const copyAssistantMessage = useCallback((messageId, text) => {
    const trimmed = String(text ?? "").trim();
    if (!trimmed) return;

    copyText(trimmed).then(() => {
      setMessages((prev) => prev.map((m) => (
        m.id === messageId ? { ...m, copied: true } : m
      )));
      emitWidgetEvent("aisw:copy", { session_id: activeSessionId || "", messageId, chars: trimmed.length });
      setTimeout(() => {
        setMessages((prev) => prev.map((m) => (
          m.id === messageId ? { ...m, copied: false } : m
        )));
      }, 1200);
    });
  }, [activeSessionId]);

  const handleSend = async (text, selectedFiles) => {
    const hasFiles = selectedFiles.length > 0;
    if ((!text && !hasFiles) || isLoading) return;

    let sid = activeSessionId;

    // If there is no active session yet, start one via the widgetApi
    if (!sid) {
      sid = await widgetApi?.startConversation?.();
      if (!sid) {
        setMessages((p) => [...p, { id: "sys-err", role: "assistant", text: "Failed to start conversation.", streaming: false }]);
        return;
      }
      rememberSession(sid);
      widgetApi?.setActiveConversationId?.(sid);
    }

    const filesToSend = [...selectedFiles];

    // Show user text bubble
    if (text) {
      setMessages((p) => [...p, {
        id: `user-${Date.now()}`, role: "user", text,
      }]);
    }

    // Show pending file chips immediately
    const pendingFileId = hasFiles ? `files-${Date.now()}` : null;
    if (hasFiles) {
      setMessages((p) => [...p, {
        id: pendingFileId,
        role: "user",
        text: "",
        files: filesToSend.map((f) => ({
          name: f.name,
          ext: f.ext,
          size: f.size,
          previewUrl: f.previewUrl,
          pending: true,
        })),
      }]);
    }

    // Create empty streaming assistant bubble
    const assistantId = `assistant-${Date.now()}`;
    pendingIdRef.current = assistantId;
    setMessages((p) => [...p, {
      id: assistantId, role: "assistant", text: "", streaming: true,
    }]);
    setIsLoading(true);

    try {
      // 1. If we have files, we still need to upload them via a multipart endpoint.
      // (Assuming the backend has a way to upload files to a conversation. If not,
      // and widgetApi.sendMessage only takes text, files are ignored for now.)
      // 
      // For now, we will send the text message via widgetApi.sendMessage.
      // The Pusher hook will automatically listen for chunks on private-session-{sid}.

      const result = await widgetApi.sendMessage({
        conversationId: sid,
        message: text || "Please review the attached files.",
      });

      if (!result) {
        throw new Error("Failed to send message via API.");
      }

      // We don't stop the loading state here because the LLM stream will arrive via Pusher.
      // Pusher's "message-done" event will clear the loading state and streaming flag.

    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, text: `Connection error: ${err.message}`, streaming: false }
            : m
        )
      );
      pendingIdRef.current = null;
      setIsLoading(false);
    }
  };

  return {
    messages,
    setMessages,
    isLoading,
    setIsLoading,
    handleSend,
    stopStream,
    loadConversation,
    setAssistantFeedback,
    copyAssistantMessage,
    pendingIdRef,
  };
}
