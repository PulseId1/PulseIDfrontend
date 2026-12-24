"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { PatientNavbar } from "@/features/patient/components/patient-navbar";
import { PatientFooter } from "@/features/patient/components/patient-footer";
import { ClientTodayDate } from "@/components/common";
import { useAuth } from "@/lib/auth/auth-context";
import { DoctorService, PatientService } from "@/lib/api";
import { DemoService } from "@/lib/demo/demo-service";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, formatNumber, getLocalizedName, isMeaningfulText, pickLocalizedText } from "@/lib/i18n/formatters";

interface DirectoryDoctorItem {
  id: string;
  name: string;
  title: string;
  specialty: string;
  hospital: string;
  clinicAddress: string;
  clinicPhone: string;
  lastVisitDate: string;
  totalVisits: number;
  isCurrentlyAssociated: boolean;
  avatarUrl: string;
}

function DoctorCardAvatar({
  avatarUrl,
  name,
}: {
  readonly avatarUrl?: string;
  readonly name: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const imgFailed = !avatarUrl || failedUrl === avatarUrl;
  const initials =
    name
      .replace(/^Dr\.\s*/i, "")
      .split(/\s+/)
      .map((n) => n[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "DR";

  return (
    <div className="size-[60px] rounded-[100px] overflow-hidden relative bg-[#EBF5FF] dark:bg-[#2b2b2b] border border-[#D8DFEB] dark:border-[#292b2f] shrink-0 flex items-center justify-center">
      {!imgFailed ? (
        <Image
          src={avatarUrl}
          alt={name}
          fill
          unoptimized
          className="object-cover"
          onError={() => setFailedUrl(avatarUrl)}
        />
      ) : (
        <span className="text-base font-bold text-[#078BDE] dark:text-[#34d8e1] select-none">
          {initials}
        </span>
      )}
    </div>
  );
}

export default function MyDoctorsPage() {
  const { isDemo, userId } = useAuth();
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  const [doctors, setDoctors] = useState<DirectoryDoctorItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>("all");

  const resetKey = `${isDemo}:${userId ?? ""}:${language}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setLoadError(null);
    setDoctors([]);
  }

  useEffect(() => {
    if (isDemo) {
      const demoDocs = DemoService.getDoctorsForPatient();
      const demoReqs = DemoService.getAccessRequests();

      const mapped: DirectoryDoctorItem[] = demoDocs.map((doc) => {
        const reqMatch = demoReqs.find(
          (r) =>
            r.doctorId?.toLowerCase() === doc.id.toLowerCase() ||
            r.doctorName.toLowerCase() === doc.name.toLowerCase()
        );
        const associated = reqMatch
          ? reqMatch.status === "approved"
          : doc.isCurrentlyAssociated;

        return {
          id: doc.id,
          name: language === "ar" ? doc.nameAr : doc.name,
          title: language === "ar" ? doc.titleAr : doc.title,
          specialty: language === "ar" ? doc.specialtyAr : doc.specialty,
          hospital: language === "ar" ? doc.hospitalAr : doc.hospital,
          clinicAddress: doc.clinicAddress,
          clinicPhone: doc.clinicPhone,
          lastVisitDate: doc.lastVisitDate,
          totalVisits: doc.totalVisits,
          isCurrentlyAssociated: associated,
          avatarUrl: doc.avatarUrl,
        };
      });

      const timer = setTimeout(() => {
        setDoctors(mapped);
        setIsLoading(false);
      }, 0);
      return () => clearTimeout(timer);
    }

    let cancelled = false;

    async function loadLiveDoctors() {
      if (!userId) return;
      setIsLoading(true);
      try {
        const [reqResult, allDoctorsResult] = await Promise.allSettled([
          PatientService.getPatientRequestsAll(userId),
          DoctorService.getAllDoctors(1, 100),
        ]);

        if (cancelled) return;

        const rawRequests =
          reqResult.status === "fulfilled" && Array.isArray(reqResult.value)
            ? reqResult.value
            : [];
        const catalogDoctors =
          allDoctorsResult.status === "fulfilled" && Array.isArray(allDoctorsResult.value)
            ? allDoctorsResult.value
            : [];

        const doctorCatalogMap = new Map(
          catalogDoctors.map((d) => [d.id.toLowerCase(), d])
        );

        const associatedMap = new Map<string, DirectoryDoctorItem>();

        for (const req of rawRequests) {
          const rawDocId =
            typeof req.doctorId === "string" && req.doctorId.trim()
              ? req.doctorId.trim()
              : "";
          if (!rawDocId) continue;

          const existing = associatedMap.get(rawDocId.toLowerCase());
          const catalogDoc = doctorCatalogMap.get(rawDocId.toLowerCase());
          const statusId = typeof req.statusId === "number" ? req.statusId : undefined;
          const isApproved = statusId === 2;
          const reqDate = typeof req.date === "string" ? req.date : "";

          if (existing) {
            if (isApproved) existing.isCurrentlyAssociated = true;
            if (reqDate && (!existing.lastVisitDate || reqDate > existing.lastVisitDate)) {
              existing.lastVisitDate = reqDate;
            }
            continue;
          }

          const rawNameFallback = isMeaningfulText(
            typeof req.doctorName === "string" ? req.doctorName : null
          )
            ? String(req.doctorName).trim()
            : messages["Attending Doctor"];
          const localizedReqName = pickLocalizedText(
            typeof req.doctorNameEn === "string" ? req.doctorNameEn : null,
            typeof req.doctorNameAr === "string" ? req.doctorNameAr : null,
            language,
            rawNameFallback
          );

          associatedMap.set(rawDocId.toLowerCase(), {
            id: catalogDoc?.id || rawDocId,
            name: catalogDoc
              ? getLocalizedName(catalogDoc, language, localizedReqName)
              : localizedReqName,
            title: messages["Registered Physician"],
            specialty:
              [req.doctorSpecialty, req.specialization].find((v) =>
                isMeaningfulText(typeof v === "string" ? v : null)
              )?.toString().trim() || messages["Clinical Care"],
            hospital:
              [req.hospitalClinic, req.clinic_Hospital].find((v) =>
                isMeaningfulText(typeof v === "string" ? v : null)
              )?.toString().trim() ||
              catalogDoc?.address ||
              messages["Authorized Clinical Network"],
            clinicAddress: catalogDoc?.address || messages["Not listed"],
            clinicPhone: catalogDoc?.phone || messages["Not listed"],
            lastVisitDate: reqDate,
            totalVisits: 0,
            isCurrentlyAssociated: isApproved,
            avatarUrl: "",
          });
        }

        setDoctors(Array.from(associatedMap.values()));
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : messages["Failed to load doctor profile."]
          );
          setDoctors([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadLiveDoctors();
    return () => {
      cancelled = true;
    };
  }, [isDemo, language, messages, userId]);

  const specialties = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((d) => d.specialty).filter(Boolean)));
    return unique;
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      if (selectedSpecialty !== "all" && doc.specialty !== selectedSpecialty) {
        return false;
      }
      if (!q) return true;
      return (
        doc.name.toLowerCase().includes(q) ||
        doc.title.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        doc.hospital.toLowerCase().includes(q)
      );
    });
  }, [doctors, searchQuery, selectedSpecialty]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFD] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] selection:bg-[#0A7DC5]/30 selection:text-[#0A7DC5] transition-colors">
      <PatientNavbar />

      <main className="flex-1 w-full max-w-[1360px] xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 flex flex-col gap-6">
        {/* Back link */}
        <div>
          <Link
            href="/patient/access-requests"
            className="inline-flex items-center gap-[8px] text-[#02307D] dark:text-[#7cc1f3] text-[14px] font-semibold hover:opacity-80 transition-opacity"
          >
            <ArrowLeft className="size-[18px] rtl:rotate-180" />
            <span>{messages["Back to Access Requests"]}</span>
          </Link>
        </div>

        {/* Page Introduction */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-start">
          <div className="flex flex-col gap-1.5 max-w-[820px]">
            <h1 className="text-[28px] sm:text-[32px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-[1.25]">
              {messages["My Doctors"]}
            </h1>
            <p className="text-[15px] text-[#41474F] dark:text-[#bacfd7] font-sans leading-[1.5]">
              {messages["Physicians who have consulted on or requested access to your clinical profile."]}
            </p>
          </div>
          <ClientTodayDate className="text-[13px] font-normal text-[#667085] dark:text-[#8b8b8b] whitespace-nowrap shrink-0" />
        </div>

        {loadError && !isDemo && (
          <div className="w-full p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-300 text-xs sm:text-sm font-medium">
            {loadError}
          </div>
        )}

        {/* Search & Specialty Filter Bar */}
        <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[12px] p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-[460px]">
            <Search className="size-[16px] text-[#667085] dark:text-[#8b8b8b] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={messages["Search doctors by name, specialty, or hospital..."]}
              aria-label={messages["Search doctors by name, specialty, or hospital..."]}
              className="w-full h-[42px] ps-10 pe-3 rounded-[8px] bg-[#F5F8FC] dark:bg-[#2b2b2b] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSpecialty("all")}
              className={`px-3.5 py-2 rounded-[100px] text-[12px] font-semibold transition-colors cursor-pointer ${
                selectedSpecialty === "all"
                  ? "bg-[#078BDE] text-white"
                  : "bg-[#F5F8FC] dark:bg-[#2b2b2b] text-[#41474F] dark:text-[#bacfd7] hover:text-[#02307D] dark:hover:text-[#fbfeff]"
              }`}
            >
              {messages.All} ({formatNumber(doctors.length, language)})
            </button>
            {specialties.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => setSelectedSpecialty(spec)}
                className={`px-3.5 py-2 rounded-[100px] text-[12px] font-semibold transition-colors cursor-pointer ${
                  selectedSpecialty === spec
                    ? "bg-[#078BDE] text-white"
                    : "bg-[#F5F8FC] dark:bg-[#2b2b2b] text-[#41474F] dark:text-[#bacfd7] hover:text-[#02307D] dark:hover:text-[#fbfeff]"
                }`}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>

        {/* Doctors Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[12px] p-6 h-[290px] animate-pulse"
              />
            ))}
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[12px] p-10 text-center flex flex-col items-center gap-3">
            <Stethoscope className="size-8 text-[#078BDE] dark:text-[#34d8e1]" />
            <p className="text-sm text-[#667085] dark:text-[#bacfd7]">
              {messages["No doctors found matching your criteria."]}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[12px] p-6 shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col justify-between gap-5 text-start hover:border-[#078BDE]/60 transition-colors"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <DoctorCardAvatar avatarUrl={doc.avatarUrl} name={doc.name} />
                    <span
                      className={`px-[10px] py-[4px] rounded-[100px] text-[11px] font-semibold inline-flex items-center gap-1.5 shrink-0 ${
                        doc.isCurrentlyAssociated
                          ? "bg-[#EAF7EF] dark:bg-emerald-950/60 text-[#16734E] dark:text-emerald-300"
                          : "bg-[#F0F2F6] dark:bg-[#2b2b2b] text-[#596579] dark:text-[#bacfd7]"
                      }`}
                    >
                      {doc.isCurrentlyAssociated && <ShieldCheck className="size-[13px]" />}
                      {doc.isCurrentlyAssociated
                        ? messages["Currently associated"]
                        : messages.Recorded}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h2 className="text-[19px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-snug">
                      {doc.name}
                    </h2>
                    <p className="text-[13px] font-semibold text-[#02307D] dark:text-[#7cc1f3]">
                      {doc.title}
                    </p>
                    <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                      {doc.specialty}
                    </p>
                  </div>

                  <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] p-3 flex flex-col gap-2 text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                    <div className="flex items-center gap-2">
                      <Building2 className="size-[14px] text-[#078BDE] dark:text-[#34d8e1] shrink-0" />
                      <span className="truncate">{doc.hospital}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="size-[14px] text-[#667085] dark:text-[#8b8b8b] shrink-0" />
                      <span className="truncate">{doc.clinicAddress}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="size-[14px] text-[#667085] dark:text-[#8b8b8b] shrink-0" />
                      <span dir="ltr" className="font-mono">
                        {doc.clinicPhone}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[11px] text-[#667085] dark:text-[#8b8b8b]">
                        {messages["Total Visits"]}
                      </span>
                      <span className="text-[14px] font-bold text-[#02307D] dark:text-[#fbfeff] font-mono">
                        {formatNumber(doc.totalVisits, language, { minimumIntegerDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[11px] text-[#667085] dark:text-[#8b8b8b]">
                        {messages["Last Visit"]}
                      </span>
                      <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff] flex items-center gap-1">
                        <Calendar className="size-[12px] text-[#078BDE] dark:text-[#34d8e1]" />
                        {doc.lastVisitDate ? formatDate(doc.lastVisitDate, language) : "—"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#D8DFEB] dark:border-[#292b2f]">
                  <Link
                    href={`/patient/doctors/${encodeURIComponent(doc.id)}`}
                    className="w-full h-[40px] px-4 rounded-[8px] bg-[#078BDE] hover:bg-[#0677BE] text-white text-[13px] font-bold transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <span>{messages["View Doctor Profile"]}</span>
                    <ArrowRight className="size-[15px] rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <PatientFooter />
    </div>
  );
}
