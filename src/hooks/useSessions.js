import { useState, useCallback } from "react";
import {
  loadStoredSessions,
  saveStoredSessions,
  loadActiveSessionId,
  saveActiveSessionId,
  createSessionId,
} from "../utils/chatHelpers";

export function useSessions() {
  const [sessions, setSessions] = useState(() => loadStoredSessions());
  const [activeSessionId, setActiveSessionId] = useState(() => loadActiveSessionId());

  const rememberSession = useCallback((id) => {
    if (!id) return;
    setSessions((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)];
      saveStoredSessions(next);
      return next;
    });
    setActiveSessionId(id);
    saveActiveSessionId(id);
  }, []);

  const forgetSession = useCallback((id) => {
    setSessions((prev) => {
      const next = prev.filter((x) => x !== id);
      saveStoredSessions(next);
      return next;
    });
    setActiveSessionId((curr) => {
      if (curr !== id) return curr;
      saveActiveSessionId("");
      return "";
    });
  }, []);

  const refreshSessions = useCallback(() => {
    setSessions(loadStoredSessions());
  }, []);

  const clearSessions = useCallback(() => {
      setSessions([]);
      setActiveSessionId("");
      saveStoredSessions([]);
      saveActiveSessionId("");
  }, []);

  return {
    sessions,
    activeSessionId,
    rememberSession,
    forgetSession,
    refreshSessions,
    clearSessions,
  };
}
