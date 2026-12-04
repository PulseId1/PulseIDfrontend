"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileText,
  FlaskConical,
  Lock,
  Scan,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";
import {
  DiagnosesService,
  LabTestsService,
  PrescriptionService,
  RadiologyTestsService,
  RequestsService,
} from "@/lib/api";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, formatDateTime } from "@/lib/i18n/formatters";
import {
  ReadonlyRecordModal,
  type ReadonlyRecordItem,
} from "@/features/patient/components/doctor-view/readonly-record-modal";

export type RecordCategoryKey =
  | "all"
  | "labs"
  | "radiology"
  | "prescriptions"
  | "diagnoses"
  | "otc";

interface LabPanelRecord {
  id: string;
  title: string;
  subtitle: string;
  collectedDate: string;
  sortKey: number;
  doctor: string;
  labName: string;
  status: string;
  markers: Array<{
    name: string;
    result: string;
    reference: string;
    flag: "Normal" | "Borderline" | "Abnormal";
  }>;
}

interface ImagingRecord {
  id: string;
  title: string;
  requestingDoctor: string;
  facility: string;
  radiologist: string;
  examDate: string;
  sortKey: number;
  status: string;
  findings: string;
  attachments: string;
}

interface PrescriptionRecord {
  id: string;
  title: string;
  doctor: string;
  facility: string;
  date: string;
  sortKey: number;
  status: "Current" | "Previous";
  instructions: string;
}

interface DiagnosisRecord {
  id: string;
  title: string;
  doctor: string;
  date: string;
  sortKey: number;
  status: "Active" | "Resolved";
  notes: string;
  followUp: string;
}

interface PatientMedicalRecordsWorkspaceProps {
  patientId: string;
  patientName: string;
  onOpenDicom: () => void;
  onTriggerToast: (msg: string) => void;
  externalLabModalOpen?: boolean;
  onCloseExternalLabModal?: () => void;
}

const INITIAL_LABS: LabPanelRecord[] = [
  {
    id: "LAB-2025-0212",
    title: "Lab Tests & Biomarkers",
    subtitle: "Blood tests • Collected 12 Feb 2025 • Example Care Laboratory",
    collectedDate: "12 Feb 2025",
    sortKey: 20250212,
    doctor: "Dr. Mohamed Ahmed",
    labName: "Example Care Laboratory",
    status: "Final",
    markers: [
      { name: "CBC · Hemoglobin", result: "14.8 g/dL", reference: "13.5–17.5 g/dL", flag: "Normal" },
      { name: "CBC · White blood cells", result: "6.8 ×10⁹/L", reference: "4.0–11.0 ×10⁹/L", flag: "Normal" },
      { name: "Fasting blood glucose", result: "97 mg/dL", reference: "70–99 mg/dL", flag: "Normal" },
      { name: "Lipid profile · LDL", result: "118 mg/dL", reference: "<100 mg/dL", flag: "Borderline" },
      { name: "HbA1c", result: "5.4%", reference: "<5.7%", flag: "Normal" },
    ],
  },
];

const INITIAL_IMAGING: ImagingRecord[] = [
  {
    id: "RAD-2025-0842",
    title: "Chest X-ray · PA & lateral",
    requestingDoctor: "Dr. Tarek Al-Husseini",
    facility: "Example Imaging Center",
    radiologist: "Dr. Nadia Ali",
    examDate: "10 Feb 2025",
    sortKey: 20250210,
    status: "Final",
    findings: "Radiologist notes: No acute cardiopulmonary abnormality. Attachments: signed report (PDF) • Imaging study (DICOM)",
    attachments: "Signed report (PDF) • DICOM study (14.2 MB)",
  },
];

const INITIAL_PRESCRIPTIONS: PrescriptionRecord[] = [
  {
    id: "RX-2025-0115",
    title: "Lisinopril 10 mg",
    doctor: "Dr. Sherif Mansour",
    facility: "Example Family Clinic",
    date: "15 Jan 2025",
    sortKey: 20250115,
    status: "Current",
    instructions: "1 tablet orally, once daily in the morning.",
  },
  {
    id: "RX-2024-1120",
    title: "Ventolin inhaler · 100 mcg",
    doctor: "Dr. Mariam Adel",
    facility: "Example Respiratory Clinic",
    date: "20 Nov 2024",
    sortKey: 20241120,
    status: "Current",
    instructions: "2 puffs as needed. Follow the prescribed relief protocol.",
  },
  {
    id: "RX-2024-0602",
    title: "Ventolin inhaler - previous prescription",
    doctor: "Dr. Mariam Adel",
    facility: "Example Respiratory Clinic",
    date: "02 Jun 2024",
    sortKey: 20240602,
    status: "Previous",
    instructions: "2 puffs as needed. Replaced by the prescription dated 20 Nov 2024.",
  },
];

const INITIAL_DIAGNOSES: DiagnosisRecord[] = [
  {
    id: "DX-2025-01",
    title: "Mild hypertension",
    doctor: "Dr. Sherif Mansour",
    date: "Jan 2025 • Example Family Clinic",
    sortKey: 20250110,
    status: "Active",
    notes: "Clinical notes: Continue daily morning readings.",
    followUp: "Review in 3 months.",
  },
  {
    id: "DX-2024-11",
    title: "Asthma · mild intermittent",
    doctor: "Dr. Mariam Adel",
    date: "Nov 2024 • Example Respiratory Clinic",
    sortKey: 20241115,
    status: "Active",
    notes: "Clinical notes: Review inhaler technique and symptom control.",
    followUp: "Review in 6 months.",
  },
  {
    id: "DX-2023-09",
    title: "Pneumonia",
    doctor: "Dr. Omar Salem",
    date: "Sep 2023 • Example General Hospital",
    sortKey: 20230910,
    status: "Resolved",
    notes: "Clinical notes: Follow-up completed; episode documented as resolved.",
    followUp: "Unavailable",
  },
];

