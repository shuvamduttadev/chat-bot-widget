import { useState, useRef, useCallback, useMemo } from "react";
import { createSessionId, emitWidgetEvent, copyText } from "../utils/chatHelpers";

export function useChat({
  config,
  endpointBase,
  streamUrl,
  activeSessionId,
  rememberSession,
  greetingMessage,
}) {
  const [messages, setMessages] = useState(() => [greetingMessage]);
  const [isLoading, setIsLoading] = useState(false);
  
  const pendingIdRef = useRef(null);
  const abortRef = useRef(null); // AbortController for fetch stream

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
    abortRef.current?.abort();
    abortRef.current = null;
    const pid = pendingIdRef.current;
    if (pid) {
      setMessages((prev) =>
        prev.map((m) => m.id === pid ? { ...m, streaming: false } : m)
      );
      pendingIdRef.current = null;
    }
    setIsLoading(false);
  }, []);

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

    const sid = activeSessionId || createSessionId();
    if (!activeSessionId) rememberSession(sid);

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

    const fd = new FormData();
    fd.append("message", text || "Please review the attached files and respond.");
    fd.append("session_id", sid);
    if (config.appId) fd.append("app_id", config.appId);
    filesToSend.forEach((item) => fd.append("files", item.file, item.name));

    const controller = new AbortController();
    abortRef.current = controller;
    let buffer = "";

    try {
      const res = await fetch(streamUrl, {
        method: "POST",
        body: fd,
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`Server error ${res.status}: ${await res.text()}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop(); 

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (raw === "[DONE]") {
            setMessages((prev) =>
              prev.map((m) => m.id === assistantId ? { ...m, streaming: false } : m)
            );
            stopStream();
            return;
          }

          let payload;
          try { payload = JSON.parse(raw); } catch (_) { continue; }

          if (payload.type === "status") {
            if (payload.session_id && typeof payload.session_id === "string") {
              rememberSession(payload.session_id);
            }
            if (payload.files?.length && pendingFileId) {
              const confirmedFiles = payload.files.map((f, i) => ({
                ...f,
                previewUrl: filesToSend[i]?.previewUrl || "",
              }));
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === pendingFileId
                    ? { ...m, files: confirmedFiles, pending: false }
                    : m
                )
              );
            }
          } else if (payload.type === "delta" && payload.delta) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, text: m.text + payload.delta }
                  : m
              )
            );
          } else if (payload.type === "error") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, text: `Error: ${payload.message || "Something went wrong"}`, streaming: false }
                  : m
              )
            );
            stopStream();
            return;
          }
        }
      }
    } catch (err) {
      if (err.name === "AbortError") return; 
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, text: `Connection error: ${err.message}`, streaming: false }
            : m
        )
      );
    } finally {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId && m.streaming ? { ...m, streaming: false } : m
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
