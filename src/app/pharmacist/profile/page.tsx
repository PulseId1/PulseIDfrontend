"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, ArrowRight } from "lucide-react";
import { PharmacistNavbar } from "@/features/pharmacist/pharmacist-navbar";
import { AiMedicalAssistantDrawer } from "@/features/pharmacist/ai-medical-assistant-drawer";
import { Footer } from "@/components/common";
import { useAuth } from "@/lib/auth/auth-context";
import { AccountService, PharmacistService, PharmacyService } from "@/lib/api";
import type { UserAddUpdateDoctorDTO, IncomingPrescriptionDTO, OTCDTO } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import {
  ProfileHeading,
  ProfileOverviewBanner,
  PersonalContactInfoCards,
  ProfessionalInfoCard,
  PharmacistJoinRequestsSection,
  AccountSettingsCard,
} from "@/features/pharmacist";

interface RecentActivityPreview {
  id: string;
  patientName: string;
  patientId: string;
  medications: string;
  reference: string;
  date: string;
  kind: "rx" | "otc";
  status: string;
}

const DEMO_RECENT_ACTIVITIES: RecentActivityPreview[] = [
  {
    id: "RX-261218-041",
    patientName: "Nour Hassan",
    patientId: "PID-6724-EGY",
    medications: "Amoxicillin 500 mg · Paracetamol 500 mg",
    reference: "RX-261218-041",
    date: "2026-12-18",
    kind: "rx",
    status: "Dispensed",
  },
  {
    id: "OTC-261218-019",
    patientName: "Omar El-Sayed",
    patientId: "PID-3051-EGY",
    medications: "Cetirizine 10 mg · Saline nasal spray",
    reference: "OTC-261218-019",
    date: "2026-12-18",
    kind: "otc",
    status: "Dispensed",
  },
  {
    id: "RX-261217-087",
    patientName: "Mariam Fathy",
    patientId: "PID-9186-EGY",
    medications: "Metformin 500 mg · Vitamin D3 1,000 IU",
    reference: "RX-261217-087",
    date: "2026-12-17",
    kind: "rx",
    status: "Dispensed",
  },
];

