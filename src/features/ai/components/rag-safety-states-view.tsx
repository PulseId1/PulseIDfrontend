"use client";

import React from "react";
import Link from "next/link";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";
import { useAuth } from "@/lib/auth/auth-context";
import { RAG_SAFETY_STATES } from "../data/demo-ai-data";
import { SafetyStateCard } from "./ai-shared-ui";

export function RagSafetyStatesView() {
  const { userRole } = useAuth();
  const backLink =
    userRole === "doctor"
      ? { href: "/doctor/ai", label: "Back to Doctor Co-Pilot" }
      : userRole === "pharmacist"
        ? { href: "/pharmacist/ai", label: "Back to Pharmacist Gate" }
        : userRole === "patient"
          ? { href: "/patient/ai", label: "Back to Patient AI" }
          : null;

  return (
    <div
      data-node-id="1268:7682"
      className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#01091e] text-[#0f172a] dark:text-[#e2e8f0] transition-colors"
    >
      <Header />
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5 max-w-[680px]">
            <p className="text-[13px] font-medium text-[#0284c7] dark:text-[#38bdf8]">
              PulseID Clinical RAG V2 / Deterministic Safety, Consent &amp; Recovery Component System
            </p>
            <h1 className="font-heading text-[26px] sm:text-[28px] font-bold text-[#02307d] dark:text-white leading-tight">
              Clinical RAG Guardrails &amp; Edge-State UI Catalog (6 States)
            </h1>
            <p className="text-[14px] text-[#475569] dark:text-[#94a3b8]">
              Standardized safety cards shared across Patient, Doctor, and Pharmacist workflows — zero uncited claims, zero silent failures
            </p>
          </div>

          {backLink && (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={backLink.href}
                className="rounded-[8px] bg-[#02307d] dark:bg-[#0284c7] px-3.5 py-2 text-[12px] font-bold text-white hover:opacity-90"
              >
                {backLink.label}
              </Link>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {RAG_SAFETY_STATES.map((state) => (
            <SafetyStateCard key={state.id} state={state} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