export function PatientMedicalRecordsWorkspace({
  patientId,
  patientName,
  onOpenDicom,
  onTriggerToast,
  externalLabModalOpen = false,
  onCloseExternalLabModal,
}: PatientMedicalRecordsWorkspaceProps) {
  const { isDemo, userId, userName } = useAuth();
  const { language } = useLanguage();
  const clinicianDisplay = userName || (isDemo ? "Dr. Tarek Al-Husseini" : "Attending Physician");
  const [accessGranted, setAccessGranted] = useState(true);
  const [activeCategory, setActiveCategory] = useState<RecordCategoryKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const [labs, setLabs] = useState<LabPanelRecord[]>(() => (isDemo ? INITIAL_LABS : []));
  const [imaging, setImaging] = useState<ImagingRecord[]>(() => (isDemo ? INITIAL_IMAGING : []));
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>(() =>
    isDemo ? INITIAL_PRESCRIPTIONS : []
  );
  const [diagnoses, setDiagnoses] = useState<DiagnosisRecord[]>(() =>
    isDemo ? INITIAL_DIAGNOSES : []
  );
  const [recordsError, setRecordsError] = useState<string | null>(null);

  const resetKey = `${isDemo}:${userId ?? ""}:${patientId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setRecordsError(null);
    if (isDemo) {
      setLabs(INITIAL_LABS);
      setImaging(INITIAL_IMAGING);
      setPrescriptions(INITIAL_PRESCRIPTIONS);
      setDiagnoses(INITIAL_DIAGNOSES);
    } else {
      setLabs([]);
      setImaging([]);
      setPrescriptions([]);
      setDiagnoses([]);
    }
  }

  useEffect(() => {
    if (isDemo || !patientId) return;
    let active = true;
    Promise.allSettled([
      LabTestsService.getAll(patientId),
      RadiologyTestsService.getAll(patientId),
      PrescriptionService.getAllPrescriptions(patientId),
      DiagnosesService.getAll(patientId),
    ]).then(([labRes, radRes, rxRes, dxRes]) => {
      if (!active) return;
      const errors: string[] = [];
      if (labRes.status === "fulfilled") {
        const items = labRes.value && "result" in labRes.value ? labRes.value.result || [] : [];
        setLabs(
          items.map((l, idx) => ({
            id: String(l.id ?? `LAB-${idx + 1}`),
            title: l.name || "Laboratory Test",
            subtitle: `${l.labName || "Laboratory"} • ${l.date || "Recorded"}`,
            collectedDate: l.date ? String(l.date).slice(0, 10) : "Recorded",
            sortKey: Date.parse(l.date || "") || idx,
            doctor: l.labDoctorName || "Attending Physician",
            labName: l.labName || "Laboratory",
            status: l.results ? "Result Logged" : "Pending",
            markers: [
              {
                name: l.name || "Result",
                result: l.results || l.description || "See lab notes",
                reference: l.note || "Clinical range",
                flag: "Normal",
              },
            ],
          }))
        );
      } else {
        errors.push("Labs");
      }
      if (radRes.status === "fulfilled") {
        const items = radRes.value && "result" in radRes.value ? radRes.value.result || [] : [];
        setImaging(
          items.map((r, idx) => ({
            id: String(r.id ?? `RAD-${idx + 1}`),
            title: r.name || "Radiology Study",
            requestingDoctor: r.radiologyDoctorName || "Attending Physician",
            facility: r.radiologyCenterName || "Radiology Center",
            radiologist: r.radiologyDoctorName || "Radiology Team",
            examDate: r.date ? String(r.date).slice(0, 10) : "Recorded",
            sortKey: Date.parse(r.date || "") || idx,
            status: r.results ? "Completed" : "Ordered",
            findings: r.results || r.description || r.note || "No written report yet.",
            attachments: r.note || "Study metadata logged",
          }))
        );
      } else {
        errors.push("Radiology");
      }
      if (rxRes.status === "fulfilled") {
        const items = rxRes.value?.result || [];
        setPrescriptions(
          items.map((p, idx) => ({
            id: String(p.id ?? `RX-${idx + 1}`),
            title: p.name || "Prescription",
            doctor: p.doctorId ? `Doctor ${p.doctorId}` : "Prescribing Physician",
            facility: "Pharmacy Network",
            date: p.date ? String(p.date).slice(0, 10) : "Recorded",
            sortKey: Date.parse(p.date || "") || idx,
            status: p.results ? "Previous" : "Current",
            instructions: p.note || p.description || "",
          }))
        );
      } else {
        errors.push("Prescriptions");
      }
      if (dxRes.status === "fulfilled") {
        const items = dxRes.value && "result" in dxRes.value ? dxRes.value.result || [] : [];
        setDiagnoses(
          items.map((d, idx) => ({
            id: String(d.id ?? `DX-${idx + 1}`),
            title: d.name || "Diagnosis",
            doctor: d.pharmacyDoctorName || "Attending Physician",
            date: d.date ? String(d.date).slice(0, 10) : "Recorded",
            sortKey: Date.parse(d.date || "") || idx,
            status: "Active",
            notes: d.description || d.note || "",
            followUp: d.note || "See clinical plan",
          }))
        );
      } else {
        errors.push("Diagnoses");
      }
      if (errors.length > 0) {
        setRecordsError(`Unable to load backend records (${errors.join(", ")}).`);
      } else {
        setRecordsError(null);
      }
    });
    return () => {
      active = false;
    };
  }, [isDemo, patientId]);

  const [selectedReadonlyRecord, setSelectedReadonlyRecord] = useState<ReadonlyRecordItem | null>(null);

  // Modals: Upload Record, Lab Request (652:2496), Imaging Request (544:2292), Request Access (423:6902)
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [internalLabModalOpen, setInternalLabModalOpen] = useState(false);
  const [showImagingModal, setShowImagingModal] = useState(false);
  const [showAccessRequestModal, setShowAccessRequestModal] = useState(false);

  const isLabModalVisible = internalLabModalOpen || externalLabModalOpen;

  // Upload Record Form State
  const [uploadForm, setUploadForm] = useState({
    category: "labs" as Exclude<RecordCategoryKey, "all">,
    title: "",
    notes: "",
    fileName: "",
  });

  // Lab Request Form State (Figma Node 652:2496)
  const [labRequestForm, setLabRequestForm] = useState({
    tests: "HbA1c + Comprehensive Metabolic Panel",
    priority: "Routine",
    requestingDoctor: "Current signed-in doctor",
    preferredLab: "Example Care Laboratory",
    indication: "",
  });

  // Imaging Request Form State (Figma Node 544:2292)
  const [imagingRequestForm, setImagingRequestForm] = useState({
    modality: "X-ray (DR)",
    bodyArea: "Chest · PA & Lateral",
    requestingDoctor: "Current signed-in doctor",
    priority: "Routine",
    indication: "",
  });

  // Request Access Checkboxes (Figma Node 423:6902)
  const [requestedCategories, setRequestedCategories] = useState<string[]>([
    "Lab Tests & Biomarkers",
    "Radiology & X-rays",
    "Prescriptions & Medications",
    "Medical Diagnoses",
    "Medical Reports",
  ]);
  const [accessReason, setAccessReason] = useState(
    "Continuity of endocrine and cardiopulmonary follow-up care."
  );

  const categoryItems: Array<{ key: RecordCategoryKey; label: string }> = [
    { key: "all", label: "All Records" },
    { key: "labs", label: "Lab Tests & Biomarkers" },
    { key: "radiology", label: "Radiology & X-rays" },
    { key: "prescriptions", label: "Prescriptions & Medications" },
    { key: "diagnoses", label: "Medical Diagnoses" },
    { key: "otc", label: "OTC Dispensing" },
  ];

  const closeLabModal = () => {
    setInternalLabModalOpen(false);
    onCloseExternalLabModal?.();
  };

  const handleDownloadPdfSummary = (title: string, details: string) => {
    const content = `PulseID Clinical Record Summary\nPatient: ${patientName} (${patientId})\nRecord: ${title}\n${details}\nGenerated: ${formatDateTime(new Date(), language)}`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    onTriggerToast(`Downloaded "${title}" record summary.`);
  };

  const handleSubmitLabRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const todayStr = formatDate(new Date(), language, { day: "2-digit", month: "short", year: "numeric" });
    try {
      await LabTestsService.create({
        patientId,
        doctorId: userId || "doc-current",
        name: labRequestForm.tests,
        description: labRequestForm.indication || "Standard diagnostic laboratory workup",
        note: `Priority: ${labRequestForm.priority}`,
        labName: labRequestForm.preferredLab,
        statusId: 1,
        date: new Date().toISOString(),
      });
    } catch (err) {
      if (!isDemo) {
        onTriggerToast(
          err instanceof Error ? err.message : "Failed to submit laboratory request to live backend."
        );
        return;
      }
    }

    const newLab: LabPanelRecord = {
      id: `LAB-${Date.now().toString().slice(-6)}`,
      title: labRequestForm.tests,
      subtitle: `Requested today • ${labRequestForm.preferredLab} • ${labRequestForm.priority}`,
      collectedDate: todayStr,
      sortKey: 99999999,
      doctor: labRequestForm.requestingDoctor,
      labName: labRequestForm.preferredLab,
      status: "Pending Authorization",
      markers: [
        {
          name: labRequestForm.tests,
          result: "Awaiting sample collection",
          reference: "Partner lab panel",
          flag: "Normal",
        },
      ],
    };
    setLabs((prev) => [newLab, ...prev]);
    closeLabModal();
    onTriggerToast(`Laboratory request "${labRequestForm.tests}" submitted.`);
  };

  const handleSubmitImagingRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const todayStr = formatDate(new Date(), language, { day: "2-digit", month: "short", year: "numeric" });
    try {
      await RadiologyTestsService.create({
        patientId,
        doctorId: "doc-sherif",
        name: `${imagingRequestForm.modality} · ${imagingRequestForm.bodyArea}`,
        description: imagingRequestForm.indication || "Diagnostic baseline evaluation.",
        note: `${imagingRequestForm.priority} Order`,
        radiologyCenterName: "Cairo Central Radiology Branch",
        date: new Date().toISOString(),
      });
    } catch (err) {
      if (!isDemo) {
        onTriggerToast(
          err instanceof Error ? err.message : "Failed to submit imaging order to live backend."
        );
        return;
      }
    }
    const created: ImagingRecord = {
      id: `RAD-${Date.now().toString().slice(-6)}`,
      title: `${imagingRequestForm.modality} · ${imagingRequestForm.bodyArea}`,
      requestingDoctor: imagingRequestForm.requestingDoctor,
      facility: "Cairo Central Radiology Branch",
      radiologist: "Pending assignment",
      examDate: todayStr,
      sortKey: 99999999,
      status: `${imagingRequestForm.priority} Order`,
      findings: `Clinical indication: ${imagingRequestForm.indication || "Diagnostic baseline evaluation."}`,
      attachments: "Order requisition queued",
    };
    setImaging((prev) => [created, ...prev]);
    setShowImagingModal(false);
    onTriggerToast(`Imaging request "${created.title}" queued for radiology.`);
  };

  const handleUploadRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const todayStr = formatDate(new Date(), language, { day: "2-digit", month: "short", year: "numeric" });
    const title = uploadForm.title.trim() || uploadForm.fileName || "Uploaded Clinical Document";
    if (uploadForm.category === "radiology") {
      setImaging((prev) => [
        {
          id: `RAD-UP-${Date.now().toString().slice(-4)}`,
          title,
          requestingDoctor: clinicianDisplay,
          facility: "Uploaded External Study",
          radiologist: "Verified Upload",
          examDate: todayStr,
          sortKey: 99999999,
          status: "Uploaded",
          findings: uploadForm.notes || `Attached file: ${uploadForm.fileName || "radiology-upload.pdf"}`,
          attachments: uploadForm.fileName || "Uploaded image study",
        },
        ...prev,
      ]);
    } else if (uploadForm.category === "prescriptions") {
      setPrescriptions((prev) => [
        {
          id: `RX-UP-${Date.now().toString().slice(-4)}`,
          title,
          doctor: clinicianDisplay,
          facility: "External Pharmacy / Clinic Upload",
          date: todayStr,
          sortKey: 99999999,
          status: "Current",
          instructions: uploadForm.notes || `Document uploaded: ${uploadForm.fileName || "prescription.pdf"}`,
        },
        ...prev,
      ]);
    } else {
      setLabs((prev) => [
        {
          id: `LAB-UP-${Date.now().toString().slice(-4)}`,
          title,
          subtitle: `Uploaded ${todayStr} • ${uploadForm.fileName || "Attached PDF Report"}`,
          collectedDate: todayStr,
          sortKey: 99999999,
          doctor: clinicianDisplay,
          labName: "Uploaded Clinical Attachment",
          status: "Verified Upload",
          markers: [
            {
              name: title,
              result: uploadForm.fileName || "Attached Report",
              reference: "Clinical Attachment",
              flag: "Normal",
            },
          ],
        },
        ...prev,
      ]);
    }
    setUploadForm({ category: "labs", title: "", notes: "", fileName: "" });
    setShowUploadModal(false);
    onTriggerToast(`Uploaded "${title}" to patient medical records.`);
  };

  const handleSubmitAccessRequest = async (approveImmediately: boolean) => {
    try {
      await RequestsService.create({
        patientId,
        doctorId: userId || "doc-current",
        note: `${requestedCategories.join(", ")} — ${accessReason}`,
        statusId: approveImmediately ? 2 : 1,
        date: new Date().toISOString(),
      });
    } catch (err) {
      if (!isDemo) {
        onTriggerToast(
          err instanceof Error ? err.message : "Failed to submit record access request to backend."
        );
        return;
      }
    }
    setShowAccessRequestModal(false);
    if (approveImmediately) {
      setAccessGranted(true);
      onTriggerToast(`Access granted for ${patientName} (${requestedCategories.length} categories unlocked).`);
    } else {
      onTriggerToast(`Access request sent to ${patientName}. Waiting for patient approval.`);
    }
  };

  const filteredLabs = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const list = labs.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.doctor.toLowerCase().includes(q) ||
        item.labName.toLowerCase().includes(q) ||
        item.markers.some((m) => m.name.toLowerCase().includes(q))
    );
    return [...list].sort((a, b) => (sortOrder === "newest" ? b.sortKey - a.sortKey : a.sortKey - b.sortKey));
  }, [labs, searchQuery, sortOrder]);

  const filteredImaging = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const list = imaging.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.radiologist.toLowerCase().includes(q) ||
        item.facility.toLowerCase().includes(q)
    );
    return [...list].sort((a, b) => (sortOrder === "newest" ? b.sortKey - a.sortKey : a.sortKey - b.sortKey));
  }, [imaging, searchQuery, sortOrder]);

  const filteredPrescriptions = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const list = prescriptions.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.doctor.toLowerCase().includes(q) ||
        item.instructions.toLowerCase().includes(q)
    );
    return [...list].sort((a, b) => (sortOrder === "newest" ? b.sortKey - a.sortKey : a.sortKey - b.sortKey));
  }, [prescriptions, searchQuery, sortOrder]);

  const filteredDiagnoses = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const list = diagnoses.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.doctor.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
    );
    return [...list].sort((a, b) => (sortOrder === "newest" ? b.sortKey - a.sortKey : a.sortKey - b.sortKey));
  }, [diagnoses, searchQuery, sortOrder]);

  const sectionTitle =
    activeCategory === "labs"
      ? "Lab Tests & Biomarkers"
      : activeCategory === "radiology"
      ? "Radiology & X-rays"
      : activeCategory === "prescriptions"
      ? "Prescriptions & Medications"
      : activeCategory === "diagnoses"
      ? "Medical Diagnoses"
      : activeCategory === "otc"
      ? "OTC Dispensing"
      : "Medical Records";

  const sectionSubtitle =
    activeCategory === "labs"
      ? "Review previous results and request new laboratory tests."
      : activeCategory === "radiology"
      ? "Inspect radiology studies and request new diagnostic imaging."
      : "Review available documents and clinical records by category.";

  // Render RESTRICTED VIEW matching Figma Node 423:6902
  if (!accessGranted) {
    return (
      <div className="flex flex-col gap-5 text-start w-full" data-node-id="423:6902">
        <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Lock className="size-4 text-[#078BDE] dark:text-[#34d8e1] mt-0.5 shrink-0" />
            <div>
              <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">Patient-controlled medical records</p>
              <p className="text-[12px] text-[#667085] dark:text-[#bacfd7]">
                No medical record access has been granted. Record titles, results, sources and attachments stay private.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAccessGranted(true)}
            className="text-[11px] font-semibold px-3 py-1.5 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3] hover:bg-[#E0F2FE] dark:hover:bg-[#078bde]/25 cursor-pointer"
          >
            Preview Authorized View
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-[22px] font-bold text-[#01091E] dark:text-[#fbfeff]">Medical Records</h2>
            <p className="text-[13px] text-[#667085] dark:text-[#bacfd7]">Patient documents and clinical records, organized in one place.</p>
          </div>
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-[#93C5FD] text-white text-[13px] font-bold cursor-not-allowed"
          >
            <Upload className="size-4" />
            Upload Record
          </button>
        </div>

        <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] px-4 py-3 flex items-center gap-2.5 text-slate-400 dark:text-[#8b8b8b]">
          <Search className="size-4" />
          <span className="text-[13px]">Search records after access is approved</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <aside className="lg:col-span-4 bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-4 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#bacfd7] px-2 pb-1">
              Medical Record Categories
            </p>
            {[
              "All records",
              "Lab Tests & Biomarkers",
              "Radiology & X-rays",
              "Prescriptions & Medications",
              "Medical Diagnoses",
              "Medical Reports",
            ].map((label, idx) => (
              <div
                key={label}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[8px] text-[13px] font-medium ${
                  idx === 0 ? "bg-[#F8FAFD] dark:bg-[#2b2b2b] font-bold text-[#01091E] dark:text-[#fbfeff]" : "text-[#41474F] dark:text-[#bacfd7]"
                }`}
              >
                {idx === 0 ? (
                  <FileText className="size-4 text-[#078BDE] dark:text-[#34d8e1]" />
                ) : (
                  <Lock className="size-4 text-[#078BDE] dark:text-[#34d8e1]" />
                )}
                <span>{label}</span>
              </div>
            ))}
          </aside>

          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-6 space-y-4">
              <div className="size-9 rounded-lg bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#078BDE] dark:text-[#34d8e1] flex items-center justify-center">
                <Lock className="size-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[20px] font-bold text-[#01091E] dark:text-[#fbfeff]">Medical records are restricted</h3>
                <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7]">
                  Ask {patientName} to share the records needed for care. No record details or attachments are visible before approval.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#01091E] dark:text-[#fbfeff]">Request access to</p>
                <ul className="text-[13px] text-[#41474F] dark:text-[#bacfd7] space-y-1">
                  <li>Lab Tests &amp; Biomarkers</li>
                  <li>Radiology &amp; X-rays</li>
                  <li>Prescriptions &amp; Medications</li>
                  <li>Medical Diagnoses</li>
                  <li>Medical Reports</li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setShowAccessRequestModal(true)}
                className="px-4 py-2 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold cursor-pointer transition-colors"
              >
                Request Access
              </button>
              <p className="text-[11px] text-[#667085] dark:text-[#bacfd7]">
                The patient chooses categories and actions. A request does not grant access.
              </p>
            </div>

            <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-5 space-y-1">
              <h4 className="text-[14px] font-bold text-[#01091E] dark:text-[#fbfeff]">Upload permission required</h4>
              <p className="text-[12px] text-[#667085] dark:text-[#bacfd7]">
                Adding records and uploading documents require separate patient approval. Upload is unavailable while access is restricted.
              </p>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-[#667085] dark:text-[#bacfd7]">
          Privacy first: search, record counts, details and downloads are unavailable until the patient grants the corresponding permission.
        </p>

        {/* Access Request Modal */}
        {showAccessRequestModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#3f4042] rounded-2xl w-full max-w-lg border border-[#D0DEFF] dark:border-[#292b2f] shadow-2xl overflow-hidden">
              <div className="px-6 py-4 bg-[#02307D] text-white flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold">Request Record Access</h3>
                  <p className="text-xs text-sky-200">Patient: {patientName} ({patientId})</p>
                </div>
                <button type="button" onClick={() => setShowAccessRequestModal(false)} className="cursor-pointer">
                  <X className="size-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-[#667085] dark:text-[#bacfd7]">Categories to request</p>
                  {[
                    "Lab Tests & Biomarkers",
                    "Radiology & X-rays",
                    "Prescriptions & Medications",
                    "Medical Diagnoses",
                    "Medical Reports",
                  ].map((cat) => {
                    const checked = requestedCategories.includes(cat);
                    return (
                      <label key={cat} className="flex items-center gap-2.5 text-sm text-[#01091E] dark:text-[#fbfeff] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setRequestedCategories((prev) =>
                              checked ? prev.filter((item) => item !== cat) : [...prev, cat]
                            )
                          }
                          className="rounded border-[#D8DFEB] dark:border-[#292b2f] text-[#078BDE] dark:text-[#34d8e1]"
                        />
                        {cat}
                      </label>
                    );
                  })}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#667085] dark:text-[#bacfd7] mb-1">Clinical Justification</label>
                  <textarea
                    rows={2}
                    value={accessReason}
                    onChange={(e) => setAccessReason(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-sm bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff]"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-[#292b2f]">
                  <button
                    type="button"
                    onClick={() => handleSubmitAccessRequest(false)}
                    className="px-4 py-2 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] text-xs font-bold text-[#02307D] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] cursor-pointer"
                  >
                    Send Pending Request
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitAccessRequest(true)}
                    className="px-4 py-2 rounded-lg bg-[#078BDE] hover:bg-[#0070C5] text-white text-xs font-bold cursor-pointer"
                  >
                    Simulate Patient Approval
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 text-start w-full" data-node-id="526:10545">
      {/* Top Preview Banner matching Figma 526:10545 & 544:1433 */}
      <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="size-4 text-[#078BDE] dark:text-[#34d8e1] mt-0.5 shrink-0" />
          <div>
            <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">Authorized workspace • clinical view</p>
            <p className="text-[12px] text-[#667085] dark:text-[#bacfd7]">
              Preview permissions: view, download, upload, and issue diagnostic lab or imaging orders.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAccessGranted(false)}
          className="text-[11px] font-semibold px-3 py-1.5 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-[#41474F] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] cursor-pointer"
        >
          Simulate Restricted View
        </button>
      </div>

      {recordsError && !isDemo && (
        <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-[8px] px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200 font-medium">
          {recordsError}
        </div>
      )}

      {/* Category Header + Contextual CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold text-[#01091E] dark:text-[#fbfeff]">{sectionTitle}</h2>
          <p className="text-[13px] text-[#667085] dark:text-[#bacfd7]">{sectionSubtitle}</p>
        </div>
        <div className="flex items-center gap-2.5">
          {activeCategory === "labs" ? (
            <button
              type="button"
              onClick={() => setInternalLabModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold cursor-pointer shadow-xs"
            >
              <FlaskConical className="size-4" />
              Request lab tests
            </button>
          ) : activeCategory === "radiology" ? (
            <button
              type="button"
              onClick={() => setShowImagingModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold cursor-pointer shadow-xs"
            >
              <Scan className="size-4" />
              Request imaging test
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold cursor-pointer shadow-xs"
            >
              <Upload className="size-4" />
              Upload Record
            </button>
          )}
        </div>
      </div>

      {/* Search & Sort Row matching Figma 526:10545 & 544:1433 */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] px-3.5 h-[42px] flex items-center gap-2.5">
          <Search className="size-4 text-[#078BDE] dark:text-[#34d8e1] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search this category by record, doctor or medical source..."
            className="flex-1 text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-xs text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#fbfeff] cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))}
          className="h-[42px] px-4 rounded-[10px] bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] inline-flex items-center gap-2 cursor-pointer shrink-0"
        >
          <SlidersHorizontal className="size-3.5 text-[#078BDE] dark:text-[#34d8e1]" />
          {sortOrder === "newest" ? "Newest first" : "Oldest first"}
        </button>
      </div>

      {/* Main 2-Column Workspace (Left Sidebar + Right Records Stack) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside className="lg:col-span-3 bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-4 space-y-4">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#bacfd7] px-2 pb-1">
              Medical Record Categories
            </p>
            {categoryItems.map((item) => {
              const active = activeCategory === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveCategory(item.key)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-[12px] font-semibold text-start transition-colors cursor-pointer ${
                    active ? "bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3] font-bold" : "text-[#41474F] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#2b2b2b]"
                  }`}
                >
                  <FileText className={`size-3.5 shrink-0 ${active ? "text-[#078BDE] dark:text-[#34d8e1]" : "text-slate-400 dark:text-[#8b8b8b]"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#E6ECF5] dark:border-[#292b2f] space-y-1 text-[11px] text-[#667085] dark:text-[#bacfd7]">
            <p className="font-bold uppercase tracking-wider text-[#02307D] dark:text-[#7cc1f3]">Patient-Approved Scope</p>
            <p>Preview scope active</p>
            <p>View • Download • Upload</p>
            <p>Lab &amp; imaging orders audited individually.</p>
            <p className="pt-1 text-[10px] text-slate-400 dark:text-[#8b8b8b]">Access is checked for each record and attachment.</p>
          </div>

          <div className="pt-2 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setInternalLabModalOpen(true)}
              className="w-full py-2 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-[#F8FAFD] dark:bg-[#2b2b2b] hover:bg-[#EFF8FE] dark:hover:bg-[#078bde]/20 text-[11px] font-bold text-[#02307D] dark:text-[#7cc1f3] cursor-pointer text-start"
            >
              + New Lab Request
            </button>
            <button
              type="button"
              onClick={() => setShowImagingModal(true)}
              className="w-full py-2 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-[#F8FAFD] dark:bg-[#2b2b2b] hover:bg-[#EFF8FE] dark:hover:bg-[#078bde]/20 text-[11px] font-bold text-[#02307D] dark:text-[#7cc1f3] cursor-pointer text-start"
            >
              + New Imaging Request
            </button>
          </div>
        </aside>

        <div className="lg:col-span-9 flex flex-col gap-5">
          {activeCategory === "all" && (
            <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">All medical records</p>
          )}

          {/* 1. Lab Tests & Biomarkers (544:1433) */}
          {(activeCategory === "all" || activeCategory === "labs") &&
            filteredLabs.map((panel) => (
              <div
                key={panel.id}
                className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[12px] p-5 space-y-4 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">{panel.title}</h3>
                    <p className="text-[12px] text-[#667085] dark:text-[#bacfd7]">{panel.subtitle}</p>
                  </div>
                  <span className="text-[12px] font-bold text-[#078BDE] dark:text-[#34d8e1]">{panel.status}</span>
                </div>

                <div className="space-y-2">
                  <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                    Blood chemistry, CBC and metabolic markers
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-start border-collapse">
                      <thead>
                        <tr className="border-b border-[#E6ECF5] dark:border-[#292b2f] text-[10px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#bacfd7]">
                          <th className="py-2 pe-3">Test / Biomarker</th>
                          <th className="py-2 px-3">Result</th>
                          <th className="py-2 px-3">Reference Range</th>
                          <th className="py-2 ps-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                        {panel.markers.map((marker) => (
                          <tr key={marker.name}>
                            <td className="py-2.5 pe-3 font-semibold text-[#01091E] dark:text-[#fbfeff]">{marker.name}</td>
                            <td className="py-2.5 px-3 text-[#41474F] dark:text-[#bacfd7]">{marker.result}</td>
                            <td className="py-2.5 px-3 text-[#667085] dark:text-[#bacfd7]">{marker.reference}</td>
                            <td
                              className={`py-2.5 ps-3 font-semibold ${
                                marker.flag === "Borderline" ? "text-[#DC2626] dark:text-rose-400" : "text-[#41474F] dark:text-[#bacfd7]"
                              }`}
                            >
                              {marker.flag}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="text-[11px] text-[#667085] dark:text-[#bacfd7] space-y-0.5 pt-1">
                  <p>
                    Requesting doctor: <span className="font-semibold text-[#078BDE] dark:text-[#34d8e1]">{panel.doctor}</span>
                  </p>
                  <p>
                    Performing laboratory: {panel.labName} • Collected: {panel.collectedDate}
                  </p>
                  <p>Result status: {panel.status}</p>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedReadonlyRecord({
                        id: panel.id,
                        title: panel.title,
                        status: "Completed",
                        type: "test",
                        requestType: "Laboratory Biomarker Panel",
                        prescribedDate: panel.collectedDate,
                        followUpDate: "Reviewed in chart",
                        relatedVisit: panel.id,
                        instructions: panel.markers
                          .map((m) => `${m.name}: ${m.result} (${m.flag}, ref ${m.reference})`)
                          .join(" | "),
                        authorText: `Ordered by ${panel.doctor} • ${panel.labName}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
                  >
                    <Eye className="size-3.5 text-[#078BDE] dark:text-[#34d8e1]" />
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadPdfSummary(
                        panel.title,
                        panel.markers.map((m) => `${m.name}: ${m.result} (${m.flag})`).join("\n")
                      )
                    }
                    className="px-3.5 py-2 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
                  >
                    Download PDF
                  </button>
                </div>
              </div>
            ))}

          {/* 2. Radiology & X-rays */}
          {(activeCategory === "all" || activeCategory === "radiology") && (
            <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[12px] p-5 space-y-4 shadow-2xs">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">Radiology &amp; X-rays</h3>
                  <p className="text-[12px] text-[#667085] dark:text-[#bacfd7]">Imaging reports and authorized attachments</p>
                </div>
                <span className="text-[12px] font-bold text-[#078BDE] dark:text-[#34d8e1]">
                  {filteredImaging.length} report{filteredImaging.length === 1 ? "" : "s"}
                </span>
              </div>

              {filteredImaging.map((study) => (
                <div
                  key={study.id}
                  className="border border-[#E6ECF5] dark:border-[#292b2f] rounded-[10px] p-4 space-y-3 bg-[#FCFDFE] dark:bg-[#2b2b2b]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[14px] font-bold text-[#01091E] dark:text-[#fbfeff]">{study.title}</p>
                      <p className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff] mt-0.5">
                        Requesting doctor: {study.requestingDoctor}
                      </p>
                    </div>
                    <span className="text-[12px] font-bold text-[#078BDE] dark:text-[#34d8e1]">{study.status}</span>
                  </div>
                  <div className="text-[11px] text-[#667085] dark:text-[#bacfd7] space-y-0.5">
                    <p>Performing organisation: {study.facility}</p>
                    <p>
                      Radiologist: {study.radiologist} • Examination date: {study.examDate}
                    </p>
                    <p>{study.findings}</p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={onOpenDicom}
                      className="px-3.5 py-2 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-[#EFF8FE] dark:hover:bg-[#078bde]/20 text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadPdfSummary(study.title, `${study.findings}\n${study.attachments}`)}
                      className="px-3.5 py-2 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
                    >
                      Download PDF
                    </button>
                  </div>
                </div>
              ))}

              <div className="border border-[#E6ECF5] dark:border-[#292b2f] rounded-[10px] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">MRI · CT · Ultrasound</p>
                  <p className="text-[11px] text-[#667085] dark:text-[#bacfd7]">
                    Request additional diagnostic imaging studies directly from the imaging order form.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowImagingModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#EFF8FE] dark:bg-[#078bde]/15 hover:bg-[#D8EDFA] dark:hover:bg-[#078bde]/25 text-[12px] font-bold text-[#02307D] dark:text-[#7cc1f3] cursor-pointer"
                >
                  + New Imaging Request
                </button>
              </div>
            </div>
          )}

          {/* 3. Prescriptions & Medications */}
          {(activeCategory === "all" || activeCategory === "prescriptions") && (
            <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[12px] p-5 space-y-4 shadow-2xs">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">Prescriptions &amp; Medications</h3>
                  <p className="text-[12px] text-[#667085] dark:text-[#bacfd7]">Current treatment and prescription history</p>
                </div>
                <span className="text-[12px] font-bold text-[#078BDE] dark:text-[#34d8e1]">
                  {filteredPrescriptions.length} prescriptions
                </span>
              </div>

              <div className="space-y-3">
                {filteredPrescriptions.map((rx) => (
                  <div key={rx.id} className="border border-[#E6ECF5] dark:border-[#292b2f] rounded-[10px] p-4 space-y-2.5 bg-[#FCFDFE] dark:bg-[#2b2b2b]">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[14px] font-bold text-[#01091E] dark:text-[#fbfeff]">{rx.title}</p>
                        <p className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">Prescribing doctor: {rx.doctor}</p>
                      </div>
                      <span className="text-[12px] font-bold text-[#078BDE] dark:text-[#34d8e1]">{rx.status}</span>
                    </div>
                    <p className="text-[11px] text-[#667085] dark:text-[#bacfd7]">
                      Prescription date: {rx.date} • {rx.facility}
                    </p>
                    <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">{rx.instructions}</p>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedReadonlyRecord({
                            id: rx.id,
                            title: rx.title,
                            status: rx.status === "Current" ? "Active" : "Completed",
                            type: "prescription",
                            dosage: rx.instructions,
                            prescribedDate: rx.date,
                            duration: rx.status === "Current" ? "Active regimen" : "Prior course",
                            relatedVisit: rx.facility,
                            instructions: rx.instructions,
                            authorText: `Prescribed by ${rx.doctor}`,
                          })
                        }
                        className="px-3.5 py-2 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadPdfSummary(rx.title, `Prescribing doctor: ${rx.doctor}\n${rx.instructions}`)
                        }
                        className="px-3.5 py-2 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
                      >
                        Download PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Medical Diagnoses */}
          {(activeCategory === "all" || activeCategory === "diagnoses") && (
            <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[12px] p-5 space-y-4 shadow-2xs">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">Medical Diagnoses</h3>
                  <p className="text-[12px] text-[#667085] dark:text-[#bacfd7]">Current and previous diagnoses with clinical context</p>
                </div>
                <span className="text-[12px] font-bold text-[#078BDE] dark:text-[#34d8e1]">
                  {filteredDiagnoses.length} diagnoses
                </span>
              </div>

              <div className="space-y-3">
                {filteredDiagnoses.map((dx) => (
                  <div key={dx.id} className="border border-[#E6ECF5] dark:border-[#292b2f] rounded-[10px] p-4 space-y-2.5 bg-[#FCFDFE] dark:bg-[#2b2b2b]">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[14px] font-bold text-[#01091E] dark:text-[#fbfeff]">{dx.title}</p>
                        <p className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">Diagnosing doctor: {dx.doctor}</p>
                      </div>
                      <span className="text-[12px] font-bold text-[#078BDE] dark:text-[#34d8e1]">{dx.status}</span>
                    </div>
                    <p className="text-[11px] text-[#667085] dark:text-[#bacfd7]">Date: {dx.date}</p>
                    <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                      {dx.notes} Follow-up: {dx.followUp}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedReadonlyRecord({
                          id: dx.id,
                          title: dx.title,
                          status: dx.status === "Active" ? "Active" : "Completed",
                          type: "test",
                          requestType: "Clinical Diagnosis",
                          prescribedDate: dx.date,
                          followUpDate: dx.followUp,
                          relatedVisit: dx.doctor,
                          instructions: dx.notes,
                          authorText: `Recorded by ${dx.doctor}`,
                        })
                      }
                      className="px-3.5 py-2 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. OTC Dispensing */}
          {(activeCategory === "all" || activeCategory === "otc") && (
            <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[12px] p-5 space-y-2 shadow-2xs">
              <p className="text-[14px] font-bold text-[#01091E] dark:text-[#fbfeff]">OTC · Pharmacist-led dispensing</p>
              <p className="text-[11px] text-[#667085] dark:text-[#bacfd7]">
                Dispensed without a doctor&apos;s prescription, under pharmacist supervision. No recent adverse dispensing flags recorded.
              </p>
              <div className="text-[11px] text-[#667085] dark:text-[#bacfd7] pt-1 space-y-0.5">
                <p>Pharmacy record synced via PulseID National Pharmacy Switch • Date: 08 Mar 2025</p>
              </div>
            </div>
          )}

          {/* Bottom Security Footer Card (Figma 544:1433) */}
          <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-4 space-y-1">
            <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-[#078BDE] dark:text-[#34d8e1]" />
              Record-level access protects every document
            </p>
            <p className="text-[12px] text-[#667085] dark:text-[#bacfd7]">
              Only patient-authorized records appear in search and category results. Downloads and uploads require their own permission; consent is rechecked before each action.
            </p>
          </div>
        </div>
      </div>

      {/* MODAL A: New lab request matching Figma Node 652:2496 */}
      {isLabModalVisible && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          data-node-id="652:2496"
        >
          <form
            onSubmit={handleSubmitLabRequest}
            className="bg-white dark:bg-[#3f4042] rounded-[16px] w-full max-w-[660px] border border-[#D8DFEB] dark:border-[#292b2f] shadow-2xl p-6 sm:p-7 space-y-5 text-start"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-[20px] font-bold text-[#01091E] dark:text-[#fbfeff]">New lab request</h3>
                <p className="text-[13px] text-[#667085] dark:text-[#bacfd7] mt-0.5">
                  Select the required tests and include the clinical reason for the laboratory.
                </p>
              </div>
              <button type="button" onClick={closeLabModal} className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-700 dark:hover:text-[#fbfeff] cursor-pointer">
                <X className="size-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] mb-1.5">Tests / biomarkers *</label>
                <select
                  value={labRequestForm.tests}
                  onChange={(e) => setLabRequestForm({ ...labRequestForm, tests: e.target.value })}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] text-[#01091E] dark:text-[#fbfeff] bg-white dark:bg-[#2b2b2b] focus:outline-none focus:border-[#078BDE]"
                >
                  <option value="HbA1c + Comprehensive Metabolic Panel">HbA1c + Comprehensive Metabolic Panel</option>
                  <option value="CBC & Lipid Profile Panel">CBC &amp; Lipid Profile Panel</option>
                  <option value="Serum 25-Hydroxyvitamin D + TSH">Serum 25-Hydroxyvitamin D + TSH</option>
                  <option value="Renal Function & Electrolytes">Renal Function &amp; Electrolytes</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] mb-1.5">Priority *</label>
                <select
                  value={labRequestForm.priority}
                  onChange={(e) => setLabRequestForm({ ...labRequestForm, priority: e.target.value })}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] text-[#01091E] dark:text-[#fbfeff] bg-white dark:bg-[#2b2b2b] focus:outline-none focus:border-[#078BDE]"
                >
                  <option value="Routine">Routine</option>
                  <option value="Priority (7 Days)">Priority (7 Days)</option>
                  <option value="STAT / Urgent (24h)">STAT / Urgent (24h)</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] mb-1.5">Requesting doctor *</label>
                <input
                  type="text"
                  required
                  value={labRequestForm.requestingDoctor}
                  onChange={(e) => setLabRequestForm({ ...labRequestForm, requestingDoctor: e.target.value })}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] mb-1.5">Preferred laboratory</label>
                <select
                  value={labRequestForm.preferredLab}
                  onChange={(e) => setLabRequestForm({ ...labRequestForm, preferredLab: e.target.value })}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] text-[#01091E] dark:text-[#fbfeff] bg-white dark:bg-[#2b2b2b] focus:outline-none focus:border-[#078BDE]"
                >
                  <option value="Example Care Laboratory">Example Care Laboratory</option>
                  <option value="Al Borg Laboratories">Al Borg Laboratories</option>
                  <option value="Al Mokhtabar Labs">Al Mokhtabar Labs</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] mb-1.5">Clinical indication *</label>
              <textarea
                rows={3}
                required
                value={labRequestForm.indication}
                onChange={(e) => setLabRequestForm({ ...labRequestForm, indication: e.target.value })}
                placeholder="Enter symptoms, diagnosis or reason for testing"
                className="w-full p-3 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
              />
            </div>

            <p className="text-[11px] text-[#667085] dark:text-[#bacfd7]">
              * Required fields • Role and patient authorization required
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="px-5 h-10 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold cursor-pointer"
              >
                Submit lab request
              </button>
              <button
                type="button"
                onClick={() =>
                  setLabRequestForm({
                    tests: "HbA1c + Comprehensive Metabolic Panel",
                    priority: "Routine",
                    requestingDoctor: "Current signed-in doctor",
                    preferredLab: "Example Care Laboratory",
                    indication: "",
                  })
                }
                className="px-4 h-10 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
              >
                Clear form
              </button>
            </div>

            <p className="text-[11px] text-[#667085] dark:text-[#bacfd7] pt-2 border-t border-slate-100 dark:border-[#292b2f]">
              The laboratory receives the order only after authorization is confirmed.
            </p>
          </form>
        </div>
      )}

      {/* MODAL B: New imaging request matching Figma Node 544:2292 */}
      {showImagingModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          data-node-id="544:2292"
        >
          <form
            onSubmit={handleSubmitImagingRequest}
            className="bg-white dark:bg-[#3f4042] rounded-[16px] w-full max-w-[660px] border border-[#D8DFEB] dark:border-[#292b2f] shadow-2xl p-6 sm:p-7 space-y-5 text-start"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-[20px] font-bold text-[#01091E] dark:text-[#fbfeff]">New imaging request</h3>
                <p className="text-[13px] text-[#667085] dark:text-[#bacfd7] mt-0.5">
                  Specify the examination and clinical context for the radiology team.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowImagingModal(false)}
                className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-700 dark:hover:text-[#fbfeff] cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] mb-1.5">Imaging modality *</label>
                <select
                  value={imagingRequestForm.modality}
                  onChange={(e) => setImagingRequestForm({ ...imagingRequestForm, modality: e.target.value })}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] text-[#01091E] dark:text-[#fbfeff] bg-white dark:bg-[#2b2b2b] focus:outline-none focus:border-[#078BDE]"
                >
                  <option value="X-ray (DR)">X-ray (DR)</option>
                  <option value="Ultrasound with Doppler">Ultrasound with Doppler</option>
                  <option value="CT Scan">CT Scan</option>
                  <option value="MRI">MRI</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] mb-1.5">Body area / examination *</label>
                <select
                  value={imagingRequestForm.bodyArea}
                  onChange={(e) => setImagingRequestForm({ ...imagingRequestForm, bodyArea: e.target.value })}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] text-[#01091E] dark:text-[#fbfeff] bg-white dark:bg-[#2b2b2b] focus:outline-none focus:border-[#078BDE]"
                >
                  <option value="Chest · PA & Lateral">Chest · PA &amp; Lateral</option>
                  <option value="Thyroid & Neck Soft Tissue">Thyroid &amp; Neck Soft Tissue</option>
                  <option value="Abdomen & Pelvis Complete">Abdomen &amp; Pelvis Complete</option>
                  <option value="Lumbar Spine">Lumbar Spine</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] mb-1.5">Requesting doctor *</label>
                <input
                  type="text"
                  required
                  value={imagingRequestForm.requestingDoctor}
                  onChange={(e) => setImagingRequestForm({ ...imagingRequestForm, requestingDoctor: e.target.value })}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] mb-1.5">Priority *</label>
                <select
                  value={imagingRequestForm.priority}
                  onChange={(e) => setImagingRequestForm({ ...imagingRequestForm, priority: e.target.value })}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] text-[#01091E] dark:text-[#fbfeff] bg-white dark:bg-[#2b2b2b] focus:outline-none focus:border-[#078BDE]"
                >
                  <option value="Routine">Routine</option>
                  <option value="Urgent">Urgent</option>
                  <option value="STAT">STAT</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] mb-1.5">
                Clinical indication &amp; safety notes *
              </label>
              <textarea
                rows={3}
                required
                value={imagingRequestForm.indication}
                onChange={(e) => setImagingRequestForm({ ...imagingRequestForm, indication: e.target.value })}
                placeholder="Enter the indication, relevant history and safety information"
                className="w-full p-3 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
              />
            </div>

            <p className="text-[11px] text-[#667085] dark:text-[#bacfd7]">
              * Required fields • Role and patient authorization required
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="px-5 h-10 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold cursor-pointer"
              >
                Submit imaging request
              </button>
              <button
                type="button"
                onClick={() =>
                  setImagingRequestForm({
                    modality: "X-ray (DR)",
                    bodyArea: "Chest · PA & Lateral",
                    requestingDoctor: "Current signed-in doctor",
                    priority: "Routine",
                    indication: "",
                  })
                }
                className="px-4 h-10 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
              >
                Clear form
              </button>
            </div>

            <p className="text-[11px] text-[#667085] dark:text-[#bacfd7] pt-2 border-t border-slate-100 dark:border-[#292b2f]">
              Confirm examination-specific safety checks before submitting the request.
            </p>
          </form>
        </div>
      )}

      {/* MODAL C: Upload Medical Record Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleUploadRecord}
            className="bg-white dark:bg-[#3f4042] rounded-[16px] w-full max-w-lg border border-[#D8DFEB] dark:border-[#292b2f] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#02307D] text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Upload Patient Medical Record</h3>
                <p className="text-xs text-sky-200">Patient: {patientName} ({patientId})</p>
              </div>
              <button type="button" onClick={() => setShowUploadModal(false)} className="cursor-pointer">
                <X className="size-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#01091E] dark:text-[#fbfeff] mb-1">Record Category</label>
                <select
                  value={uploadForm.category}
                  onChange={(e) =>
                    setUploadForm({
                      ...uploadForm,
                      category: e.target.value as Exclude<RecordCategoryKey, "all">,
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-sm bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] text-[#01091E] dark:text-[#fbfeff] bg-white dark:bg-[#2b2b2b]"
                >
                  <option value="labs">Lab Tests &amp; Biomarkers</option>
                  <option value="radiology">Radiology &amp; X-rays</option>
                  <option value="prescriptions">Prescriptions &amp; Medications</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#01091E] dark:text-[#fbfeff] mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  placeholder="e.g. Thyroid Function Panel PDF"
                  className="w-full h-10 px-3 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-sm bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#01091E] dark:text-[#fbfeff] mb-1">Attachment (PDF / Image)</label>
                <label className="flex items-center justify-between h-10 px-3 rounded-lg border border-dashed border-[#078BDE] bg-[#EFF8FE]/60 text-xs font-semibold text-[#02307D] dark:text-[#7cc1f3] cursor-pointer">
                  <span>{uploadForm.fileName || "Choose document file..."}</span>
                  <Upload className="size-4 text-[#078BDE] dark:text-[#34d8e1]" />
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setUploadForm({ ...uploadForm, fileName: f.name });
                    }}
                    className="hidden"
                  />
                </label>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#01091E] dark:text-[#fbfeff] mb-1">Clinical Notes</label>
                <textarea
                  rows={2}
                  value={uploadForm.notes}
                  onChange={(e) => setUploadForm({ ...uploadForm, notes: e.target.value })}
                  placeholder="Add summary or interpretation notes..."
                  className="w-full p-2.5 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-sm bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff]"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-[#292b2f]">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 h-9 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-xs font-bold text-[#02307D] dark:text-[#7cc1f3] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 h-9 rounded-lg bg-[#078BDE] text-white text-xs font-bold cursor-pointer hover:bg-[#0070C5]"
                >
                  Upload &amp; Save
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Read-Only Record Modal for individual item inspection */}
      <ReadonlyRecordModal
        item={selectedReadonlyRecord}
        isOpen={Boolean(selectedReadonlyRecord)}
        onClose={() => setSelectedReadonlyRecord(null)}
      />
    </div>
  );
}
