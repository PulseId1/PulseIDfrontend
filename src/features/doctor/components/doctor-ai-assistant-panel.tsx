"use client";

import React, { useState } from "react";
import { ArrowUpRight, FileText, Sparkles } from "lucide-react";
import { AiOcrService } from "@/lib/api";

interface SourceCitation {
  id: string;
  label: string;
  detail: string;
  target: "overview" | "records" | "dicom";
}

interface QaExchange {
  question: string;
  answer: string;
  timestampNote: string;
  sources: SourceCitation[];
}

interface DoctorAiAssistantPanelProps {
  patientName: string;
  patientId: string;
  isDemo?: boolean;
  onClose: () => void;
  onNavigateSource: (target: "overview" | "records" | "dicom") => void;
}

const CHART_PROMPTS = [
  "Summarize this patient's medical history.",
  "What are the patient's current medications?",
  "Show the latest laboratory results.",
  "Are there any documented allergies?",
  "What changed since the last visit?",
  "Explain the shared radiology report.",
];

function buildGroundedAnswer(question: string, patientName: string, patientId: string): QaExchange {
  const lower = question.toLowerCase();

  if (lower.includes("medication") || lower.includes("prescription")) {
    return {
      question,
      answer: `Active documented medications for ${patientName} (${patientId}):\n• Lisinopril 10 mg — 1 tablet orally once daily in the morning (Dr. Sherif Mansour, 15 Jan 2025).\n• Metformin 500 mg tablet — twice daily with meals (ongoing; reviewed 28 Oct 2026).\n• Cholecalciferol (Vitamin D3) 50,000 IU — once weekly for 8 weeks (28 Oct 2026).\n• Ventolin inhaler 100 mcg — 2 puffs PRN (Dr. Mariam Adel, 20 Nov 2024).`,
      timestampNote: "Grounded in Prescription Ledger • Latest review 28 Oct 2026",
      sources: [
        { id: "RX-2025-0115", label: "Lisinopril 10 mg", detail: "Dr. Sherif Mansour • 15 Jan 2025", target: "records" },
        { id: "RX-0408-01", label: "Metformin 500 mg", detail: "Endocrinology Visit VIS-1028", target: "overview" },
        { id: "RX-2024-1120", label: "Ventolin inhaler • 100 mcg", detail: "Dr. Mariam Adel • 20 Nov 2024", target: "records" },
      ],
    };
  }

  if (lower.includes("lab") || lower.includes("result") || lower.includes("biomarker")) {
    return {
      question,
      answer: `Latest verified Blood Chemistry & Metabolic Panel (Collected 12 Feb 2025 at Example Care Laboratory):\n• Hemoglobin: 14.8 g/dL (Normal: 13.5–17.5)\n• White Blood Cells: 6.8 ×10⁹/L (Normal: 4.0–11.0)\n• Fasting Glucose: 97 mg/dL (Normal: 70–99)\n• LDL Cholesterol: 118 mg/dL (Borderline vs. <100 mg/dL threshold)\n• HbA1c: 5.4% in Feb 2025 panel; repeat HbA1c 6.8% noted in 28 Oct 2026 clinical follow-up.`,
      timestampNote: "Verified Lab Panel LAB-2025-0212 & Visit VIS-1028",
      sources: [
        { id: "LAB-2025-0212", label: "Blood Chemistry & CBC", detail: "Example Care Laboratory • 12 Feb 2025", target: "records" },
        { id: "VIS-1028", label: "28 Oct 2026 Progress Note", detail: "HbA1c 6.8%, BP 124/78 mmHg", target: "overview" },
      ],
    };
  }

  if (lower.includes("radiology") || lower.includes("x-ray") || lower.includes("chest")) {
    return {
      question,
      answer: `Chest X-ray · PA & Lateral (Record ID RAD-2025-0842, performed 10 Feb 2025 at Example Imaging Center, reported by Dr. Nadia Ali):\n• Lungs are clear of acute focal infiltrates, consolidation, or pleural effusion.\n• Cardiothoracic ratio within normal limits (<0.5). Sharp costophrenic angles.\n• Final Impression: No acute cardiopulmonary abnormality detected.`,
      timestampNote: "Verified Radiology Report RAD-2025-0842",
      sources: [
        { id: "RAD-2025-0842", label: "Chest X-ray · PA & lateral", detail: "Dr. Nadia Ali • DICOM Study Attached", target: "dicom" },
      ],
    };
  }

  if (lower.includes("allerg")) {
    return {
      question,
      answer: `No severe anaphylactic drug allergies are documented against Metformin or Lisinopril in shared records. Two mild intolerances / monitoring notes appear in Medical Information; confirm direct patient history prior to initiating sulfonamides or NSAIDs.`,
      timestampNote: "Checked against Allergies & Intolerances chart section",
      sources: [
        { id: "MED-ALLERGY", label: "Medical Information · Allergies", detail: "Shared Patient Profile", target: "overview" },
      ],
    };
  }

  if (lower.includes("changed") || lower.includes("last visit")) {
    return {
      question,
      answer: `Key clinical updates between 15 Jul 2026 (VIS-0715) and 28 Oct 2026 (VIS-1028):\n• Glycemic trajectory improved to HbA1c 6.8% (BP 124/78 mmHg).\n• Cholecalciferol 50,000 IU weekly added for Vitamin D deficiency.\n• Follow-up orders placed for repeat HbA1c prior to 28 Jan 2027 and Nutrition & Dietetics counseling.`,
      timestampNote: "Comparing VIS-0715 and VIS-1028 consultation entries",
      sources: [
        { id: "VIS-1028", label: "28 Oct 2026 Consultation", detail: "Dr. Laila Mostafa • Dar Al Fouad", target: "overview" },
        { id: "VIS-0715", label: "15 Jul 2026 Consultation", detail: "Baseline comparison note", target: "overview" },
      ],
    };
  }

  return {
    question,
    answer: `Clinical Chart Summary for ${patientName} (${patientId}):\n• Active Diagnoses: Mild hypertension (Jan 2025), Mild intermittent asthma (Nov 2024), Type 2 diabetes mellitus (monitored 2026); resolved Pneumonia episode (Sep 2023).\n• Recent Diagnostics: Final Chest X-ray with no acute cardiopulmonary findings (10 Feb 2025) and CBC/Metabolic panel showing Borderline LDL 118 mg/dL (12 Feb 2025).\n• Active Care Plan: Lisinopril 10 mg daily, Metformin 500 mg BID, Vitamin D3 supplementation, and scheduled HbA1c re-evaluation.`,
    timestampNote: "Synthesized strictly from authorized shared records",
    sources: [
      { id: "VIS-1028", label: "Endocrinology Visit Timeline", detail: "3 recorded consultations", target: "overview" },
      { id: "LAB-2025-0212", label: "Laboratory Panel (Feb 2025)", detail: "Borderline LDL 118 mg/dL", target: "records" },
      { id: "RAD-2025-0842", label: "Chest X-ray Report", detail: "No acute abnormality", target: "dicom" },
    ],
  };
}

