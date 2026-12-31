"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, History, MessageSquarePlus, Pencil, Trash2, X } from "lucide-react";
import { AiOcrService, type ChatSessionSummaryDto } from "@/lib/api";
import type { AiChatEntry } from "../types";
import { mapBackendStatusToSafetyState } from "./ai-shared-ui";

interface AiSessionsBarProps {
  isDemo: boolean;
  patientId?: string;
  activeSessionId: number | null;
  refreshTrigger: number;
  onSelectSession: (sessionId: number, messages: AiChatEntry[]) => void;
  onNewSession: () => void;
}

export function AiSessionsBar({
  isDemo,
  patientId,
  activeSessionId,
  refreshTrigger,
  onSelectSession,
  onNewSession,
}: AiSessionsBarProps) {
  const [sessions, setSessions] = useState<ChatSessionSummaryDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    if (isDemo) return;
    setLoading(true);
    setError(null);
    const res = await AiOcrService.getSessions(10, patientId);
    setLoading(false);
    if (res.success && res.data?.sessions) {
      setSessions(res.data.sessions);
    } else if (!res.success && res.statusCode !== 401) {
      setError(res.error || "Unable to load chat history.");
    }
  }, [isDemo, patientId]);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions, refreshTrigger]);

  if (isDemo) return null;

  const handleOpen = async (id: number) => {
    setError(null);
    const res = await AiOcrService.getSessionMessages(id);
    if (!res.success || !res.data) {
      setError(res.error || "Failed to load session messages.");
      return;
    }
    const mapped: AiChatEntry[] = (res.data.messages ?? []).map((m) => ({
      id: `hist-${m.id}`,
      sender: m.role === "user" ? "user" : "assistant",
      text: m.content || "",
      time: m.createDate ? new Date(m.createDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
      safetyState: m.role === "assistant" && m.status ? mapBackendStatusToSafetyState(m.status) : undefined,
    }));
    onSelectSession(id, mapped);
  };

  const handleRename = async (id: number) => {
    const trimmed = editTitle.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    const res = await AiOcrService.renameSession(id, trimmed);
    if (res.success) {
      setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, title: trimmed } : s)));
      setEditingId(null);
    } else {
      setError(res.error || "Failed to rename session.");
    }
  };

  const handleDelete = async (id: number) => {
    const res = await AiOcrService.deleteSession(id);
    if (res.success) {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (activeSessionId === id) {
        onNewSession();
      }
    } else {
      setError(res.error || "Failed to delete session.");
    }
  };

  return (
    <div className="rounded-[12px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-[#f8fafc] dark:bg-[#08152b] p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#02307d] dark:text-[#38bdf8]">
          <History className="size-3.5" />
          <span>Saved AI Sessions ({sessions.length})</span>
        </div>
        <button
          type="button"
          onClick={onNewSession}
          className="inline-flex items-center gap-1 rounded-[6px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] px-2.5 py-1 text-[11px] font-bold text-[#02307d] dark:text-[#e2e8f0] hover:bg-[#eff6ff] dark:hover:bg-[#16233b]"
        >
          <MessageSquarePlus className="size-3" />
          New Chat
        </button>
      </div>

      {error && (
        <p className="text-[11px] text-[#dc2626] dark:text-[#fca5a5]">{error}</p>
      )}

      {loading && sessions.length === 0 ? (
        <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">Loading history...</p>
      ) : sessions.length === 0 ? (
        <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
          No previous sessions yet. Your conversation will be saved automatically.
        </p>
      ) : (
        <div className="flex flex-wrap gap-1.5 max-h-[96px] overflow-y-auto">
          {sessions.map((s) => {
            const isActive = s.id === activeSessionId;
            if (editingId === s.id) {
              return (
                <div
                  key={s.id}
                  className="inline-flex items-center gap-1 rounded-[8px] border border-[#0284c7] bg-white dark:bg-[#0d1b33] px-2 py-1"
                >
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void handleRename(s.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    className="w-[140px] bg-transparent text-[11px] text-[#0f172a] dark:text-white focus:outline-none"
                    autoFocus
                  />
                  <button type="button" onClick={() => void handleRename(s.id)} aria-label="Save title">
                    <Check className="size-3 text-[#059669]" />
                  </button>
                  <button type="button" onClick={() => setEditingId(null)} aria-label="Cancel rename">
                    <X className="size-3 text-[#64748b]" />
                  </button>
                </div>
              );
            }
            return (
              <div
                key={s.id}
                className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? "border-[#0284c7] bg-[#eff6ff] dark:bg-[#08223a] text-[#02307d] dark:text-[#38bdf8]"
                    : "border-[#cbd5e1] dark:border-[#334155] bg-white dark:bg-[#0d1b33] text-[#334155] dark:text-[#cbd5e1]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => void handleOpen(s.id)}
                  className="max-w-[160px] truncate text-start"
                  title={s.title || `Session #${s.id}`}
                >
                  {s.title || `Session #${s.id}`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(s.id);
                    setEditTitle(s.title || `Session #${s.id}`);
                  }}
                  aria-label="Rename session"
                  className="opacity-65 hover:opacity-100"
                >
                  <Pencil className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(s.id)}
                  aria-label="Delete session"
                  className="opacity-65 hover:opacity-100 hover:text-[#dc2626]"
                >
                  <Trash2 className="size-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