export default function PharmacistProfilePage() {
  const { dict, dir, language, isRtl } = useLanguage();
  const isAr = language === "ar";
  const t = dict.pharmacist.profile;
  const { isDemo, userId, userName } = useAuth();
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [liveRawProfile, setLiveRawProfile] = useState<UserAddUpdateDoctorDTO | null>(null);
  const [verificationStatusId, setVerificationStatusId] = useState<number | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarFeedback, setAvatarFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [recentActivities, setRecentActivities] = useState<RecentActivityPreview[]>([]);

  const [liveProfile, setLiveProfile] = useState<{
    fullName?: string;
    dob?: string;
    gender?: string;
    nationalId?: string;
    phone?: string;
    email?: string;
    address?: string;
    license?: string;
    pharmacyName?: string;
    pulseId?: string;
    profileImageUrl?: string;
  } | null>(null);

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setProfileError(null);
    setLiveRawProfile(null);
    setLiveProfile(null);
    setVerificationStatusId(null);
    setAvatarFeedback(null);
    setRecentActivities([]);
  }

  useEffect(() => {
    if (isDemo || !userId) return;
    let active = true;

    Promise.allSettled([
      PharmacistService.getPharmacistById(userId),
      AccountService.getVerification(),
      PharmacyService.getIncomingPrescriptions({ pageNumber: 1, pageSize: 3 }),
      PharmacyService.getOtcHistory({ pageNumber: 1, pageSize: 3 }),
    ]).then(([phmRes, verRes, rxRes, otcRes]) => {
      if (!active) return;
      if (phmRes.status === "fulfilled" && phmRes.value) {
        const phm = phmRes.value;
        setProfileError(null);
        setLiveRawProfile(phm);
        setLiveProfile({
          fullName: phm.nameEn || phm.nameAr || userName || t.signedInPharmacist,
          dob: phm.birthDate ? String(phm.birthDate).slice(0, 10) : undefined,
          gender:
            phm.genderTypeId === 2
              ? "Female"
              : phm.genderTypeId === 1
              ? "Male"
              : undefined,
          nationalId: phm.nationalId || undefined,
          phone: phm.phone || undefined,
          email: phm.email || undefined,
          address: phm.address || undefined,
          license: phm.license || phm.medicalLicenseName || undefined,
          pharmacyName: phm.pharmacyName || phm.clinic_Hospital || undefined,
          pulseId: phm.id ? String(phm.id) : userId,
          profileImageUrl: phm.profileImageUrl || undefined,
        });
        if (typeof phm.verificationStatusId === "number") {
          setVerificationStatusId(phm.verificationStatusId);
        }
      } else {
        setProfileError(t.profileLoadFailure);
      }

      if (verRes.status === "fulfilled" && verRes.value && typeof verRes.value.verificationStatusId === "number") {
        setVerificationStatusId(verRes.value.verificationStatusId);
      }

      const items: RecentActivityPreview[] = [];
      if (rxRes.status === "fulfilled") {
        (rxRes.value.result || []).forEach((rx: IncomingPrescriptionDTO, idx: number) => {
          items.push({
            id: `rx-${rx.id ?? idx}`,
            patientName: rx.patientNameEn || rx.patientNameAr || rx.patientId || (isAr ? "مريض" : "Patient"),
            patientId: rx.patientId || "—",
            medications: rx.name || (isAr ? "وصفة طبية" : "Prescription"),
            reference: `RX-${rx.id ?? idx + 1}`,
            date: rx.dispensedDate || rx.date || "",
            kind: "rx",
            status: rx.statusId === 2 ? (isAr ? "تم الصرف" : "Dispensed") : (isAr ? "قيد الانتظار" : "Pending"),
          });
        });
      }
      if (otcRes.status === "fulfilled") {
        (otcRes.value.result || []).forEach((otc: OTCDTO, idx: number) => {
          items.push({
            id: `otc-${otc.id ?? idx}`,
            patientName: otc.patientId || (isAr ? "مريض عابر" : "Walk-in"),
            patientId: otc.patientId || "—",
            medications: otc.name || "OTC",
            reference: `OTC-${otc.id ?? idx + 1}`,
            date: otc.date || "",
            kind: "otc",
            status: isAr ? "تم الصرف" : "Dispensed",
          });
        });
      }
      items.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      setRecentActivities(items.slice(0, 3));
    });

    return () => {
      active = false;
    };
  }, [isDemo, userId, userName, t.profileLoadFailure, t.signedInPharmacist, isAr]);

  const resolvedName = isDemo
    ? "Dr. Ahmed Hassan"
    : liveProfile?.fullName || userName || t.signedInPharmacist;

  const resolvedPharmacyName = isDemo
    ? "Al-Shifa Clinical Pharmacy Network"
    : liveProfile?.pharmacyName || t.pharmacyNetworkName;

  const handleAvatarSelect = async (file: File) => {
    if (isDemo) {
      setAvatarFeedback({
        type: "success",
        message: isAr ? "تمت محاكاة تحديث الصورة في الوضع التجريبي." : "Profile photo preview updated in Demo Mode.",
      });
      return;
    }
    setIsUploadingAvatar(true);
    setAvatarFeedback(null);
    const res = await AccountService.uploadProfileImage(file);
    setIsUploadingAvatar(false);
    if (!res.success) {
      setAvatarFeedback({
        type: "error",
        message: res.error || (isAr ? "فشل رفع الصورة على الخادم." : "Failed to upload profile photo to backend."),
      });
      return;
    }
    setLiveProfile((prev) => ({ ...(prev || {}), profileImageUrl: res.url || prev?.profileImageUrl }));
    setAvatarFeedback({
      type: "success",
      message: isAr ? "تم تحديث الصورة الشخصية بنجاح." : "Profile photo updated successfully.",
    });
  };

  const displayedActivities = isDemo ? DEMO_RECENT_ACTIVITIES : recentActivities;

  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-[#41474F] dark:text-[#bacfd7] flex flex-col font-sans selection:bg-[#078BDE]/30 selection:text-[#078BDE]"
      data-node-id="1206:21187"
      data-name="Pharmacist Information"
    >
      <PharmacistNavbar onOpenAiAssistant={() => setAiAssistantOpen(true)} />

      <main
        className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-[40px] flex flex-col gap-[36px]"
        data-name="Profile content"
      >
        <ProfileHeading />

        {profileError && !isDemo && (
          <div role="alert" aria-live="assertive" className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-medium">
            {profileError}
          </div>
        )}

        <ProfileOverviewBanner
          fullName={resolvedName}
          roleLabel={isDemo ? t.pharmacySuperAdmin : t.registeredPharmacist}
          pulseId={isDemo ? "PID-8924-EGY" : liveProfile?.pulseId || userId || "—"}
          facilityName={resolvedPharmacyName}
          avatarUrl={isDemo ? "/assets/pharmacist/1af2086220affecd5f498aeca93f64918a91bf86.png" : liveProfile?.profileImageUrl}
          verificationStatusId={isDemo ? 2 : verificationStatusId}
          isUploadingAvatar={isUploadingAvatar}
          avatarFeedback={avatarFeedback}
          onAvatarSelect={handleAvatarSelect}
        />

        <PersonalContactInfoCards
          key={`personal-${isDemo}-${resolvedName}-${liveProfile?.phone || ""}-${liveProfile?.dob || ""}-${liveProfile?.gender || ""}`}
          isDemo={isDemo}
          initialPersonal={{
            fullName: resolvedName,
            dob: isDemo ? "1992-03-15" : liveProfile?.dob,
            gender: isDemo ? "Male" : liveProfile?.gender,
            nationalId: isDemo ? "29203150101234" : liveProfile?.nationalId,
            address: liveProfile?.address,
          }}
          initialContact={{
            phone: liveProfile?.phone,
            email: liveProfile?.email,
          }}
          onSaveLive={async (updated) => {
            if (!userId) return;
            const cleanAddr =
              updated.address && updated.address !== "Not provided"
                ? updated.address
                : liveRawProfile?.address ?? undefined;
            const parsedDob =
              updated.dob && /^\d{4}-\d{2}-\d{2}/.test(updated.dob)
                ? `${updated.dob.slice(0, 10)}T00:00:00`
                : liveRawProfile?.birthDate ?? undefined;
            const parsedGender =
              updated.gender === "Female"
                ? 2
                : updated.gender === "Male"
                ? 1
                : liveRawProfile?.genderTypeId ?? undefined;
            const res = await PharmacistService.updatePharmacist({
              ...liveRawProfile,
              id: userId,
              nameAr: liveRawProfile?.nameAr || updated.fullName || resolvedName,
              nameEn: updated.fullName || liveRawProfile?.nameEn || resolvedName,
              birthDate: parsedDob,
              genderTypeId: parsedGender,
              nationalId: updated.nationalId || liveRawProfile?.nationalId || undefined,
              address: cleanAddr,
              phone: updated.phone || liveRawProfile?.phone || undefined,
              email: updated.email || liveRawProfile?.email || undefined,
              typeId: 3,
            });
            if (!res.success) {
              throw new Error(res.error || "Failed to update pharmacist profile.");
            }
            if (res.data) {
              setLiveRawProfile(res.data);
              setLiveProfile((prev) => ({
                ...(prev || {}),
                fullName: res.data?.nameEn || res.data?.nameAr || updated.fullName,
                dob: res.data?.birthDate ? String(res.data.birthDate).slice(0, 10) : updated.dob,
                gender:
                  res.data?.genderTypeId === 2
                    ? "Female"
                    : res.data?.genderTypeId === 1
                    ? "Male"
                    : updated.gender,
                nationalId: res.data?.nationalId || updated.nationalId,
                address: res.data?.address || cleanAddr,
                phone: res.data?.phone || updated.phone,
                email: res.data?.email || updated.email,
              }));
            }
          }}
        />

        <ProfessionalInfoCard
          key={`prof-${isDemo}-${liveProfile?.pharmacyName || ""}-${liveProfile?.license || ""}-${liveProfile?.address || ""}-${verificationStatusId ?? ""}`}
          isDemo={isDemo}
          verificationStatusId={isDemo ? 2 : verificationStatusId}
          initialInfo={{
            pharmacyName: isDemo ? undefined : liveProfile?.pharmacyName,
            licenseNumber: liveProfile?.license,
            registrationId: liveProfile?.pulseId || userId || undefined,
            address: liveProfile?.address,
          }}
          onSaveLive={async (updated) => {
            if (!userId) return;
            const res = await PharmacistService.updatePharmacist({
              ...liveRawProfile,
              id: userId,
              nameAr: liveRawProfile?.nameAr || resolvedName,
              nameEn: liveRawProfile?.nameEn || resolvedName,
              pharmacyName: updated.pharmacyName.trim() || undefined,
              clinic_Hospital: updated.pharmacyName.trim() || undefined,
              license:
                updated.licenseNumber && updated.licenseNumber !== "Not provided"
                  ? updated.licenseNumber.trim()
                  : liveRawProfile?.license ?? undefined,
              address:
                updated.address && updated.address !== "Not provided"
                  ? updated.address.trim()
                  : liveRawProfile?.address ?? undefined,
              typeId: 3,
            });
            if (!res.success) {
              throw new Error(res.error || "Failed to update pharmacy facility information.");
            }
            if (res.data) {
              setLiveRawProfile(res.data);
              setLiveProfile((prev) => ({
                ...(prev || {}),
                pharmacyName: res.data?.pharmacyName || res.data?.clinic_Hospital || updated.pharmacyName,
                license: res.data?.license || updated.licenseNumber,
                address: res.data?.address || updated.address,
              }));
            }
          }}
        />

        {/* My Recent Activities (Figma 1206:21187) */}
        <section
          className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] flex flex-col gap-5 p-6 rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] w-full"
          data-name="My Recent Activities"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="bg-[#f1f3ff] dark:bg-[#078bde]/15 flex items-center justify-center rounded-[8px] shrink-0 size-[36px]">
                <ClipboardList className="size-4 text-[#02307d] dark:text-[#7cc1f3]" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-[18px] sm:text-[20px] text-[#01091e] dark:text-[#fbfeff]">
                  {isAr ? "أحدث الأنشطة" : "My Recent Activities"}
                </h2>
                <p className="text-xs text-[#64748b] dark:text-[#bacfd7]">
                  {isAr
                    ? "تتبع عمليات صرف الوصفات الطبية والأدوية بدون وصفة."
                    : "Track your recent prescriptions and OTC dispensing activities."}
                </p>
              </div>
            </div>
            <Link
              href="/pharmacist/activities"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#078bde] hover:bg-[#0677bf] text-white text-xs font-semibold transition-colors shrink-0"
            >
              <span>{isAr ? "عرض الكل" : "See All"}</span>
              <ArrowRight className={`size-3.5 ${isRtl ? "rotate-180" : ""}`} />
            </Link>
          </div>

          {displayedActivities.length === 0 ? (
            <div className="py-6 text-center text-sm text-[#64748b] dark:text-[#bacfd7]">
              {isAr
                ? "لا توجد عمليات صرف مسجلة في حسابك بعد."
                : "No dispensing activities recorded on your live account yet."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {displayedActivities.map((item) => (
                <div
                  key={item.id}
                  className="border border-[#dde7ff] dark:border-[#292b2f] bg-[#fbfdff] dark:bg-[#2b2b2b] rounded-[10px] p-4 flex flex-col gap-3"
                >
                  <div>
                    <p className="font-bold text-sm text-[#01091e] dark:text-[#fbfeff]">
                      {item.patientName}
                    </p>
                    <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8] font-mono" dir="ltr">
                      {item.patientId}
                    </p>
                  </div>
                  <div className="text-xs">
                    <p className="text-[#64748b] dark:text-[#94a3b8]">{isAr ? "الأدوية" : "Medication(s)"}</p>
                    <p className="font-semibold text-[#01091e] dark:text-[#fbfeff] line-clamp-1">
                      {item.medications}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <p className="text-[#64748b] dark:text-[#94a3b8]">{isAr ? "المرجع" : "Reference"}</p>
                      <p className="font-semibold text-[#02307d] dark:text-[#7cc1f3] font-mono" dir="ltr">
                        {item.reference}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#64748b] dark:text-[#94a3b8]">{isAr ? "التاريخ" : "Dispensed on"}</p>
                      <p className="font-semibold text-[#01091e] dark:text-[#fbfeff]">
                        {item.date ? formatDate(item.date, language) : "—"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#e9effd] dark:border-[#3f4042]">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#e0f2fe] text-[#0369a1] dark:bg-sky-950/60 dark:text-sky-300">
                        {item.kind === "rx"
                          ? (isAr ? "وصفة طبية" : "Doctor Prescription")
                          : "OTC"}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#ecfdf5] text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-300">
                        {item.status}
                      </span>
                    </div>
                    <Link
                      href="/pharmacist/activities"
                      className="text-[11px] font-semibold text-[#078bde] hover:underline"
                    >
                      {isAr ? "التفاصيل" : "View Details"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <PharmacistJoinRequestsSection />

        <AccountSettingsCard />
      </main>

      <AiMedicalAssistantDrawer
        isOpen={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
        patientName={isDemo ? "Ahmed Hassan" : dict.pharmacist.dispense.selectedPatient}
        patientId={isDemo ? "PT-10482" : undefined}
      />

      <Footer />
    </div>
  );
}
