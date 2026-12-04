"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthService } from "@/lib/api/auth-service";
import { DemoService } from "@/lib/demo/demo-service";
import { DemoAccount } from "@/lib/demo/demo-data";
import { useAuth } from "@/lib/auth/auth-context";
import { isEgyptianMobile } from "../schemas/authValidation";
import { StateCitySelector, StateCityLookupMeta } from "./StateCitySelector";
import { Loader2, Upload, FileCheck, X, Sparkles, UserCheck, ArrowRight, LogIn } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { presentAuthError } from "../utils/present-auth-error";

interface DoctorRegisterFormProps {
  initialPhone?: string;
}

export function DoctorRegisterForm({ initialPhone = "" }: DoctorRegisterFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict, language } = useLanguage();
  const t = dict.auth;
  const registration = t.registration;
  const doctor = registration.doctor;
  const specialtyLabels: Record<string, string> = {
    "Pulmonology & Respiratory Medicine": t.specialties.pulmonology,
    "Cardiology & Cardiovascular Medicine": t.specialties.cardiology,
    "Internal Medicine": t.specialties.internalMedicine,
    "General Surgery": t.specialties.generalSurgery,
    "Pediatrics & Child Health": t.specialties.pediatrics,
    Neurology: t.specialties.neurology,
    "Orthopedic Surgery": t.specialties.orthopedics,
    Dermatology: t.specialties.dermatology,
  };
  const { loginDemo, enterBackendMode } = useAuth();

  const [authTarget, setAuthTarget] = useState<"demo" | "live">(() =>
    searchParams.get("target") === "demo" ? "demo" : "live"
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(initialPhone);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nationalId, setNationalId] = useState("");
  const [birthDate, setBirthDate] = useState("1985-04-12");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [specialty, setSpecialty] = useState("Pulmonology & Respiratory Medicine");
  const [hospitalAffiliation, setHospitalAffiliation] = useState("Kasr Al Ainy University Hospitals");
  const [address, setAddress] = useState("");
  const [stateName, setStateName] = useState("");
  const [cityName, setCityName] = useState("");
  const [stateId, setStateId] = useState<number | null>(null);
  const [cityId, setCityId] = useState<number | null>(null);
  const [lookupMeta, setLookupMeta] = useState<StateCityLookupMeta>({
    stateId: null,
    isLoadingStates: false,
    statesError: null,
    isLoadingCities: false,
    citiesError: null,
    availableCityIds: [],
  });

  // Professional Clinician Credentials
  const [license, setLicense] = useState("");
  const [medicalLicenseFile, setMedicalLicenseFile] = useState<File | null>(null);
  const [professionalIdFile, setProfessionalIdFile] = useState<File | null>(null);

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [registeredAccount, setRegisteredAccount] = useState<DemoAccount | null>(null);

  const submitInFlightRef = useRef(false);
  const demoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (demoTimerRef.current) {
        clearTimeout(demoTimerRef.current);
      }
    };
  }, []);

  const handleFileValidation = (file: File | null, field: "licenseDoc" | "syndicateDoc"): boolean => {
    if (!file) return true;
    const allowed = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
    if (!allowed.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        [field]: registration.allowedFiles,
      }));
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        [field]: registration.fileTooLarge,
      }));
      return false;
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitInFlightRef.current || isSuccess) return;

    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      newErrors.fullName = doctor.requiredName;
    }
    if (!email.trim() || !email.includes("@")) {
      newErrors.email = doctor.invalidEmail;
    }
    if (!phone.trim() || !isEgyptianMobile(phone.trim())) {
      newErrors.phone = t.validation.invalidPhone;
    }
    if (!password.trim() || password.length < 6) {
      newErrors.password = t.validation.shortPassword;
    }
    if (!nationalId.trim() || nationalId.trim().length !== 14) {
      newErrors.nationalId = t.validation.invalidNationalId;
    }
    if (!license.trim()) {
      newErrors.license = doctor.requiredLicense;
    }
    if (stateId !== null && lookupMeta.isLoadingCities) {
      newErrors.city = registration.waitForCities;
    } else if (
      cityId !== null &&
      (stateId === null ||
        lookupMeta.stateId !== stateId ||
        !lookupMeta.availableCityIds.includes(cityId))
    ) {
      newErrors.city = registration.cityStateMismatch;
    } else if (
      stateId !== null &&
      !lookupMeta.isLoadingCities &&
      !lookupMeta.citiesError &&
      lookupMeta.availableCityIds.length > 0 &&
      cityId === null
    ) {
      newErrors.city = registration.selectCity;
    }
    if (!agreedToTerms) {
      newErrors.terms = registration.termsDoctor;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    submitInFlightRef.current = true;
    setIsSubmitting(true);
    setErrors({});

    const validCityId =
      stateId !== null &&
      cityId !== null &&
      lookupMeta.stateId === stateId &&
      lookupMeta.availableCityIds.includes(cityId)
        ? cityId
        : undefined;

    const fullAddressString = [
      address.trim(),
      cityName.trim(),
      stateName.trim(),
      "Egypt",
    ]
      .filter(Boolean)
      .join(", ");

    if (authTarget === "demo") {
      // Offline Demo Sandbox registration
      demoTimerRef.current = setTimeout(() => {
        submitInFlightRef.current = false;
        if (!isMountedRef.current) return;
        setIsSubmitting(false);
        const result = DemoService.registerDemoDoctor({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          nationalId: nationalId.trim(),
          birthDate,
          gender,
          license: license.trim(),
          specialty,
          hospitalAffiliation,
          clinicAddress: fullAddressString,
          address: fullAddressString,
          state: stateName,
          city: cityName,
          medicalLicenseName: medicalLicenseFile?.name,
          medicalLicenseSize: medicalLicenseFile?.size,
          professionalIdName: professionalIdFile?.name,
          professionalIdSize: professionalIdFile?.size,
        });

        if (result.success && result.account) {
          setRegisteredAccount(result.account);
          setIsSuccess(true);
        } else {
          setErrors({
            form: result.error || doctor.registrationFailedDemo,
          });
        }
      }, 250);
      return;
    }

    // Live Cloud Run API registration (remains strictly unauthenticated)
    try {
      const result = await AuthService.registerDoctor({
        nameEn: fullName.trim(),
        nameAr: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        nationalId: nationalId.trim(),
        genderTypeId: gender === "male" ? 1 : 2,
        birthDate: `${birthDate}T00:00:00.000Z`,
        address: fullAddressString,
        license: license.trim(),
        stateId: stateId || undefined,
        cityId: validCityId,
        medicalLicenseFile: medicalLicenseFile || undefined,
        professionalIdFile: professionalIdFile || undefined,
        medicalLicenseName: medicalLicenseFile?.name,
        professionalIdName: professionalIdFile?.name,
      });

      if (!isMountedRef.current) return;

      if (result.success) {
        enterBackendMode();
        setRegisteredAccount(null);
        setIsSuccess(true);
      } else {
        setErrors({
          form: result.error
            ? presentAuthError(result.error, language, t.errorHandling)
            : doctor.registrationFailedLive,
        });
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      setErrors({
        form: presentAuthError(err, language, t.errorHandling),
      });
    } finally {
      submitInFlightRef.current = false;
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="w-full">
      {/* Environment Target Toggle */}
      <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] mb-5">
        <span className="text-[11px] font-bold text-slate-600 dark:text-[#bacfd7] uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          {registration.environment}
        </span>
        <div className="flex items-center gap-1 bg-white dark:bg-[#3f4042] p-0.5 rounded-lg border border-slate-200 dark:border-[#292b2f]">
          <button
            type="button"
            onClick={() => setAuthTarget("demo")}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
              authTarget === "demo"
                ? "bg-[#078BDE] text-white shadow-xs"
                : "text-slate-600 dark:text-[#bacfd7] hover:text-slate-900 dark:hover:text-[#fbfeff]"
            }`}
          >
            {registration.demo}
          </button>
          <button
            type="button"
            onClick={() => setAuthTarget("live")}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
              authTarget === "live"
                ? "bg-[#02307D] text-white shadow-xs"
                : "text-slate-600 dark:text-[#bacfd7] hover:text-slate-900 dark:hover:text-[#fbfeff]"
            }`}
          >
            {registration.live}
          </button>
        </div>
      </div>

      {/* Success Confirmation Modal / Card */}
      {isSuccess ? (
        <div className="w-full p-6 rounded-2xl bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] shadow-md flex flex-col gap-5 animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-[#078bde]/20 text-[#02307D] dark:text-[#7cc1f3] flex items-center justify-center font-bold text-xl shrink-0">
              <UserCheck className="w-6 h-6 text-[#078BDE] dark:text-[#34d8e1]" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-[18px] text-[#02307D] dark:text-[#fbfeff]">
                {registeredAccount ? doctor.verified : doctor.complete}
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#bacfd7]">
                {registeredAccount
                  ? doctor.demoSuccess
                  : doctor.liveSuccess}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-[#bacfd7]">{doctor.clinicianName}</span>
              <span className="font-bold text-slate-800 dark:text-[#fbfeff]">{registeredAccount?.fullName || fullName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-[#bacfd7]">{doctor.license}</span>
              <span className="font-mono font-bold text-indigo-700 dark:text-[#7cc1f3]">{registeredAccount?.license || license}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-[#bacfd7]">{doctor.specialty}</span>
              <span className="font-semibold text-slate-800 dark:text-[#fbfeff]">{specialtyLabels[registeredAccount?.specialty || specialty] || registeredAccount?.specialty || specialty}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-[#bacfd7]">{doctor.hospital}</span>
              <span className="text-slate-700 dark:text-[#eaedf6]">{registeredAccount?.hospitalAffiliation || hospitalAffiliation}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-[#bacfd7]">{t.fields.nationalId}:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-[#fbfeff]">{registeredAccount?.nationalId || nationalId}</span>
            </div>
            {registeredAccount && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-[#bacfd7]">{doctor.demoId}</span>
                <span className="font-mono font-bold text-[#078BDE] dark:text-[#34d8e1]">{registeredAccount.id}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                router.push(
                  `/auth/login?registered=true&target=${registeredAccount ? "demo" : "live"}&phone=${encodeURIComponent(phone.trim())}&email=${encodeURIComponent(email.trim())}&role=doctor`
                );
              }}
              className="flex-1 h-[48px] rounded-xl border border-[#078BDE] text-[#078BDE] dark:text-[#7cc1f3] hover:bg-sky-50 dark:hover:bg-[#078bde]/15 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>{doctor.logInCredentials}</span>
            </button>

            {registeredAccount && (
              <button
                type="button"
                onClick={() => {
                  loginDemo("doctor", registeredAccount);
                  router.push("/doctor");
                }}
                className="flex-1 h-[48px] rounded-xl bg-[#02307D] hover:bg-[#03449E] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all"
              >
                <span>{doctor.enterPortal}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full" noValidate>
          {/* Form Error Banner */}
          {errors.form && (
            <div className="w-full p-3.5 rounded-xl bg-red-50 dark:bg-rose-950/60 border border-red-200 dark:border-rose-800/60 text-red-700 dark:text-rose-300 text-xs">
              {errors.form}
            </div>
          )}

      {/* Full Name */}
      <div className="flex flex-col gap-1.5 w-full">
        <label htmlFor="doc-name" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
          {t.fields.clinicianNameEnglish}
        </label>
        <input
          id="doc-name"
          type="text"
          placeholder={t.placeholders.fullName}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className={`w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border ${
            errors.fullName ? "border-red-500 dark:border-rose-500" : "border-[#E1E6ED] dark:border-[#292b2f]"
          } rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors`}
        />
        {errors.fullName && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.fullName}</p>}
      </div>

      {/* Professional Email & Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="doc-email" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            {t.fields.professionalEmail}
          </label>
          <input
            id="doc-email"
            type="email"
            placeholder={t.placeholders.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border ${
              errors.email ? "border-red-500 dark:border-rose-500" : "border-[#E1E6ED] dark:border-[#292b2f]"
            } rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors`}
          />
          {errors.email && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.email}</p>}
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="doc-phone" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            {t.fields.phone}
          </label>
          <input
            id="doc-phone"
            type="tel"
            placeholder={t.placeholders.phone}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={`w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border ${
              errors.phone ? "border-red-500 dark:border-rose-500" : "border-[#E1E6ED] dark:border-[#292b2f]"
            } rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors font-mono`}
          />
          {errors.phone && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.phone}</p>}
        </div>
      </div>

      {/* Medical Syndicate License */}
      <div className="flex flex-col gap-1.5 w-full">
        <label htmlFor="doc-license" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
          {t.fields.medicalLicense}
        </label>
        <input
          id="doc-license"
          type="text"
          placeholder={t.placeholders.doctorLicense}
          value={license}
          onChange={(e) => setLicense(e.target.value)}
          className={`w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border ${
            errors.license ? "border-red-500 dark:border-rose-500" : "border-[#E1E6ED] dark:border-[#292b2f]"
          } rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors font-mono`}
        />
        {errors.license && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.license}</p>}
      </div>

      {/* National ID & Birth Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="doc-national-id" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            {t.fields.nationalIdExample}
          </label>
          <input
            id="doc-national-id"
            type="text"
            maxLength={14}
            placeholder={t.placeholders.nationalId}
            value={nationalId}
            onChange={(e) => setNationalId(e.target.value.replace(/\D/g, ""))}
            className={`w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border ${
              errors.nationalId ? "border-red-500 dark:border-rose-500" : "border-[#E1E6ED] dark:border-[#292b2f]"
            } rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors font-mono`}
          />
          {errors.nationalId && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.nationalId}</p>}
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="doc-dob" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            {t.fields.birthDate}
          </label>
          <input
            id="doc-dob"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors"
          />
        </div>
      </div>

      {/* Password */}
      <div className="flex flex-col gap-1.5 w-full">
        <label htmlFor="doc-password" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
          {t.fields.password}
        </label>
        <div className="relative">
          <input
            id="doc-password"
            type={showPassword ? "text" : "password"}
            placeholder={t.placeholders.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full h-[46px] pl-3.5 pr-11 bg-white dark:bg-[#2b2b2b] border ${
              errors.password ? "border-red-500 dark:border-rose-500" : "border-[#E1E6ED] dark:border-[#292b2f]"
            } rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#fbfeff] text-xs"
          >
            {showPassword ? registration.hide : registration.show}
          </button>
        </div>
        {errors.password && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.password}</p>}
      </div>

      {/* Gender Selection */}
      <div className="flex flex-col gap-1.5 w-full">
        <span className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">{t.fields.gender}</span>
        <div className="grid grid-cols-2 gap-3 w-full">
          <button
            type="button"
            aria-pressed={gender === "male"}
            onClick={() => setGender("male")}
            className={`h-[42px] rounded-xl text-[13px] font-medium flex items-center justify-center border transition-all ${
              gender === "male"
                ? "bg-blue-50/80 dark:bg-[#078bde]/20 border-[#078BDE] dark:border-[#34d8e1] text-[#02307D] dark:text-[#fbfeff] font-semibold"
                : "bg-white dark:bg-[#2b2b2b] border-[#E1E6ED] dark:border-[#292b2f] text-[#41474F] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#3f4042]"
            }`}
          >
            {t.fields.male}
          </button>
          <button
            type="button"
            aria-pressed={gender === "female"}
            onClick={() => setGender("female")}
            className={`h-[42px] rounded-xl text-[13px] font-medium flex items-center justify-center border transition-all ${
              gender === "female"
                ? "bg-blue-50/80 dark:bg-[#078bde]/20 border-[#078BDE] dark:border-[#34d8e1] text-[#02307D] dark:text-[#fbfeff] font-semibold"
                : "bg-white dark:bg-[#2b2b2b] border-[#E1E6ED] dark:border-[#292b2f] text-[#41474F] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#3f4042]"
            }`}
          >
            {t.fields.female}
          </button>
        </div>
      </div>

      {/* Specialty & Hospital Affiliation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="doc-specialty" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            {t.fields.doctorSpecialty}
          </label>
          <select
            id="doc-specialty"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors"
          >
            {Object.entries(specialtyLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="doc-affiliation" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            {t.fields.hospitalPrimary}
          </label>
          <input
            id="doc-affiliation"
            type="text"
            placeholder={t.placeholders.hospital}
            value={hospitalAffiliation}
            onChange={(e) => setHospitalAffiliation(e.target.value)}
            className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors"
          />
        </div>
      </div>

      {/* Dynamic API Reference Data: State & City */}
      <StateCitySelector
        mode={authTarget}
        selectedStateId={stateId}
        selectedCityId={cityId}
        onStateChange={(id, name) => {
          setStateId(id);
          setStateName(name);
          setCityId(null);
          setCityName("");
          setErrors((prev) => {
            const next = { ...prev };
            delete next.state;
            delete next.city;
            return next;
          });
        }}
        onCityChange={(id, name) => {
          setCityId(id);
          setCityName(name);
          setErrors((prev) => {
            const next = { ...prev };
            delete next.city;
            return next;
          });
        }}
        onLookupStateChange={setLookupMeta}
        errors={errors}
      />

      {/* Clinic / Hospital Address */}
      <div className="flex flex-col gap-1.5 w-full">
        <label htmlFor="doc-address" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
          {t.fields.doctorAddress}
        </label>
        <input
          id="doc-address"
          type="text"
          placeholder={t.placeholders.doctorAddress}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors"
        />
      </div>

      {/* Document Uploads: Multipart Form Data */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        {/* Medical License Document */}
        <div className="flex flex-col gap-1.5 w-full">
          <div className="flex items-center justify-between">
            <label className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
              {t.fields.practiceLicenseDocument}
            </label>
            {medicalLicenseFile && (
              <button
                type="button"
                onClick={() => setMedicalLicenseFile(null)}
                className="text-[11px] text-red-600 dark:text-rose-400 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" /> {t.fields.remove}
              </button>
            )}
          </div>
          <label className="flex flex-col items-center justify-center h-[76px] px-3 border border-dashed border-[#CBD5E1] dark:border-[#4b5563] rounded-xl bg-slate-50 dark:bg-[#2b2b2b] hover:bg-slate-100/70 dark:hover:bg-[#3f4042] transition-colors cursor-pointer">
            {medicalLicenseFile ? (
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs truncate max-w-full">
                <FileCheck className="w-4 h-4 shrink-0" />
                <span className="truncate">{medicalLicenseFile.name} ({(medicalLicenseFile.size / 1024).toFixed(0)} KB)</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 text-slate-500 dark:text-[#bacfd7] text-xs">
                <Upload className="w-4 h-4 text-[#078BDE] dark:text-[#34d8e1]" />
                <span>{registration.uploadLicense}</span>
              </div>
            )}
            <input
              type="file"
              aria-label={t.fields.practiceLicenseDocument}
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                if (handleFileValidation(file, "licenseDoc")) {
                  setMedicalLicenseFile(file);
                }
              }}
              className="hidden"
            />
          </label>
          {errors.licenseDoc && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.licenseDoc}</p>}
        </div>

        {/* Syndicate ID Document */}
        <div className="flex flex-col gap-1.5 w-full">
          <div className="flex items-center justify-between">
            <label className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
              {t.fields.syndicateCard}
            </label>
            {professionalIdFile && (
              <button
                type="button"
                onClick={() => setProfessionalIdFile(null)}
                className="text-[11px] text-red-600 dark:text-rose-400 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" /> {t.fields.remove}
              </button>
            )}
          </div>
          <label className="flex flex-col items-center justify-center h-[76px] px-3 border border-dashed border-[#CBD5E1] dark:border-[#4b5563] rounded-xl bg-slate-50 dark:bg-[#2b2b2b] hover:bg-slate-100/70 dark:hover:bg-[#3f4042] transition-colors cursor-pointer">
            {professionalIdFile ? (
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs truncate max-w-full">
                <FileCheck className="w-4 h-4 shrink-0" />
                <span className="truncate">{professionalIdFile.name} ({(professionalIdFile.size / 1024).toFixed(0)} KB)</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 text-slate-500 dark:text-[#bacfd7] text-xs">
                <Upload className="w-4 h-4 text-[#078BDE] dark:text-[#34d8e1]" />
                <span>{registration.uploadSyndicate}</span>
              </div>
            )}
            <input
              type="file"
              aria-label={t.fields.syndicateCard}
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                if (handleFileValidation(file, "syndicateDoc")) {
                  setProfessionalIdFile(file);
                }
              }}
              className="hidden"
            />
          </label>
          {errors.syndicateDoc && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.syndicateDoc}</p>}
        </div>
      </div>

      {/* Terms & Conditions */}
      <div className="flex items-start gap-2.5 pt-1">
        <input
          id="doc-terms"
          type="checkbox"
          checked={agreedToTerms}
          onChange={(e) => setAgreedToTerms(e.target.checked)}
          className="mt-1 w-4 h-4 rounded border-[#E1E6ED] dark:border-[#292b2f] dark:bg-[#2b2b2b] text-[#078BDE] focus:ring-[#078BDE]"
        />
        <label htmlFor="doc-terms" className="text-[12px] text-[#41474F] dark:text-[#bacfd7] leading-snug cursor-pointer select-none">
          {t.fields.doctorTermsLead}{" "}
          <Link href="/terms" target="_blank" className="text-[#078BDE] dark:text-[#7cc1f3] underline hover:text-[#02307D] dark:hover:text-[#34d8e1]">
            {t.fields.terms}
          </Link>{" "}
          {t.fields.and}{" "}
          <Link href="/privacy" target="_blank" className="text-[#078BDE] dark:text-[#7cc1f3] underline hover:text-[#02307D] dark:hover:text-[#34d8e1]">
            {t.fields.privacy}
          </Link>
          .
        </label>
      </div>
      {errors.terms && <p className="text-[11px] text-red-600 dark:text-rose-400 -mt-2">{errors.terms}</p>}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting || isSuccess}
        className="w-full h-[50px] mt-2 bg-[#078BDE] hover:bg-[#0677BE] active:bg-[#02307D] text-white font-semibold text-[15px] rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{registration.loadingDoctor}</span>
          </>
        ) : (
          <span>{registration.submitDoctor}</span>
        )}
      </button>
    </form>
    )}
  </div>
  );
}