export function DoctorAiAssistantPanel({
  patientName,
  patientId,
  isDemo = false,
  onClose,
  onNavigateSource,
}: DoctorAiAssistantPanelProps) {
  const [questionInput, setQuestionInput] = useState("");
  const [conversation, setConversation] = useState<QaExchange[]>([]);

  const [isLoadingAi, setIsLoadingAi] = useState(false);

  const submitQuestion = async (rawText?: string) => {
    const query = (rawText ?? questionInput).trim();
    if (!query || isLoadingAi) return;
    if (!rawText) setQuestionInput("");

    if (!isDemo) {
      setIsLoadingAi(true);
      const res = await AiOcrService.chat({
        message: query,
        patientId: patientId || undefined,
      });
      setIsLoadingAi(false);
      setConversation((prev) => [
        ...prev,
        {
          question: query,
          answer:
            res.success && res.data?.reply
              ? res.data.reply
              : res.error ||
                `Clinical AI synthesis for ${patientName} (${patientId}) is currently unavailable.`,
          timestampNote: res.success
            ? res.data?.consentVerified
              ? "Consent verified • Generated by PulseID AI service"
              : "Generated by PulseID AI service"
            : "Live AI request failed • No synthetic answer generated",
          sources: [],
        },
      ]);
      return;
    }
    const response = buildGroundedAnswer(query, patientName, patientId);
    setConversation((prev) => [...prev, response]);
  };

  const activeSources =
    conversation.length > 0 ? conversation[conversation.length - 1].sources : [];

  return (
    <div
      className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[14px] overflow-hidden shadow-sm text-start w-full"
      data-node-id="423:6415"
    >
      {/* Solid #078BDE Header Banner matching Figma Node 423:6415 */}
      <div className="bg-[#078BDE] text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-[20px] font-bold tracking-tight flex items-center gap-2">
            AI Medical Assistant
          </h3>
          <p className="text-[12px] text-sky-100">
            {patientName} • {patientId} &nbsp;/&nbsp; Patient clinical workspace
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-[8px] bg-white dark:bg-[#2b2b2b] hover:bg-sky-50 dark:hover:bg-[#3f4042] text-[#01091E] dark:text-[#fbfeff] text-[12px] font-bold cursor-pointer transition-colors shadow-2xs"
        >
          Close assistant
        </button>
      </div>

      {/* Patient Context Bar */}
      <div className="px-6 py-3 bg-[#F8FAFD] dark:bg-[#2b2b2b] border-b border-[#E6ECF5] dark:border-[#292b2f] flex flex-wrap items-center gap-x-6 gap-y-1 text-[12px]">
        <span className="font-bold uppercase tracking-wider text-[#01091E] dark:text-[#fbfeff]">Patient Context</span>
        <span className="text-[#41474F] dark:text-[#bacfd7]">Shared medical information only</span>
        <span className="text-[#41474F] dark:text-[#bacfd7]">Same access as the treating doctor</span>
      </div>

      {/* Two-Column Clinical Workspace Body */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#F8FAFD]/40 dark:bg-[#0B192B]">
        {/* Left Column: Chart Prompts + Grounded Q&A + Composer */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Prompt List Card */}
          <div className="bg-white dark:bg-[#3f4042] border border-[#E2E8F0] dark:border-[#292b2f] rounded-[12px] p-5 space-y-3 shadow-2xs">
            <div>
              <h4 className="text-[15px] font-bold text-[#01091E] dark:text-[#fbfeff]">Ask about the shared chart</h4>
              <p className="text-[12px] text-[#667085] dark:text-[#bacfd7]">Choose a question or ask in your own words.</p>
            </div>
            <div className="flex flex-col gap-2">
              {CHART_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => submitQuestion(prompt)}
                  className="w-full text-start px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] dark:border-[#292b2f] bg-transparent dark:bg-[#2b2b2b] hover:border-[#078BDE] dark:hover:border-[#34d8e1] hover:bg-[#EFF8FE]/50 dark:hover:bg-[#078bde]/15 text-[13px] font-medium text-[#01091E] dark:text-[#fbfeff] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Grounded View / Active Responses */}
          {conversation.length === 0 ? (
            <div className="bg-white dark:bg-[#3f4042] border border-[#E2E8F0] dark:border-[#292b2f] rounded-[12px] p-5 space-y-2 shadow-2xs">
              <h4 className="text-[15px] font-bold text-[#01091E] dark:text-[#fbfeff]">A grounded view of this patient&apos;s chart</h4>
              <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-relaxed">
                Start with a question about medical history, current medicines, allergies, diagnoses or authorized diagnostic reports. Each answer identifies its medical sources.
              </p>
              <p className="text-[12px] text-[#667085] dark:text-[#8b8b8b]">No diagnosis or missing medical information is inferred.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {conversation.map((item, idx) => (
                <div key={idx} className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[12px] p-5 space-y-3 shadow-2xs">
                  <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100 dark:border-[#292b2f]">
                    <p className="text-[13px] font-bold text-[#02307D] dark:text-[#7cc1f3]">{item.question}</p>
                    {(isDemo || item.sources.length > 0) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[10px] font-bold text-[#078BDE] dark:text-[#34d8e1] shrink-0">
                        <Sparkles className="size-3" /> Chart-Grounded
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] text-[#1E293B] dark:text-[#eaedf6] whitespace-pre-line leading-relaxed">{item.answer}</p>
                  <p className="text-[11px] text-[#667085] dark:text-[#8b8b8b]">{item.timestampNote}</p>
                </div>
              ))}
            </div>
          )}

          {/* Ask a medical question Card */}
          <div className="bg-white dark:bg-[#3f4042] border border-[#E2E8F0] dark:border-[#292b2f] rounded-[12px] p-5 space-y-3 shadow-2xs">
            <label className="block text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff]">Ask a medical question</label>
            <div className="flex items-end gap-3 border border-[#E2E8F0] dark:border-[#292b2f] bg-transparent dark:bg-[#2b2b2b] rounded-[10px] p-3 focus-within:border-[#078BDE]">
              <textarea
                rows={2}
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    submitQuestion();
                  }
                }}
                placeholder="Ask about this patient's authorized medical data..."
                className="flex-1 bg-transparent text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] resize-none focus:outline-none"
              />
              <button
                type="button"
                onClick={() => submitQuestion()}
                className="px-4 h-9 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold cursor-pointer shrink-0"
              >
                Ask
              </button>
            </div>
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setConversation([]);
                  setQuestionInput("");
                }}
                className="px-4 py-2 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] hover:bg-slate-50 dark:hover:bg-[#4a4b4e] text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
              >
                New conversation
              </button>
              <p className="text-[11px] text-[#667085] dark:text-[#8b8b8b]">
                Answers use patient-authorized clinical information only.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Medical Sources */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-[#3f4042] border border-[#E2E8F0] dark:border-[#292b2f] rounded-[12px] p-5 space-y-4 shadow-2xs">
            <div>
              <h4 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">Medical sources</h4>
              <p className="text-[12px] text-[#667085] dark:text-[#bacfd7] mt-1">Only sources available to you can be used or opened.</p>
              <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7] mt-1">Source citations will appear with the answer.</p>
            </div>

            <div className="rounded-[10px] border border-[#E2E8F0] dark:border-[#292b2f] bg-[#F8FAFD] dark:bg-[#2b2b2b] p-4 space-y-1.5">
              <p className="text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff]">Grounded in the available chart</p>
              <p className="text-[11px] text-[#667085] dark:text-[#bacfd7] leading-relaxed">
                Documented facts are cited. AI explanations are labeled. Missing timestamps, conflicting entries and unavailable records are called out—not filled in.
              </p>
            </div>

            {activeSources.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#8b8b8b]">
                  Referenced Chart Sources ({activeSources.length})
                </p>
                {activeSources.map((src) => (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => onNavigateSource(src.target)}
                    className="w-full p-3 rounded-[8px] border border-[#D0DEFF] dark:border-[#078bde]/30 bg-[#EFF8FE]/60 dark:bg-[#078bde]/15 hover:bg-[#EFF8FE] dark:hover:bg-[#078bde]/25 text-start flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold text-[#02307D] dark:text-[#7cc1f3] flex items-center gap-1.5 truncate">
                        <FileText className="size-3.5 text-[#078BDE] dark:text-[#34d8e1] shrink-0" />
                        {src.label}
                      </p>
                      <p className="text-[11px] text-[#667085] dark:text-[#bacfd7] truncate">{src.detail}</p>
                    </div>
                    <ArrowUpRight className="size-3.5 text-[#078BDE] dark:text-[#34d8e1] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Clinical Disclaimer matching Figma Node 423:6532 */}
      <div
        className="px-6 py-4 bg-white dark:bg-[#3f4042] border-t border-[#E6ECF5] dark:border-[#292b2f] space-y-1"
        data-node-id="423:6532"
      >
        <p className="text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff]">
          AI supports clinical review. It does not replace the doctor&apos;s professional judgment.
        </p>
        <p className="text-[11px] text-[#667085] dark:text-[#bacfd7]">
          Review source records before acting. Responses may be incomplete when information is missing or access is limited. AI does not create diagnoses or modify the patient chart.
        </p>
      </div>
    </div>
  );
}

