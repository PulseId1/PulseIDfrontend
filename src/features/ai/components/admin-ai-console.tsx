"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, Cpu, Database, Lock, Server, ShieldCheck } from "lucide-react";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";
import { useAuth } from "@/lib/auth/auth-context";
import { apiClient } from "@/lib/api/client";

interface HealthPayload {
  status?: string;
  database?: boolean;
  version?: string;
}

const SERVICE_CATALOG = [
  {
    name: "Core PulseID API",
    role: "Authentication, EHR & Consent Gateway",
    demoStatus: "200 OK · JWT & RBAC Active (Demo)",
  },
  {
    name: "Clinical RAG Service",
    role: "Drug-Interaction & Label Grounding",
    demoStatus: "Connected (Demo)",
  },
  {
    name: "Medical Synthesis Service",
    role: "Clinical Summarization Engine",
    demoStatus: "Connected (Demo)",
  },
  {
    name: "Prescription OCR Vision Service",
    role: "Handwriting Extraction & Normalization",
    demoStatus: "Connected (Demo)",
  },
];

export function AdminAiConsole() {
  const { isDemo } = useAuth();
  const [liveApiStatus, setLiveApiStatus] = useState<string>("Checking...");
  const [liveDbHealthy, setLiveDbHealthy] = useState<boolean | null>(null);

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    apiClient
      .get<HealthPayload>("/api/v1/Health", { skipAuth: true })
      .then((res) => {
        if (!active) return;
        const ok = res.data?.status === "ok";
        setLiveDbHealthy(Boolean(res.data?.database));
        setLiveApiStatus(
          ok
            ? `HTTP 200 · DB ${res.data?.database ? "Connected" : "Degraded"}`
            : "Reachable (Status Unknown)"
        );
      })
      .catch(() => {
        if (!active) return;
        setLiveDbHealthy(false);
        setLiveApiStatus("Unreachable / Degraded");
      });
    return () => {
      active = false;
    };
  }, [isDemo]);

  const kpis = isDemo
    ? [
        {
          value: "Demo",
          label: "RAG Safety Suite",
          sub: "Simulated benchmark fixture",
          icon: ShieldCheck,
        },
        {
          value: "Demo",
          label: "Inference Latency",
          sub: "Simulated median response",
          icon: Cpu,
        },
        {
          value: "Demo",
          label: "Drug & SPL Registry",
          sub: "Simulated reference index",
          icon: Database,
        },
        {
          value: "0",
          label: "Unauthorized PHI Reads",
          sub: "Simulated RBAC boundary",
          icon: Activity,
        },
      ]
    : [
        {
          value: "Not Connected",
          label: "RAG Safety Suite",
          sub: "Requires dedicated AI telemetry API",
          icon: ShieldCheck,
        },
        {
          value: "Not Connected",
          label: "Inference Latency",
          sub: "Requires AI observability endpoint",
          icon: Cpu,
        },
        {
          value: liveDbHealthy ? "DB Online" : "Pending",
          label: "Core API Health",
          sub: liveApiStatus,
          icon: Database,
        },
        {
          value: "Not Connected",
          label: "Unauthorized PHI Reads",
          sub: "Zero-PHI audit feed not yet exposed",
          icon: Activity,
        },
      ];

  return (
    <div
      data-node-id="1268:7937"
      className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#01091e] text-[#0f172a] dark:text-[#e2e8f0] transition-colors"
    >
      <Header />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5 max-w-[680px]">
            <p className="text-[13px] font-medium text-[#0284c7] dark:text-[#38bdf8]">
              Admin Workspace / AI Governance, Zero-PHI Consent Audit &amp; Cloud Run Telemetry
            </p>
            <h1 className="font-heading text-[26px] sm:text-[28px] font-bold text-[#02307d] dark:text-white leading-tight">
              AI Operations, RBAC Audit &amp; Cloud Health Console
            </h1>
            <p className="text-[14px] text-[#475569] dark:text-[#94a3b8]">
              Strict operational telemetry — zero access to patient clinical records, prescription images, or chat content
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/pharmacy"
              className="rounded-[8px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] px-3.5 py-2 text-[12px] font-bold text-[#02307d] dark:text-[#38bdf8]"
            >
              Pharmacy Admin
            </Link>
            <Link
              href="/ai/safety-states"
              className="rounded-[8px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] px-3.5 py-2 text-[12px] font-bold text-[#02307d] dark:text-[#38bdf8]"
            >
              Safety States (6)
            </Link>
            <Link
              href="/"
              className="rounded-[8px] bg-[#02307d] dark:bg-[#0284c7] px-3.5 py-2 text-[12px] font-bold text-white"
            >
              Back to Portal Home
            </Link>
          </div>
        </div>

        <div
          data-node-id="1268:7947"
          className="rounded-[12px] border border-[#93c5fd] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] px-[18px] py-[12px] flex flex-col sm:flex-row sm:items-center gap-[14px]"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#02307d] px-3 py-1.5 text-[11px] font-bold text-white w-fit shrink-0">
            <Lock className="size-3.5" />
            HTTP 403 · ZERO-PHI BOUNDARY
          </span>
          <p className="text-[13px] font-medium text-[#1e3a8a] dark:text-[#bae6fd]">
            Admin role (UserType = 4) is blocked in AIAssistantController from ScanAndChat or querying PatientId records. Logs store correlation IDs, HTTP status, and latency only.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[22px] font-bold text-[#02307d] dark:text-white">
                    {kpi.value}
                  </span>
                  <span className="size-9 rounded-[10px] bg-[#eff6ff] dark:bg-[#08223a] flex items-center justify-center text-[#0284c7] dark:text-[#38bdf8]">
                    <Icon className="size-5" />
                  </span>
                </div>
                <p className="text-[14px] font-bold text-[#0f172a] dark:text-white">
                  {kpi.label}
                </p>
                <p className="text-[12px] text-[#475569] dark:text-[#94a3b8]">
                  {kpi.sub}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-7 rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Server className="size-5 text-[#0284c7] dark:text-[#38bdf8]" />
                <h2 className="text-[17px] font-bold text-[#0f172a] dark:text-white">
                  Platform Services Status
                </h2>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  isDemo
                    ? "bg-[#ecfdf5] dark:bg-[#052e24] text-[#047857] dark:text-[#6ee7b7]"
                    : "bg-[#eff6ff] dark:bg-[#08223a] text-[#02307d] dark:text-[#38bdf8]"
                }`}
              >
                {isDemo ? "Demo Simulation Active" : `Core API: ${liveApiStatus}`}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {SERVICE_CATALOG.map((srv, i) => (
                <div
                  key={srv.name}
                  className="rounded-[12px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-[#f8fafc] dark:bg-[#08152b] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-[13px] font-bold text-[#0f172a] dark:text-white">
                      {srv.name}
                    </p>
                    <p className="text-[11px] text-[#475569] dark:text-[#94a3b8]">
                      {srv.role}
                    </p>
                  </div>
                  <span className="rounded-full border border-[#cbd5e1] dark:border-[#334155] bg-white dark:bg-[#0d1b33] px-2.5 py-1 text-[11px] font-bold text-[#0f172a] dark:text-[#e2e8f0] w-fit">
                    {isDemo ? srv.demoStatus : i === 0 ? liveApiStatus : "Telemetry Endpoint Pending"}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[17px] font-bold text-[#0f172a] dark:text-white">
                Governance &amp; Safety Controls
              </h2>
              <span className="rounded-full bg-[#eff6ff] dark:bg-[#08223a] px-2.5 py-1 text-[11px] font-bold text-[#02307d] dark:text-[#38bdf8]">
                {isDemo ? "Demo Fixture" : "Live Policy"}
              </span>
            </div>

            <ul className="flex flex-col gap-3 text-[13px] leading-[19px] text-[#334155] dark:text-[#cbd5e1]">
              <li className="rounded-[10px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-[#f8fafc] dark:bg-[#08152b] p-3">
                • <strong>Zero-PHI Telemetry:</strong> Administrative logs must store correlation IDs, HTTP status codes, and latency only.
              </li>
              <li className="rounded-[10px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-[#f8fafc] dark:bg-[#08152b] p-3">
                • <strong>Human-in-the-Loop Gate:</strong> OCR extractions require explicit user confirmation via{" "}
                <code className="font-mono text-[11px]">ConfirmAndSave</code>.
              </li>
              <li className="rounded-[10px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-[#f8fafc] dark:bg-[#08152b] p-3">
                • <strong>Emergency Triage Notice:</strong> Red-flag symptoms direct users to emergency services (123) rather than waiting on AI synthesis.
              </li>
            </ul>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
