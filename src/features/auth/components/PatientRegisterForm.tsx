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
import { Loader2, ArrowRight, UserCheck, LogIn, Sparkles } from "lucide-react";

interface PatientRegisterFormProps {
  initialPhone?: string;
}

export function PatientRegisterForm({ initialPhone = "" }: PatientRegisterFormProps) {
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
  const [birthDate, setBirthDate] = useState("1995-06-15");
  const [gender, setGender] = useState<"male" | "female">("male");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitInFlightRef.current || isSuccess) return;

    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      newErrors.fullName = "Please enter your full legal name.";
    }
    if (!email.trim() || !email.includes("@")) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (!phone.trim() || !isEgyptianMobile(phone.trim())) {
      newErrors.phone = "Please enter a valid 11-digit Egyptian mobile number (010, 011, 012, or 015).";
    }
    if (!password.trim() || password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }
    if (!nationalId.trim() || nationalId.trim().length !== 14) {
      newErrors.nationalId = "National ID must be exactly 14 digits.";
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
      newErrors.terms = "You must agree to the Terms & Conditions and Privacy Policy.";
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
        const result = DemoService.registerDemoPatient({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          nationalId: nationalId.trim(),
          birthDate,
          gender,
          address: fullAddressString,
          state: stateName,
          city: cityName,
        });

        if (result.success && result.account) {
          setRegisteredAccount(result.account);
          setIsSuccess(true);
        } else {
          setErrors({
            form: result.error || "Demo patient registration failed. Please review the details.",
          });
        }
      }, 250);
      return;
    }

    // Live Cloud Run API registration (remains strictly unauthenticated)
    try {
      const result = await AuthService.registerPatient({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        nationalId: nationalId.trim(),
        phone: phone.trim(),
        birthDate,
        gender,
        country: "Egypt",
        state: stateName,
        city: cityName,
        address: fullAddressString,
        stateId: stateId || undefined,
        cityId: validCityId,
      });

      if (!isMountedRef.current) return;

      if (result.success) {
        enterBackendMode();
        setRegisteredAccount(null);
        setIsSuccess(true);
      } else {
        setErrors({
          form: result.error || "Patient registration failed on live backend.",
        });
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      setErrors({
        form:
          err instanceof Error
            ? err.message
            : "An unexpected error occurred during patient registration.",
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

      {/* Success Confirmation Modal / Card */}
      {isSuccess ? (
        <div className="w-full p-6 rounded-2xl bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] shadow-md flex flex-col gap-5 animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-xl shrink-0">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-[18px] text-[#02307D] dark:text-[#fbfeff]">
                Registration Complete!
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#bacfd7]">
                {registeredAccount
                  ? "Your patient identity has been created and saved in demo storage."
                  : "Your patient account has been registered on the PulseID backend. Sign in to load your live workspace."}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-[#bacfd7]">Patient Name:</span>
              <span className="font-bold text-slate-800 dark:text-[#fbfeff]">{registeredAccount?.fullName || fullName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-[#bacfd7]">National ID:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-[#fbfeff]">{registeredAccount?.nationalId || nationalId}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-[#bacfd7]">Mobile Number:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-[#fbfeff]">{registeredAccount?.phone || phone}</span>
            </div>
            {registeredAccount && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-[#bacfd7]">Demo Patient ID:</span>
                <span className="font-mono font-bold text-[#078BDE] dark:text-[#34d8e1]">{registeredAccount.id}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                router.push(
                  `/auth/login?registered=true&target=${registeredAccount ? "demo" : "live"}&phone=${encodeURIComponent(phone.trim())}&email=${encodeURIComponent(email.trim())}&role=patient`
                );
              }}
              className="flex-1 h-[48px] rounded-xl border border-[#078BDE] text-[#078BDE] dark:text-[#7cc1f3] hover:bg-sky-50 dark:hover:bg-[#078bde]/15 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>Log In With Your Account</span>
            </button>

            {registeredAccount && (
              <button
                type="button"
                onClick={() => {
                  loginDemo("patient", registeredAccount);
                  router.push("/patient");
                }}
                className="flex-1 h-[48px] rounded-xl bg-[#078BDE] hover:bg-[#0070B8] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all"
              >
                <span>Launch Patient Portal</span>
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
        <label htmlFor="patient-name" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
          Full Legal Name (English)
        </label>
        <input
          id="patient-name"
          type="text"
          placeholder="Enter full legal name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className={`w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border ${
            errors.fullName ? "border-red-500 dark:border-rose-500" : "border-[#E1E6ED] dark:border-[#292b2f]"
          } rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors`}
        />
        {errors.fullName && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.fullName}</p>}
      </div>

      {/* Email & Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="patient-email" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            Email Address
          </label>
          <input
            id="patient-email"
            type="email"
            placeholder="e.g. name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border ${
              errors.email ? "border-red-500 dark:border-rose-500" : "border-[#E1E6ED] dark:border-[#292b2f]"
            } rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors`}
          />
          {errors.email && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.email}</p>}
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="patient-phone" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            Mobile Number
          </label>
          <input
            id="patient-phone"
            type="tel"
            placeholder="e.g. 01012345678"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={`w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border ${
              errors.phone ? "border-red-500 dark:border-rose-500" : "border-[#E1E6ED] dark:border-[#292b2f]"
            } rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors font-mono`}
          />
          {errors.phone && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.phone}</p>}
        </div>
      </div>

      {/* National ID & Birth Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="patient-national-id" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            National ID Number (14 Digits)
          </label>
          <input
            id="patient-national-id"
            type="text"
            maxLength={14}
            placeholder="29501011234567"
            value={nationalId}
            onChange={(e) => setNationalId(e.target.value.replace(/\D/g, ""))}
            className={`w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border ${
              errors.nationalId ? "border-red-500 dark:border-rose-500" : "border-[#E1E6ED] dark:border-[#292b2f]"
            } rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors font-mono`}
          />
          {errors.nationalId && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.nationalId}</p>}
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="patient-dob" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            Date of Birth
          </label>
          <input
            id="patient-dob"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors"
          />
        </div>
      </div>

      {/* Password */}
      <div className="flex flex-col gap-1.5 w-full">
        <label htmlFor="patient-password" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
          Password
        </label>
        <div className="relative">
          <input
            id="patient-password"
            type={showPassword ? "text" : "password"}
            placeholder="Min. 6 characters"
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
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {errors.password && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.password}</p>}
      </div>

      {/* Gender Selection */}
      <div className="flex flex-col gap-1.5 w-full">
        <span className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">Gender</span>
        <div className="grid grid-cols-2 gap-3 w-full">
          <button
            type="button"
            onClick={() => setGender("male")}
            className={`h-[42px] rounded-xl text-[13px] font-medium flex items-center justify-center border transition-all ${
              gender === "male"
                ? "bg-blue-50/80 dark:bg-[#078bde]/20 border-[#078BDE] dark:border-[#34d8e1] text-[#02307D] dark:text-[#fbfeff] font-semibold"
                : "bg-white dark:bg-[#2b2b2b] border-[#E1E6ED] dark:border-[#292b2f] text-[#41474F] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#3f4042]"
            }`}
          >
            Male
          </button>
          <button
            type="button"
            onClick={() => setGender("female")}
            className={`h-[42px] rounded-xl text-[13px] font-medium flex items-center justify-center border transition-all ${
              gender === "female"
                ? "bg-blue-50/80 dark:bg-[#078bde]/20 border-[#078BDE] dark:border-[#34d8e1] text-[#02307D] dark:text-[#fbfeff] font-semibold"
                : "bg-white dark:bg-[#2b2b2b] border-[#E1E6ED] dark:border-[#292b2f] text-[#41474F] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#3f4042]"
            }`}
          >
            Female
          </button>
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

      {/* Residential Address */}
      <div className="flex flex-col gap-1.5 w-full">
        <label htmlFor="patient-address" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
          Street Address / District (Optional)
        </label>
        <input
          id="patient-address"
          type="text"
          placeholder="e.g. 14 El-Tahrir Street"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors"
        />
      </div>

      {/* Terms & Conditions */}
      <div className="flex items-start gap-2.5 pt-1">
        <input
          id="patient-terms"
          type="checkbox"
          checked={agreedToTerms}
          onChange={(e) => setAgreedToTerms(e.target.checked)}
          className="mt-1 w-4 h-4 rounded border-[#E1E6ED] dark:border-[#292b2f] dark:bg-[#2b2b2b] text-[#078BDE] focus:ring-[#078BDE]"
        />
        <label htmlFor="patient-terms" className="text-[12px] text-[#41474F] dark:text-[#bacfd7] leading-snug cursor-pointer select-none">
          I agree to the{" "}
          <Link href="/terms" target="_blank" className="text-[#078BDE] dark:text-[#7cc1f3] underline hover:text-[#02307D] dark:hover:text-[#34d8e1]">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/privacy" target="_blank" className="text-[#078BDE] dark:text-[#7cc1f3] underline hover:text-[#02307D] dark:hover:text-[#34d8e1]">
            Privacy Policy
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
            <span>Creating Patient Account...</span>
          </>
        ) : (
          <span>Create Patient Identity</span>
        )}
      </button>
    </form>
    )}
  </div>
  );
}
