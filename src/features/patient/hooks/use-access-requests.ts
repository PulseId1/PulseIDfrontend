"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { AccessRequestItem } from "@/lib/api/types";
import { PatientService } from "@/lib/api/patient-service";
import { RequestsService } from "@/lib/api/requests-service";
import { DemoService } from "@/lib/demo/demo-service";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, interpolate } from "@/lib/i18n/formatters";

export type ModalType = "approve" | "reject" | "revoke" | null;

export function useAccessRequests() {
  const { isDemo, userId } = useAuth();
  const { language, dict } = useLanguage();
  const [requests, setRequests] = useState<AccessRequestItem[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<AccessRequestItem | null>(null);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setActionError(null);
    setSelectedRequest(null);
    setModalType(null);
    setRequests([]);
  }

  useEffect(() => {
    if (isDemo) {
      const timer = setTimeout(() => {
        setRequests(DemoService.getAccessRequests());
      }, 0);
      return () => clearTimeout(timer);
    }

    let cancelled = false;

    async function loadLiveRequests() {
      if (!userId) {
        return;
      }

      try {
        // Prefer Swagger v2 Patient/GetPatientsRequetsAll; fall back to Requests/GetAll?PatientId=...
        let rawItems: Array<{
          id?: number;
          doctorId?: string | null;
          doctorName?: string | null;
          statusId?: number | null;
          date?: string | null;
          note?: string | null;
        }> = [];

        try {
          const patientReqs = await PatientService.getPatientRequestsAll(userId);
          if (Array.isArray(patientReqs)) {
            rawItems = patientReqs as typeof rawItems;
          }
        } catch {
          const res = await RequestsService.getAll(1, 50, userId);
          rawItems = res.result || [];
        }

        if (cancelled) return;

        const mapped: AccessRequestItem[] = rawItems.map((item) => ({
          id: String(item.id ?? Math.random()),
          requestId: `REQ-${item.id ?? "001"}`,
          doctorName: item.doctorName || `Doctor #${(item.doctorId || "Consultant").slice(0, 8)}`,
          doctorSpecialty: "Clinical Specialist",
          hospitalClinic: "PulseID Healthcare Network",
          avatarUrl: "/assets/doctor/access-requests/imgPatientAvatar.png",
          status:
            item.statusId === 2
              ? "approved"
              : item.statusId === 3
              ? "rejected"
              : "pending",
          requestedDate: item.date ? formatDate(item.date, language) : dict.patient.messages.Recent,
          reasonForAccess: item.note || "Clinical evaluation and treatment plan",
          permissions: [
            { category: "Medical Records", details: "Requested clinical scope", recordsCount: 1 },
          ],
          viewOnly: true,
          expiresText: "30 days",
        }));
        setRequests(mapped);
      } catch (err) {
        if (!cancelled) {
          setActionError(
            err instanceof Error ? err.message : dict.patient.messages["Failed to load patient access requests."]
          );
          setRequests([]);
        }
      }
    }

    loadLiveRequests();
    return () => {
      cancelled = true;
    };
  }, [dict.patient.messages, isDemo, language, userId]);

  const pendingList = requests.filter((r) => r.status === "pending");
  const activeList = requests.filter((r) => r.status === "approved");
  const historyList = requests.filter((r) => r.status === "rejected" || r.status === "revoked");

  const openModal = (req: AccessRequestItem, type: ModalType) => {
    setSelectedRequest(req);
    setModalType(type);
  };

  const closeModal = () => {
    setSelectedRequest(null);
    setModalType(null);
  };

  const handleConfirmAction = async () => {
    if (!selectedRequest || !modalType) return;
    setActionError(null);

    if (isDemo) {
      const updated = DemoService.respondToAccessRequest(
        selectedRequest.id,
        modalType === "approve" ? "approve" : "reject"
      );
      setRequests(updated);
      const noticeStatus =
        modalType === "approve"
          ? dict.patient.messages.Approved
          : modalType === "reject"
            ? dict.patient.messages.Rejected
            : dict.patient.messages.Revoked;
      setActionNotice(
        interpolate(dict.patient.messages["Request from {doctor} marked as {status}."], {
          doctor: selectedRequest.doctorName,
          status: noticeStatus,
        })
      );
      closeModal();
      setTimeout(() => setActionNotice(null), 6000);
      return;
    }

    const newStatus =
      modalType === "approve" ? "approved" : modalType === "reject" ? "rejected" : "revoked";
    const statusId = modalType === "approve" ? 2 : 3;
    const reqNum = Number(selectedRequest.id);

    if (isNaN(reqNum) || reqNum <= 0) {
      setActionError("Invalid request identifier; cannot update backend consent status.");
      closeModal();
      return;
    }

    try {
      const ok = await RequestsService.setRequestStatus(reqNum, statusId);
      if (!ok) {
        setActionError("Backend rejected the consent status update.");
        closeModal();
        return;
      }
      setRequests((prev) =>
        prev.map((r) => (r.id === selectedRequest.id ? { ...r, status: newStatus } : r))
      );
      const noticeStatus =
        modalType === "approve"
          ? dict.patient.messages.Approved
          : modalType === "reject"
            ? dict.patient.messages.Rejected
            : dict.patient.messages.Revoked;
      setActionNotice(
        interpolate(dict.patient.messages["Request from {doctor} marked as {status}."], {
          doctor: selectedRequest.doctorName,
          status: noticeStatus,
        })
      );
      closeModal();
      setTimeout(() => setActionNotice(null), 6000);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to submit consent decision to backend."
      );
      closeModal();
    }
  };

  return {
    requests,
    pendingList,
    activeList,
    historyList,
    selectedRequest,
    modalType,
    actionNotice,
    actionError,
    openModal,
    closeModal,
    handleConfirmAction,
  };
}
