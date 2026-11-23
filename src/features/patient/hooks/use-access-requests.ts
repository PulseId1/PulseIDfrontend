"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { AccessRequestItem } from "@/lib/api/types";
import { PatientService } from "@/lib/api/patient-service";
import { RequestsService } from "@/lib/api/requests-service";
import { DemoService } from "@/lib/demo/demo-service";

export type ModalType = "approve" | "reject" | "revoke" | null;

export function useAccessRequests() {
  const { isDemo } = useAuth();
  const [requests, setRequests] = useState<AccessRequestItem[]>(() =>
    PatientService.getAccessRequests()
  );
  const [selectedRequest, setSelectedRequest] = useState<AccessRequestItem | null>(null);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isDemo) {
      const timer = setTimeout(() => {
        setRequests(DemoService.getAccessRequests());
      }, 0);
      return () => clearTimeout(timer);
    }

    async function loadLiveRequests() {
      try {
        const res = await RequestsService.getAll(1, 50);
        if (res.result && res.result.length > 0) {
          const mapped: AccessRequestItem[] = res.result.map((item) => ({
            id: String(item.id || Math.random()),
            requestId: `REQ-${item.id || "001"}`,
            doctorName: `Doctor ID #${item.doctorId || "Consultant"}`,
            doctorSpecialty: "Clinical Specialist",
            hospitalClinic: "PulseID Healthcare Network",
            avatarUrl: "/assets/doctor/access-requests/imgPatientAvatar.png",
            status: item.statusId === 2 ? "approved" : item.statusId === 3 ? "rejected" : "pending",
            requestedDate: item.date ? new Date(item.date).toLocaleDateString() : "Recent",
            reasonForAccess: item.note || "Clinical evaluation and treatment plan",
            permissions: [
              { category: "Medical Records", details: "All clinical notes and telemetry", recordsCount: 1 },
            ],
            viewOnly: true,
            expiresText: "30 days",
          }));
          setRequests(mapped);
        }
      } catch {
        // Safe fallback
      }
    }
    loadLiveRequests();
  }, [isDemo]);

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

  const handleConfirmAction = () => {
    if (!selectedRequest || !modalType) return;

    if (isDemo) {
      const updated = DemoService.respondToAccessRequest(
        selectedRequest.id,
        modalType === "approve" ? "approve" : "reject"
      );
      setRequests(updated);
      setActionNotice(
        `Request from ${selectedRequest.doctorName} marked as ${
          modalType === "approve" ? "Approved" : modalType === "reject" ? "Rejected" : "Revoked"
        }.`
      );
      closeModal();
      setTimeout(() => setActionNotice(null), 6000);
      return;
    }

    const newStatus =
      modalType === "approve" ? "approved" : modalType === "reject" ? "rejected" : "revoked";
    
    // Dispatch to live backend if numeric ID
    const reqNum = Number(selectedRequest.id);
    if (!isNaN(reqNum) && reqNum > 0) {
      RequestsService.setRequestStatus(reqNum, modalType === "approve" ? 2 : 3);
    }

    const updated = PatientService.updateAccessRequestStatus(selectedRequest.id, newStatus);
    setRequests(updated);
    setActionNotice(`Request from ${selectedRequest.doctorName} marked as ${newStatus}.`);
    closeModal();
    setTimeout(() => setActionNotice(null), 6000);
  };

  return {
    requests,
    pendingList,
    activeList,
    historyList,
    selectedRequest,
    modalType,
    actionNotice,
    openModal,
    closeModal,
    handleConfirmAction,
  };
}
