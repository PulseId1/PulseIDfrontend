"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlarmClock,
  Bell,
  BellOff,
  CheckCircle2,
  Clock,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";
import { useAuth } from "@/lib/auth/auth-context";
import {
  MedicationRemindersService,
  type MedicationReminderResponse,
} from "@/lib/api";

const DEMO_REMINDERS: MedicationReminderResponse[] = [
  {
    id: 1,
    patientId: "demo-patient",
    medicationName: "Marevan 5 mg (Warfarin)",
    dosage: "1 tablet after dinner",
    reminderTime: "21:00",
    daysOfWeek: "daily",
    timezoneOffsetMinutes: 120,
    isEnabled: true,
    notes: "Maintain consistent Vitamin K intake",
  },
  {
    id: 2,
    patientId: "demo-patient",
    medicationName: "Metformin 500 mg",
    dosage: "1 tablet with breakfast",
    reminderTime: "08:30",
    daysOfWeek: "daily",
    timezoneOffsetMinutes: 120,
    isEnabled: true,
    notes: "Take with food",
  },
];

export function MedicationRemindersPanel() {
  const { isDemo, userId } = useAuth();
  const [reminders, setReminders] = useState<MedicationReminderResponse[]>(() =>
    isDemo ? DEMO_REMINDERS : []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [medName, setMedName] = useState("");
  const [dosage, setDosage] = useState("");
  const [reminderTime, setReminderTime] = useState("09:00");
  const [daysOfWeek, setDaysOfWeek] = useState("daily");
  const [notes, setNotes] = useState("");
  const [creating, setCreating] = useState(false);

  const loadReminders = useCallback(async () => {
    if (isDemo) {
      setReminders(DEMO_REMINDERS);
      return;
    }
    setLoading(true);
    setError(null);
    const res = await MedicationRemindersService.getAll(userId ?? undefined);
    setLoading(false);
    if (res.success && res.data) {
      setReminders(res.data);
    } else {
      setError(res.error || "Failed to load medication reminders.");
    }
  }, [isDemo, userId]);

  useEffect(() => {
    void loadReminders();
  }, [loadReminders]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = medName.trim();
    if (!cleanedName || !reminderTime.trim()) return;

    const tzOffset = -new Date().getTimezoneOffset();
    if (isDemo) {
      setReminders((prev) => [
        ...prev,
        {
          id: Date.now(),
          patientId: "demo-patient",
          medicationName: cleanedName,
          dosage: dosage.trim() || null,
          reminderTime: reminderTime.trim(),
          daysOfWeek: daysOfWeek.trim() || "daily",
          timezoneOffsetMinutes: tzOffset,
          isEnabled: true,
          notes: notes.trim() || null,
        },
      ]);
      setMedName("");
      setDosage("");
      setNotes("");
      return;
    }

    setCreating(true);
    setError(null);
    const res = await MedicationRemindersService.create({
      patientId: userId ?? undefined,
      medicationName: cleanedName,
      dosage: dosage.trim() || undefined,
      reminderTime: reminderTime.trim(),
      daysOfWeek: daysOfWeek.trim() || "daily",
      timezoneOffsetMinutes: tzOffset,
      isEnabled: true,
      notes: notes.trim() || undefined,
    });
    setCreating(false);
    if (res.success && res.data) {
      setReminders((prev) => [...prev, res.data!]);
      setMedName("");
      setDosage("");
      setNotes("");
    } else {
      setError(res.error || "Failed to create reminder.");
    }
  };

  const handleMarkTaken = async (id: number) => {
    if (isDemo) {
      setReminders((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, lastTakenAtUtc: new Date().toISOString(), snoozedUntilUtc: null }
            : r
        )
      );
      return;
    }
    setBusyId(id);
    const res = await MedicationRemindersService.markTaken(id);
    setBusyId(null);
    if (res.success && res.data) {
      setReminders((prev) => prev.map((r) => (r.id === id ? res.data! : r)));
    } else {
      setError(res.error || "Failed to mark dose taken.");
    }
  };

  const handleSnooze = async (id: number, minutes = 15) => {
    if (isDemo) {
      setReminders((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, snoozedUntilUtc: new Date(Date.now() + minutes * 60000).toISOString() }
            : r
        )
      );
      return;
    }
    setBusyId(id);
    const res = await MedicationRemindersService.snooze(id, minutes);
    setBusyId(null);
    if (res.success && res.data) {
      setReminders((prev) => prev.map((r) => (r.id === id ? res.data! : r)));
    } else {
      setError(res.error || "Failed to snooze reminder.");
    }
  };

  const handleToggle = async (id: number, enabled: boolean) => {
    if (isDemo) {
      setReminders((prev) =>
        prev.map((r) => (r.id === id ? { ...r, isEnabled: enabled } : r))
      );
      return;
    }
    setBusyId(id);
    const res = await MedicationRemindersService.toggle(id, enabled);
    setBusyId(null);
    if (res.success && res.data) {
      setReminders((prev) => prev.map((r) => (r.id === id ? res.data! : r)));
    } else {
      setError(res.error || "Failed to update reminder status.");
    }
  };

  const handleDelete = async (id: number) => {
    if (isDemo) {
      setReminders((prev) => prev.filter((r) => r.id !== id));
      return;
    }
    setBusyId(id);
    const res = await MedicationRemindersService.remove(id);
    setBusyId(null);
    if (res.success) {
      setReminders((prev) => prev.filter((r) => r.id !== id));
    } else {
      setError(res.error || "Failed to delete reminder.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#01091e] text-[#0f172a] dark:text-[#e2e8f0] transition-colors">
      <Header role="patient" />

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-[12px] font-semibold text-[#0284c7] dark:text-[#38bdf8]">
              Home / Medications / Dose Reminders
            </p>
            <h1 className="font-heading text-[26px] sm:text-[32px] font-bold text-[#02307d] dark:text-white leading-tight">
              Medication Dose Reminders
            </h1>
            <p className="text-[13px] text-[#475569] dark:text-[#94a3b8]">
              Schedule daily medication alerts synced with your PulseID medical record and notifications.
            </p>
          </div>
          <Link
            href="/patient/ai"
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#0284c7] hover:bg-[#0369a1] px-4 py-2 text-[12px] font-bold text-white w-fit"
          >
            <Sparkles className="size-3.5" />
            AI &amp; OCR Companion
          </Link>
        </div>

        {error && (
          <div className="rounded-[12px] border border-[#fca5a5] dark:border-[#7f1d1d] bg-[#fef2f2] dark:bg-[#2a1215] px-4 py-3 text-[13px] font-semibold text-[#b91c1c] dark:text-[#fca5a5]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Create Reminder Form */}
          <form
            onSubmit={handleCreate}
            className="lg:col-span-5 rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-3.5"
          >
            <div className="flex items-center gap-2">
              <Plus className="size-5 text-[#0284c7] dark:text-[#38bdf8]" />
              <h2 className="text-[16px] font-bold text-[#0f172a] dark:text-white">
                Add New Reminder
              </h2>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-[#334155] dark:text-[#cbd5e1]">
                Medication Name *
              </label>
              <input
                type="text"
                required
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="e.g., Metformin 500 mg"
                className="rounded-[8px] border border-[#cbd5e1] dark:border-[#334155] bg-[#f8fafc] dark:bg-[#08152b] px-3 py-2 text-[13px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-[#334155] dark:text-[#cbd5e1]">
                  Time (24h) *
                </label>
                <input
                  type="time"
                  required
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="rounded-[8px] border border-[#cbd5e1] dark:border-[#334155] bg-[#f8fafc] dark:bg-[#08152b] px-3 py-2 text-[13px]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-[#334155] dark:text-[#cbd5e1]">
                  Schedule
                </label>
                <select
                  value={daysOfWeek}
                  onChange={(e) => setDaysOfWeek(e.target.value)}
                  className="rounded-[8px] border border-[#cbd5e1] dark:border-[#334155] bg-[#f8fafc] dark:bg-[#08152b] px-3 py-2 text-[13px]"
                >
                  <option value="daily">Daily</option>
                  <option value="Mon,Wed,Fri">Mon / Wed / Fri</option>
                  <option value="Sat,Mon,Wed">Sat / Mon / Wed</option>
                  <option value="Sun,Tue,Thu">Sun / Tue / Thu</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-[#334155] dark:text-[#cbd5e1]">
                Dosage
              </label>
              <input
                type="text"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="e.g., 1 tablet after meal"
                className="rounded-[8px] border border-[#cbd5e1] dark:border-[#334155] bg-[#f8fafc] dark:bg-[#08152b] px-3 py-2 text-[13px]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-[#334155] dark:text-[#cbd5e1]">
                Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional instructions"
                className="rounded-[8px] border border-[#cbd5e1] dark:border-[#334155] bg-[#f8fafc] dark:bg-[#08152b] px-3 py-2 text-[13px]"
              />
            </div>

            <button
              type="submit"
              disabled={creating || !medName.trim()}
              className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-[8px] bg-[#02307d] dark:bg-[#0284c7] hover:opacity-90 px-4 py-2.5 text-[13px] font-bold text-white disabled:opacity-50"
            >
              <Bell className="size-4" />
              {creating ? "Saving..." : "Save Reminder"}
            </button>
          </form>

          {/* Active Reminders List */}
          <section className="lg:col-span-7 rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlarmClock className="size-5 text-[#0284c7] dark:text-[#38bdf8]" />
                <h2 className="text-[16px] font-bold text-[#0f172a] dark:text-white">
                  Scheduled Reminders ({reminders.length})
                </h2>
              </div>
              {isDemo && (
                <span className="rounded-full bg-[#eff6ff] dark:bg-[#08223a] border border-[#bfdbfe] dark:border-[#1e3a5f] px-2.5 py-0.5 text-[11px] font-bold text-[#02307d] dark:text-[#38bdf8]">
                  Demo Preview
                </span>
              )}
            </div>

            {loading ? (
              <p className="text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                Loading reminders...
              </p>
            ) : reminders.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[#cbd5e1] dark:border-[#334155] p-6 text-center text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                No medication reminders yet. Add your first schedule on the left.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {reminders.map((r) => {
                  const isBusy = busyId === r.id;
                  return (
                    <div
                      key={r.id}
                      className={`rounded-[12px] border p-4 flex flex-col gap-2.5 ${
                        r.isEnabled
                          ? "border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#f8fafc] dark:bg-[#08152b]"
                          : "border-[#e2e8f0] dark:border-[#334155] bg-[#f1f5f9] dark:bg-[#0a1324] opacity-75"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[15px] font-bold text-[#0f172a] dark:text-white">
                            {r.medicationName}
                          </p>
                          {r.dosage && (
                            <p className="text-[12px] text-[#475569] dark:text-[#94a3b8]">
                              {r.dosage}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#02307d] dark:bg-[#0284c7] px-3 py-1 text-[12px] font-bold text-white">
                            <Clock className="size-3.5" />
                            {r.reminderTime || "09:00"}
                          </span>
                          <span className="rounded-full border border-[#cbd5e1] dark:border-[#334155] px-2.5 py-0.5 text-[11px] font-semibold">
                            {r.daysOfWeek || "daily"}
                          </span>
                        </div>
                      </div>

                      {r.notes && (
                        <p className="text-[12px] text-[#475569] dark:text-[#94a3b8]">
                          {r.notes}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#475569] dark:text-[#94a3b8]">
                        {r.lastTakenAtUtc && (
                          <span className="text-[#059669] dark:text-[#34d399] font-semibold">
                            Taken: {new Date(r.lastTakenAtUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        )}
                        {r.snoozedUntilUtc && (
                          <span className="text-[#b45309] dark:text-[#fcd34d] font-semibold">
                            Snoozed until {new Date(r.snoozedUntilUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleMarkTaken(r.id)}
                          className="inline-flex items-center gap-1 rounded-[6px] bg-[#059669] hover:bg-[#047857] px-2.5 py-1 text-[11px] font-bold text-white disabled:opacity-50"
                        >
                          <CheckCircle2 className="size-3" />
                          Mark Taken
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleSnooze(r.id, 15)}
                          className="inline-flex items-center gap-1 rounded-[6px] border border-[#fcd34d] dark:border-[#92400e] bg-[#fffbeb] dark:bg-[#2a1d08] px-2.5 py-1 text-[11px] font-bold text-[#b45309] dark:text-[#fcd34d] disabled:opacity-50"
                        >
                          <Clock className="size-3" />
                          Snooze 15m
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggle(r.id, !r.isEnabled)}
                          className="inline-flex items-center gap-1 rounded-[6px] border border-[#cbd5e1] dark:border-[#334155] bg-white dark:bg-[#0d1b33] px-2.5 py-1 text-[11px] font-bold text-[#334155] dark:text-[#cbd5e1] disabled:opacity-50"
                        >
                          {r.isEnabled ? <BellOff className="size-3" /> : <Bell className="size-3" />}
                          {r.isEnabled ? "Pause" : "Resume"}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDelete(r.id)}
                          className="ms-auto inline-flex items-center gap-1 rounded-[6px] border border-[#fca5a5] dark:border-[#7f1d1d] px-2.5 py-1 text-[11px] font-bold text-[#dc2626] dark:text-[#fca5a5] hover:bg-[#fef2f2] dark:hover:bg-[#2a1215] disabled:opacity-50"
                        >
                          <Trash2 className="size-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
