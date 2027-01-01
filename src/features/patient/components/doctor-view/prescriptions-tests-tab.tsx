"use client";

import React, { useState, useEffect } from "react";
import { Pill, FlaskConical, Eye } from "lucide-react";
import { ReadonlyRecordModal, ReadonlyRecordItem } from "./readonly-record-modal";
import {
  PrescriptionService,
  LabTestsService,
  formatClinicianDisplayName,
  resolveClinicianMap,
} from "@/lib/api";
import { DemoService } from "@/lib/demo/demo-service";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";

const DEFAULT_PRESCRIPTIONS: ReadonlyRecordItem[] = [
  {
    id: "RX-0408-01",
    title: "Metformin",
    dosageForm: "500 mg tablet",
    status: "Active",
    type: "prescription",
    dosage: "500 mg • Twice daily",
    prescribedDate: "8 Apr 2026",
    duration: "Ongoing • Reviewed 28 Oct 2026",
    relatedVisit: "8 Apr 2026 • VIS-0408",
    instructions:
      "Take with meals to minimize gastrointestinal discomfort. Continue regular fasting glucose monitoring. Do not discontinue without consulting your physician.",
    authorText: "Recorded by Dr. Laila Mostafa",
  },
  {
    id: "RX-1028-02",
    title: "Cholecalciferol (Vitamin D3)",
    dosageForm: "50,000 IU capsule",
    status: "Active",
    type: "prescription",
    dosage: "50,000 IU • Once weekly",
    prescribedDate: "28 Oct 2026",
    duration: "8 weeks • Through 16 Dec 2026",
    relatedVisit: "28 Oct 2026 • VIS-1028",
    instructions:
      "Take once per week with the largest meal of the day containing healthy fats. Follow up with repeat serum 25-hydroxyvitamin D test upon completion.",
    authorText: "Recorded by Dr. Laila Mostafa",
  },
];

const DEFAULT_REQUESTS: ReadonlyRecordItem[] = [
  {
    id: "REQ-1028-01",
    title: "HbA1c blood test",
    status: "Pending",
    type: "test",
    requestType: "Laboratory Test",
    prescribedDate: "28 Oct 2026",
    followUpDate: "By 21 Jan 2027",
    relatedVisit: "28 Oct 2026 • VIS-1028",
    instructions:
      "Standard venous blood draw for Glycated Hemoglobin (HbA1c). Fasting is not strictly required. Please complete at least 3 days prior to your next scheduled clinic consultation.",
    authorText: "Recorded by Dr. Laila Mostafa",
  },
  {
    id: "REQ-1028-02",
    title: "Nutrition & dietetics referral",
    status: "Pending",
    type: "test",
    requestType: "Referral Request",
    prescribedDate: "28 Oct 2026",
    followUpDate: "By 25 Nov 2026",
    relatedVisit: "28 Oct 2026 • VIS-1028",
    instructions:
      "Referral to Clinical Nutrition department for medical nutrition therapy in Type 2 Diabetes management. Focus on low glycemic load meal planning.",
    authorText: "Recorded by Dr. Laila Mostafa",
  },
  {
    id: "REQ-0715-01",
    title: "Thyroid ultrasound",
    status: "Completed",
    type: "test",
    requestType: "Radiology & Imaging",
    prescribedDate: "15 Jul 2026",
    followUpDate: "Completed 22 Jul 2026",
    relatedVisit: "15 Jul 2026 • VIS-0715",
    instructions:
      "Ultrasound requested for mild neck fullness. Completed 22 Jul 2026; no thyroid abnormality reported. Reviewed by Dr. Laila Mostafa.",
    authorText: "Recorded by Dr. Laila Mostafa",
  },
];

