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
import {
  Loader2,
  Upload,
  FileCheck,
  X,
  Sparkles,
  UserCheck,
  ArrowRight,
  LogIn,
  Pill,
} from "lucide-react";

interface PharmacistRegisterFormProps {
  initialPhone?: string;
}

export function PharmacistRegisterForm({ initialPhone = "" }: PharmacistRegisterFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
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
  const [birthDate, setBirthDate] = useState("1988-06-15");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [pharmacyName, setPharmacyName] = useState("");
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

  const [license, setLicense] = useState("");
  const [pharmacyLicenseFile, setPharmacyLicenseFile] = useState<File | null>(null);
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
        [field]: "Allowed file types: PDF, PNG, JPG.",
      }));
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        [field]: "File size exceeds 10MB limit.",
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

    if (!fullName.trim()) newErrors.fullName = "Please enter your full legal name.";
    if (!email.trim() || !email.includes("@")) newErrors.email = "Please enter a valid email address.";
    if (!phone.trim() || !isEgyptianMobile(phone.trim())) {
      newErrors.phone = "Please enter a valid 11-digit Egyptian mobile number (010, 011, 012, or 015).";
    }
    if (!password.trim() || password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }
    if (!nationalId.trim() || nationalId.trim().length !== 14) {
      newErrors.nationalId = "National ID must be exactly 14 digits.";
    }
    if (!license.trim()) {
      newErrors.license = "Please enter your Egyptian Pharmacists Syndicate License Number.";
    }
    if (stateId !== null && lookupMeta.isLoadingCities) {
      newErrors.city = "Please wait for cities to finish loading before submitting.";
    } else if (
      cityId !== null &&
      (stateId === null ||
        lookupMeta.stateId !== stateId ||
        !lookupMeta.availableCityIds.includes(cityId))
    ) {
      newErrors.city = "Selected city does not belong to the selected state. Please re-select.";
    } else if (
      stateId !== null &&
      !lookupMeta.isLoadingCities &&
      !lookupMeta.citiesError &&
      lookupMeta.availableCityIds.length > 0 &&
      cityId === null
    ) {
      newErrors.city = "Please select a city for the selected state.";
    }
    if (!agreedToTerms) {
      newErrors.terms = "You must agree to the Terms & Conditions and Compliance Guidelines.";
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
      pharmacyName.trim(),
      address.trim(),
      cityName.trim(),
      stateName.trim(),
      "Egypt",
    ]
      .filter(Boolean)
      .join(", ");

    if (authTarget === "demo") {
      demoTimerRef.current = setTimeout(() => {
        submitInFlightRef.current = false;
        if (!isMountedRef.current) return;
        setIsSubmitting(false);
        const result = DemoService.registerDemoPharmacist({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          nationalId: nationalId.trim(),
          birthDate,
          gender,
          license: license.trim(),
          pharmacyName: pharmacyName.trim() || "PulseID Partner Pharmacy",
          clinicAddress: fullAddressString,
          address: fullAddressString,
          state: stateName,
          city: cityName,
          medicalLicenseName: pharmacyLicenseFile?.name,
          medicalLicenseSize: pharmacyLicenseFile?.size,
          professionalIdName: professionalIdFile?.name,
          professionalIdSize: professionalIdFile?.size,
        });

        if (result.success && result.account) {
          setRegisteredAccount(result.account);
          setIsSuccess(true);
        } else {
          setErrors({
            form: result.error || "Pharmacist registration failed in demo storage.",
          });
        }
      }, 250);
      return;
    }

    // Live Cloud Run API registration (remains strictly unauthenticated)
    try {
      const result = await AuthService.registerPharmacist({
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
        pharmacyLicenseFile: pharmacyLicenseFile || undefined,
        professionalIdFile: professionalIdFile || undefined,
        pharmacyLicenseName: pharmacyLicenseFile?.name,
        professionalIdName: professionalIdFile?.name,
      });

      if (!isMountedRef.current) return;

      if (result.success) {
        enterBackendMode();
        setRegisteredAccount(null);
        setIsSuccess(true);
      } else {
        setErrors({
          form: result.error || "Pharmacist registration failed on live backend.",
        });
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      setErrors({
        form:
          err instanceof Error
            ? err.message
            : "An unexpected error occurred during pharmacist registration.",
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
          Environment:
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
            Demo Sandbox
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
            Live Cloud Run API
          </button>
        </div>
      </div>

      {isSuccess ? (
        <div className="w-full p-6 rounded-2xl bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] shadow-md flex flex-col gap-5 animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-[18px] text-[#02307D] dark:text-[#fbfeff]">
                Pharmacist Registration Complete
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#bacfd7]">
                Your pharmacist account ({registeredAccount ? "Demo Sandbox" : "Live API, TypeId 3"}) has been registered.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                router.push(
                  `/auth/login?registered=true&target=${registeredAccount ? "demo" : "live"}&phone=${encodeURIComponent(phone.trim())}&email=${encodeURIComponent(email.trim())}&role=pharmacist`
                )
              }
              className="flex-1 h-[48px] rounded-xl border border-[#078BDE] text-[#078BDE] dark:text-[#7cc1f3] hover:bg-sky-50 dark:hover:bg-[#078bde]/15 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In With Email</span>
            </button>

            {registeredAccount && (
              <button
                type="button"
                onClick={() => {
                  loginDemo("pharmacist", registeredAccount);
                  router.push("/pharmacist");
                }}
                className="flex-1 h-[48px] rounded-xl bg-[#078BDE] hover:bg-[#0070B8] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all"
              >
                <span>Launch Pharmacist Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full" noValidate>
          {errors.form && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-rose-950/60 border border-red-200 dark:border-rose-800/60 text-red-700 dark:text-rose-300 text-xs font-medium">
              {errors.form}
            </div>
          )}

          {authTarget === "live" && (
            <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-[#078bde]/15 border border-blue-200 dark:border-[#078bde]/30 text-[11px] text-[#02307D] dark:text-[#bacfd7] flex items-center gap-2">
              <Pill className="w-4 h-4 text-[#078BDE] dark:text-[#34d8e1] shrink-0" />
              <span>
                Registers via <code>POST /api/v1/Registration/Registration</code> (<code>TypeId=3</code>). Omit files if testing while backend cloud storage is unconfigured.
              </span>
            </div>
          )}

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="phm-fullname" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">
              Full Legal Name
            </label>
            <input
              id="phm-fullname"
              type="text"
              placeholder="e.g. Full Legal Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1]"
            />
            {errors.fullName && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.fullName}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="phm-email" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">
                Email Address (used for Login)
              </label>
              <input
                id="phm-email"
                type="email"
                placeholder="pharmacist@pharmacy.eg"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1]"
              />
              {errors.email && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.email}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="phm-phone" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">
                Egyptian Mobile Number
              </label>
              <input
                id="phm-phone"
                type="tel"
                placeholder="01012345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1]"
              />
              {errors.phone && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="phm-nid" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">
                National ID (14 digits)
              </label>
              <input
                id="phm-nid"
                type="text"
                maxLength={14}
                placeholder="29001010101234"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] font-mono text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1]"
              />
              {errors.nationalId && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.nationalId}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="phm-dob" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">
                Date of Birth
              </label>
              <input
                id="phm-dob"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="phm-license" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">
                Pharmacists Syndicate License No.
              </label>
              <input
                id="phm-license"
                type="text"
                placeholder="PHM-EG-20412"
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1]"
              />
              {errors.license && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.license}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="phm-pharmacy-name" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">
                Pharmacy Name (Optional)
              </label>
              <input
                id="phm-pharmacy-name"
                type="text"
                placeholder="e.g. PulseID Community Pharmacy"
                value={pharmacyName}
                onChange={(e) => setPharmacyName(e.target.value)}
                className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="phm-password" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="phm-password"
                type={showPassword ? "text" : "password"}
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-[46px] px-3.5 pr-16 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-xs font-semibold text-[#078BDE] dark:text-[#7cc1f3] cursor-pointer"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.password}</p>}
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <span className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">Gender</span>
            <div className="grid grid-cols-2 gap-3 w-full">
              {(["male", "female"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`h-[42px] rounded-xl text-[13px] font-medium flex items-center justify-center border transition-all capitalize cursor-pointer ${
                    gender === g
                      ? "bg-blue-50/80 dark:bg-[#078bde]/20 border-[#078BDE] dark:border-[#34d8e1] text-[#02307D] dark:text-[#fbfeff] font-semibold"
                      : "bg-white dark:bg-[#2b2b2b] border-[#E1E6ED] dark:border-[#292b2f] text-[#41474F] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#3f4042]"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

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

          <div className="flex flex-col gap-1.5">
            <label htmlFor="phm-address" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">
              Pharmacy Address (Optional)
            </label>
            <input
              id="phm-address"
              type="text"
              placeholder="e.g. 12 Gameat El-Dewal St."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1]"
            />
          </div>

          {/* Optional File Uploads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block mb-1">
                Pharmacy License (Optional PDF/JPG)
              </label>
              <label className="flex items-center justify-between h-[44px] px-3 rounded-xl border border-dashed border-[#078BDE]/50 bg-sky-50/40 dark:bg-[#2b2b2b] text-xs text-[#02307D] dark:text-[#7cc1f3] cursor-pointer">
                <span className="truncate flex items-center gap-1.5">
                  {pharmacyLicenseFile ? <FileCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> : <Upload className="w-4 h-4 text-[#078BDE] dark:text-[#34d8e1] shrink-0" />}
                  {pharmacyLicenseFile?.name || "Upload License"}
                </span>
                {pharmacyLicenseFile && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setPharmacyLicenseFile(null);
                    }}
                  >
                    <X className="w-3.5 h-3.5 text-slate-500 dark:text-[#bacfd7]" />
                  </button>
                )}
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    if (handleFileValidation(f, "licenseDoc")) setPharmacyLicenseFile(f);
                  }}
                />
              </label>
              {errors.licenseDoc && <p className="text-[11px] text-red-600 dark:text-rose-400 mt-1">{errors.licenseDoc}</p>}
            </div>

            <div>
              <label className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block mb-1">
                Syndicate Card (Optional PDF/JPG)
              </label>
              <label className="flex items-center justify-between h-[44px] px-3 rounded-xl border border-dashed border-[#078BDE]/50 bg-sky-50/40 dark:bg-[#2b2b2b] text-xs text-[#02307D] dark:text-[#7cc1f3] cursor-pointer">
                <span className="truncate flex items-center gap-1.5">
                  {professionalIdFile ? <FileCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> : <Upload className="w-4 h-4 text-[#078BDE] dark:text-[#34d8e1] shrink-0" />}
                  {professionalIdFile?.name || "Upload Syndicate ID"}
                </span>
                {professionalIdFile && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setProfessionalIdFile(null);
                    }}
                  >
                    <X className="w-3.5 h-3.5 text-slate-500 dark:text-[#bacfd7]" />
                  </button>
                )}
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    if (handleFileValidation(f, "syndicateDoc")) setProfessionalIdFile(f);
                  }}
                />
              </label>
              {errors.syndicateDoc && <p className="text-[11px] text-red-600 dark:text-rose-400 mt-1">{errors.syndicateDoc}</p>}
            </div>
          </div>

          <div className="flex items-start gap-2.5 pt-1">
            <input
              id="phm-terms"
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-[#E1E6ED] dark:border-[#292b2f] dark:bg-[#2b2b2b] text-[#078BDE]"
            />
            <label htmlFor="phm-terms" className="text-[12px] text-[#41474F] dark:text-[#bacfd7] leading-snug cursor-pointer">
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="text-[#078BDE] dark:text-[#7cc1f3] underline">
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link href="/privacy" target="_blank" className="text-[#078BDE] dark:text-[#7cc1f3] underline">
                Privacy Policy
              </Link>
              .
            </label>
          </div>
          {errors.terms && <p className="text-[11px] text-red-600 dark:text-rose-400 -mt-2">{errors.terms}</p>}

          <button
            type="submit"
            disabled={isSubmitting || isSuccess}
            className="w-full h-[50px] mt-1 bg-[#078BDE] hover:bg-[#0677BE] text-white font-semibold text-[15px] rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating Pharmacist Account...</span>
              </>
            ) : (
              <span>Create Pharmacist Account</span>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
