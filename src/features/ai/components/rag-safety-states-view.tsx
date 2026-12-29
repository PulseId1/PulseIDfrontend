"use client";

import React from "react";
import Link from "next/link";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";
import { RAG_SAFETY_STATES } from "../data/demo-ai-data";
import { SafetyStateCard } from "./ai-shared-ui";

export function RagSafetyStatesView() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#01091e] text-[#0f172a] dark:text-[#e2e8f0] transition-colors">
      <Header />
      <main className="flex-1 w-full max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5 max-w-[680px]">
            <p className="text-[12px] font-semibold text-[#0284c7] dark:text-[#38bdf8]">
              PulseID Safety Architecture · Shared Across All Roles
            </p>
            <h1 className="font-heading text-[26px] sm:text-[32px] font-bold text-[#02307d] dark:text-white leading-tight">
              Clinical RAG Safety &amp; Evidence Catalog (6 States)
            </h1>
            <p className="text-[14px] text-[#475569] dark:text-[#94a3b8]">
              Standardized safety cards shared across Patient, Doctor, and Pharmacist workflows — zero uncited claims, zero silent failures.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/patient/ai"
              className="rounded-[8px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] px-3.5 py-2 text-[12px] font-bold text-[#02307d] dark:text-[#38bdf8] hover:opacity-90"
            >
              Patient AI
            </Link>
            <Link
              href="/doctor/ai"
              className="rounded-[8px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] px-3.5 py-2 text-[12px] font-bold text-[#02307d] dark:text-[#38bdf8] hover:opacity-90"
            >
              Doctor Co-Pilot
            </Link>
            <Link
              href="/pharmacist/ai"
              className="rounded-[8px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] px-3.5 py-2 text-[12px] font-bold text-[#02307d] dark:text-[#38bdf8] hover:opacity-90"
            >
              Pharmacist Gate
            </Link>
            <Link
              href="/admin/ai"
              className="rounded-[8px] bg-[#02307d] dark:bg-[#0284c7] px-3.5 py-2 text-[12px] font-bold text-white hover:opacity-90"
            >
              Admin Governance
            </Link>
          </div>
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