function getDemoDoctorRecords(doctorId?: string, doctorName?: string): {
  prescriptions: ReadonlyRecordItem[];
  requests: ReadonlyRecordItem[];
} {
  if (!doctorId || doctorId.toLowerCase() === "dr-laila-mostafa") {
    return { prescriptions: DEFAULT_PRESCRIPTIONS, requests: DEFAULT_REQUESTS };
  }

  const visits = DemoService.getDoctorVisits(doctorId);
  const rxFromVisits: ReadonlyRecordItem[] = visits.flatMap((v) =>
    v.medications.map((m, idx) => ({
      id: `RX-${v.visitCode}-${idx + 1}`,
      title: m.name,
      status: "Active" as const,
      type: "prescription" as const,
      dosage: [m.dosage, m.frequency].filter(Boolean).join(" • "),
      prescribedDate: v.dateTime.split("•")[0]?.trim(),
      duration: m.duration,
      relatedVisit: v.visitCode,
      instructions: v.followUpRecommendations || v.clinicalNotes,
      authorText: v.doctorName,
    }))
  );

  const medicalRecords = DemoService.getMedicalRecords().filter(
    (r) =>
      r.doctorId?.toLowerCase() === doctorId.toLowerCase() ||
      (doctorName && r.doctor?.toLowerCase().includes(doctorName.toLowerCase()))
  );

  const requestsFromRecords: ReadonlyRecordItem[] = medicalRecords
    .filter((r) => r.category === "labs" || r.category === "radiology")
    .map((r) => ({
      id: r.id,
      title: r.title,
      status: "Completed" as const,
      type: "test" as const,
      requestType: r.category === "radiology" ? "Radiology & Imaging" : "Laboratory Test",
      prescribedDate: r.date,
      followUpDate: r.followUp || r.date,
      relatedVisit: r.studyCode || "—",
      instructions: r.findings || r.description || "—",
      authorText: r.doctor || doctorName || "—",
    }));

  return { prescriptions: rxFromVisits, requests: requestsFromRecords };
}

