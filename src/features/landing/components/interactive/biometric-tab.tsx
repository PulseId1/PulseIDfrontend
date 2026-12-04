"use client";

import React, { useState } from "react";
import Image from "next/image";
import { CheckIcon, LockIcon } from "./icons";
import { useLanguage } from "@/lib/i18n/language-context";
import { LtrText } from "@/components/ui/ltr-text";

export function BiometricTab() {
  const { dict } = useLanguage();
  const t = dict.landing.features.biometric;
  const [bioFingerScanning, setBioFingerScanning] = useState(false);
  const [bioFingerVerified, setBioFingerVerified] = useState(false);
  const [bioFaceScanning, setBioFaceScanning] = useState(false);
  const [bioFaceVerified, setBioFaceVerified] = useState(false);

  const handleTapFingerprint = () => {
    setBioFingerScanning(true);
    setTimeout(() => {
      setBioFingerScanning(false);
      setBioFingerVerified(true);
    }, 1000);
  };

  const handleTapFace = () => {
    setBioFaceScanning(true);
    setTimeout(() => {
      setBioFaceScanning(false);
      setBioFaceVerified(true);
    }, 1100);
  };

  return (
    <div className="w-full" data-node-id="665:4879">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Start 6 Columns: 2 Sensor Cards (Figma 665:4880) */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: Sign in to PulseID / Fingerprint */}
          <div
            onClick={handleTapFingerprint}
            className="bg-white dark:bg-[#3f4042] border-2 border-[#008fe5]/40 rounded-[20px] p-5 shadow-sm hover:shadow-md transition-all flex flex-col items-center justify-between text-center min-h-[420px] cursor-pointer group"
            data-node-id="665:4881"
          >
            <div>
              <h4 className="font-sans font-bold text-[16px] text-[#01091e] dark:text-[#fbfeff]">
                {t.card1Title}
              </h4>
              <p className="text-[12px] text-[#727272] dark:text-[#bacfd7] mt-0.5">{t.card1Subtitle}</p>
            </div>

            {/* Sensor Circle */}
            <div className="my-5 relative size-[140px] rounded-full border-2 border-[#078bde] border-dashed flex items-center justify-center bg-blue-50/30 dark:bg-[#2b2b2b] group-hover:bg-blue-50/70 dark:group-hover:bg-[#078bde]/15 transition-colors p-[14px]">
              {bioFingerScanning && (
                <div className="absolute inset-0 rounded-full border-4 border-cyan-400 animate-ping opacity-75" />
              )}
              <div className="relative size-[76px]">
                <Image
                  src="/assets/figma/fingerprint-sensor.svg"
                  alt={t.fingerAlt}
                  width={76}
                  height={76}
                  className="size-full"
                  unoptimized
                />
              </div>
            </div>

            <div className="text-start w-full text-[11px] text-[#01091e] dark:text-[#fbfeff] border-t border-slate-100 dark:border-[#292b2f] pt-3">
              <div className="mb-2 text-center">
                <span
                  className={`inline-block font-bold text-[12px] px-3 py-1 rounded-full ${
                    bioFingerVerified
                      ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                      : bioFingerScanning
                      ? "bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 animate-pulse"
                      : "bg-slate-100 dark:bg-[#2b2b2b] text-slate-600 dark:text-[#bacfd7]"
                  }`}
                >
                  {bioFingerVerified ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckIcon className="size-3.5" />
                      <span>{t.fingerVerified}</span>
                    </span>
                  ) : bioFingerScanning ? (
                    t.fingerScanning
                  ) : (
                    t.readyToScan
                  )}
                </span>
              </div>
              <p className="leading-snug">
                <span className="font-bold">{t.dataUsedLabel}</span>
                <span className="text-[#41474f] dark:text-[#bacfd7]">
                  {t.fingerPrivacyNote}
                </span>
              </p>
            </div>
          </div>

          {/* Card 2: Face verification */}
          <div
            onClick={handleTapFace}
            className="bg-white dark:bg-[#3f4042] border-2 border-[#008fe5]/40 rounded-[20px] p-5 shadow-sm hover:shadow-md transition-all flex flex-col items-center justify-between text-center min-h-[420px] cursor-pointer group"
            data-node-id="665:4904"
          >
            <div>
              <h4 className="font-sans font-bold text-[16px] text-[#01091e] dark:text-[#fbfeff]">
                {t.card2Title}
              </h4>
              <p className="text-[12px] text-[#727272] dark:text-[#bacfd7] mt-0.5">{t.card2Subtitle}</p>
            </div>

            {/* Face Frame */}
            <div className="my-5 relative w-[120px] h-[160px] rounded-[38px] border-2 border-[#078bde] border-dashed flex items-center justify-center bg-blue-50/30 dark:bg-[#2b2b2b] group-hover:bg-blue-50/70 dark:group-hover:bg-[#078bde]/15 transition-colors overflow-hidden">
              {bioFaceScanning && (
                <div className="absolute inset-x-0 h-1 bg-cyan-400 shadow-[0_0_15px_#22d3ee] animate-[scanLaser_1.2s_ease-in-out_infinite]" />
              )}
              <div className="grid grid-cols-4 gap-2 opacity-60">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="size-1 rounded-full bg-[#078bde]" />
                ))}
              </div>
            </div>

            <div className="text-start w-full text-[11px] text-[#01091e] dark:text-[#fbfeff] border-t border-slate-100 dark:border-[#292b2f] pt-3">
              <div className="mb-2 text-center">
                <span
                  className={`inline-block font-bold text-[12px] px-3 py-1 rounded-full ${
                    bioFaceVerified
                      ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                      : bioFaceScanning
                      ? "bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 animate-pulse"
                      : "bg-slate-100 dark:bg-[#2b2b2b] text-slate-600 dark:text-[#bacfd7]"
                  }`}
                >
                  {bioFaceVerified ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckIcon className="size-3.5" />
                      <span>{t.faceVerified}</span>
                    </span>
                  ) : bioFaceScanning ? (
                    t.faceScanning
                  ) : (
                    t.readyToScan
                  )}
                </span>
              </div>
              <p className="leading-snug">
                <span className="font-bold">{t.dataUsedLabel}</span>
                <span className="text-[#41474f] dark:text-[#bacfd7]">
                  {t.facePrivacyNote}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* End 6 Columns: Security & Cryptographic Privacy Architecture */}
        <div className="lg:col-span-6 bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#292b2f]">
            <div>
              <span className="font-bold text-[16px] text-[#02307d] dark:text-[#fbfeff] block">
                {t.attestationTitle}
              </span>
              <span className="text-[12px] text-slate-500 dark:text-[#bacfd7]">
                {t.attestationSub}
              </span>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                bioFingerVerified || bioFaceVerified
                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                  : "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60"
              }`}
            >
              {bioFingerVerified || bioFaceVerified ? (
                <span className="inline-flex items-center gap-1">
                  <CheckIcon className="size-3.5" />
                  <span>{t.identityVerified}</span>
                </span>
              ) : (
                t.identityPending
              )}
            </span>
          </div>

          <div className="space-y-3 text-[12.5px] text-slate-700 dark:text-[#bacfd7]">
            <div className="p-3 bg-[#f8fbfe] dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] rounded-xl">
              <span className="font-bold text-slate-900 dark:text-[#fbfeff] block mb-1">
                {t.zeroStorageTitle}
              </span>
              <p className="text-slate-600 dark:text-[#bacfd7] text-[12px] leading-relaxed">
                {t.zeroStorageBody}
              </p>
            </div>

            <div className="p-3 bg-[#f8fbfe] dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] rounded-xl">
              <span className="font-bold text-slate-900 dark:text-[#fbfeff] block mb-1">
                {t.speedTitle}
              </span>
              <p className="text-slate-600 dark:text-[#bacfd7] text-[12px] leading-relaxed">
                {t.speedBody}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-[#292b2f] flex items-center justify-between text-[11.5px] text-slate-500 dark:text-[#bacfd7]">
            <span>{t.hardwareToken}</span>
            <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#078bde] font-bold">
              <LockIcon className="size-3.5" />
              <LtrText>AES-256 GCM</LtrText>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