export function PrescriptionsTestsTab({
  patientId,
  doctorId,
  doctorName,
  isDemo = false,
}: {
  patientId?: string;
  doctorId?: string;
  doctorName?: string;
  isDemo?: boolean;
} = {}) {
  const { language, dict } = useLanguage();
  const [selectedRecord, setSelectedRecord] = useState<ReadonlyRecordItem | null>(null);
  const [prescriptionsList, setPrescriptionsList] = useState<ReadonlyRecordItem[]>(() =>
    isDemo ? getDemoDoctorRecords(doctorId, doctorName).prescriptions : []
  );
  const [requestsList, setRequestsList] = useState<ReadonlyRecordItem[]>(() =>
    isDemo ? getDemoDoctorRecords(doctorId, doctorName).requests : []
  );
  const [liveError, setLiveError] = useState<string | null>(null);

  const resetKey = `${isDemo}:${patientId ?? ""}:${doctorId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setLiveError(null);
    if (isDemo) {
      const demoData = getDemoDoctorRecords(doctorId, doctorName);
      setPrescriptionsList(demoData.prescriptions);
      setRequestsList(demoData.requests);
    } else {
      setPrescriptionsList([]);
      setRequestsList([]);
    }
  }

  useEffect(() => {
    let isMounted = true;
    if (isDemo || !patientId) return;
    async function loadLiveData() {
      try {
        const [rxRes, labRes] = await Promise.all([
          PrescriptionService.getAllPrescriptions(patientId!),
          LabTestsService.getAll(patientId!),
        ]);

        if (!isMounted) return;

        const filteredRx = (rxRes.result || []).filter(
          (item) =>
            !doctorId ||
            !item.doctorId ||
            item.doctorId.toLowerCase() === doctorId.toLowerCase()
        );

        const docMap = doctorName
          ? {}
          : await resolveClinicianMap(filteredRx.map((item) => item.doctorId));
        if (!isMounted) return;

        const liveRx: ReadonlyRecordItem[] = filteredRx.map((item, idx) => {
          const resolvedAuthor =
            doctorName ||
            (item.doctorId?.trim()
              ? formatClinicianDisplayName(
                  docMap[item.doctorId.trim().toLowerCase()],
                  language,
                  {
                    roleHint: "doctor",
                    fallbackLabel: dict.patient.messages["Attending Doctor"],
                  }
                )
              : undefined) ||
            dict.patient.messages["Attending Doctor"];

          return {
            id: `RX-${item.id || idx + 1}`,
            title: item.name || dict.patient.messages.Prescription,
            status: "Active",
            type: "prescription",
            dosage: item.description || dict.patient.messages["As prescribed"],
            prescribedDate: item.date ? formatDate(item.date, language) : dict.patient.messages.Recent,
            duration: dict.patient.messages["Course of therapy"],
            instructions:
              item.note || item.description || dict.patient.messages["Follow clinical directions."],
            authorText: `${dict.patient.messages["Author:"]} ${resolvedAuthor}`,
          };
        });
        setPrescriptionsList(liveRx);

        const filteredLabs = (labRes.result || []).filter(
          (item) =>
            !doctorId ||
            !item.doctorId ||
            item.doctorId.toLowerCase() === doctorId.toLowerCase()
        );

        const liveLabs: ReadonlyRecordItem[] = filteredLabs.map((item, idx) => ({
          id: `REQ-${item.id || idx + 1}`,
          title: item.name || dict.patient.messages["Diagnostic Lab Test"],
          status: item.statusId === 2 ? "Completed" : "Pending",
          type: "test",
          requestType: item.labName || dict.patient.messages["Laboratory Diagnostic Panel"],
          prescribedDate: item.date ? formatDate(item.date, language) : dict.patient.messages.Recent,
          followUpDate: dict.patient.messages["Routine follow-up"],
          instructions:
            item.description || item.note || dict.patient.messages["Standard diagnostic protocol."],
          authorText: `${dict.patient.messages["Lab:"]} ${
            item.labName || dict.patient.messages["Diagnostic Center"]
          }`,
        }));
        setRequestsList(liveLabs);
      } catch (err) {
        if (isMounted) {
          setPrescriptionsList([]);
          setRequestsList([]);
          setLiveError(
            err instanceof Error
              ? err.message
              : dict.patient.messages["Failed to load prescriptions and tests."]
          );
        }
      }
    }
    loadLiveData();
    return () => {
      isMounted = false;
    };
  }, [dict.patient.messages, doctorId, doctorName, isDemo, language, patientId]);

  const activePrescriptions = prescriptionsList;
  const activeRequests = requestsList;

  const formatDisplayDate = (value?: string) => {
    if (!value) return "—";
    const prefixedDate = value.match(/^(By|Completed)\s+(.+)$/);
    const rawDate = prefixedDate ? prefixedDate[2] : value;
    const parsedDate = new Date(rawDate);
    if (Number.isNaN(parsedDate.getTime())) return value;
    const formattedDate = formatDate(parsedDate, language);
    return prefixedDate
      ? `${dict.patient.messages[prefixedDate[1] as "By" | "Completed"]} ${formattedDate}`
      : formattedDate;
  };

  return (
    <div className="flex flex-col gap-[36px] text-start w-full" data-node-id="583:5809">
      {liveError && !isDemo && (
        <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 rounded-[10px] px-4 py-3 text-xs text-rose-700 dark:text-rose-300 font-medium">
          {liveError}
        </div>
      )}
      {/* SECTION 1: PRESCRIPTIONS (Figma Node 583:5935) */}
      <div className="flex flex-col gap-[20px] w-full" data-node-id="583:5935">
        <div className="flex items-start justify-between gap-[12px] min-h-[56px]" data-node-id="583:5936">
          <div className="flex items-start gap-[12px]">
            <div className="size-[23px] text-[#078BDE] dark:text-[#34d8e1] shrink-0 mt-1">
              <Pill className="size-[23px]" />
            </div>
            <div className="flex flex-col gap-[6px] text-start">
              <h2 className="text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-[1.25]">
                {dict.patient.messages.Prescriptions}
              </h2>
              <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans leading-[1.5]">
                {dict.patient.messages["Medication records prescribed by this doctor. Open a record to review the full instructions."]}
              </p>
            </div>
          </div>
          <div className="bg-[#EFF8FE] dark:bg-[#078bde]/15 px-[12px] py-[5px] rounded-[100px] shrink-0">
            <span className="text-[13px] font-bold text-[#02307D] dark:text-[#7cc1f3] leading-normal">
              {activePrescriptions.length}
            </span>
          </div>
        </div>

        {activePrescriptions.length === 0 ? (
          <div className="bg-white dark:bg-[#3f4042] border border-dashed border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-6 text-center text-sm text-[#667085] dark:text-[#bacfd7]">
            {dict.patient.messages["No prescriptions recorded yet for this account."]}
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] w-full">
          {activePrescriptions.map((rx) => (
            <div
              key={rx.id}
              className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-6 lg:p-[24px] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col justify-between gap-[16px] text-start w-full"
            >
              <div className="flex flex-col gap-[12px]">
                <div className="flex items-center justify-between">
                  <span className="bg-[#EAF7EF] dark:bg-emerald-950/60 text-[#16734E] dark:text-emerald-300 text-[12px] font-semibold px-[10px] py-[3px] rounded-[100px]">
                    {dict.patient.messages[rx.status as keyof typeof dict.patient.messages]}
                  </span>
                  <span className="text-[11px] font-mono font-medium text-[#667085] dark:text-[#8b8b8b]">
                    {rx.id}
                  </span>
                </div>

                <div>
                  <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-snug">
                    {rx.title}
                  </h3>
                  {rx.dosageForm && (
                    <p className="text-[12px] text-[#667085] dark:text-[#bacfd7] mt-0.5">{rx.dosageForm}</p>
                  )}
                </div>

                <div className="p-[12px] rounded-[8px] bg-[#F5F8FC] dark:bg-[#2b2b2b] border border-[#D8DFEB]/60 dark:border-[#292b2f] flex flex-col gap-[4px]">
                  <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                    {dict.patient.messages["DOSAGE & FREQUENCY"]}
                  </span>
                  <span className="text-[13px] text-[#02307D] dark:text-[#7cc1f3] font-bold">
                    {rx.dosage}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                      {dict.patient.messages.PRESCRIBED}
                    </span>
                    <span className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                      {formatDisplayDate(rx.prescribedDate)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                      {dict.patient.messages.DURATION}
                    </span>
                    <span className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                      {rx.duration || "—"}
                    </span>
                  </div>
                </div>

                <p className="text-[12px] text-[#667085] dark:text-[#8b8b8b]">
                  {dict.patient.messages["Related visit:"]} {rx.relatedVisit || "—"}
                </p>
              </div>

              <div className="pt-1 flex justify-start">
                <button
                  type="button"
                  onClick={() => setSelectedRecord(rx)}
                  className="h-[38px] px-[18px] rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[12px] font-bold transition-colors flex items-center gap-[8px] cursor-pointer shadow-xs"
                >
                  <Eye className="size-[15px]" />
                  {dict.patient.messages["View prescription"]}
                </button>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* SECTION 2: MEDICAL TESTS & REQUESTS (Figma Node 583:5989) */}
      <div className="flex flex-col gap-[20px] w-full" data-node-id="583:5989">
        <div className="flex items-start justify-between gap-[12px] min-h-[56px]">
          <div className="flex items-start gap-[12px]">
            <div className="size-[23px] text-[#078BDE] dark:text-[#34d8e1] shrink-0 mt-1">
              <FlaskConical className="size-[23px]" />
            </div>
            <div className="flex flex-col gap-[6px] text-start">
              <h2 className="text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-[1.25]">
                {dict.patient.messages["Medical Tests & Requests"]}
              </h2>
              <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans leading-[1.5]">
                {dict.patient.messages["Laboratory, imaging, and referral records associated with your visits."]}
              </p>
            </div>
          </div>
          <div className="bg-[#EFF8FE] dark:bg-[#078bde]/15 px-[12px] py-[5px] rounded-[100px] shrink-0">
            <span className="text-[13px] font-bold text-[#02307D] dark:text-[#7cc1f3] leading-normal">
              {activeRequests.length}
            </span>
          </div>
        </div>

        {activeRequests.length === 0 ? (
          <div className="bg-white dark:bg-[#3f4042] border border-dashed border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-6 text-center text-sm text-[#667085] dark:text-[#bacfd7]">
            {dict.patient.messages["No medical tests or diagnostic requests recorded yet."]}
          </div>
        ) : (
        <div className="flex flex-col gap-[16px] w-full">
          {activeRequests.map((req) => (
            <div
              key={req.id}
              className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-6 lg:p-[24px] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col gap-[16px] text-start w-full"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider font-mono">
                    {(dict.patient.messages[req.requestType as keyof typeof dict.patient.messages] || req.requestType || dict.patient.messages["LABORATORY TEST"]).toUpperCase()} • {req.id}
                  </span>
                  <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-snug">
                    {req.title}
                  </h3>
                </div>
                <span
                  className={`text-[12px] font-semibold px-[12px] py-[4px] rounded-[100px] shrink-0 ${
                    req.status === "Pending"
                      ? "bg-[#FFF6DE] dark:bg-amber-950/60 text-[#966000] dark:text-amber-300"
                      : "bg-[#EAF7EF] dark:bg-emerald-950/60 text-[#16734E] dark:text-emerald-300"
                  }`}
                >
                  {dict.patient.messages[req.status as keyof typeof dict.patient.messages]}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                    {dict.patient.messages["REQUEST DATE"]}
                  </span>
                  <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                    {formatDisplayDate(req.prescribedDate)}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                    {dict.patient.messages["RELATED VISIT"]}
                  </span>
                  <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                    {req.relatedVisit || "—"}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                    {dict.patient.messages["FOLLOW-UP DATE"]}
                  </span>
                  <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                    {formatDisplayDate(req.followUpDate)}
                  </span>
                </div>
              </div>

              <div className="pt-1 flex justify-start">
                <button
                  type="button"
                  onClick={() => setSelectedRecord(req)}
                  className="h-[38px] px-[18px] rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[12px] font-bold transition-colors flex items-center gap-[8px] cursor-pointer shadow-xs"
                >
                  <Eye className="size-[15px]" />
                  {dict.patient.messages["View request"]}
                </button>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* Read-Only Modal */}
      <ReadonlyRecordModal
        item={selectedRecord}
        isOpen={Boolean(selectedRecord)}
        patientId={patientId}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
}
