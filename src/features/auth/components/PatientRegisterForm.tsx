"use client";

import React, { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthService } from "@/lib/api/auth-service";
import { ReferenceService } from "@/lib/api/reference-service";
import type { CountriesDTO } from "@/lib/api/types";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { isEgyptianMobile } from "../schemas/authValidation";
import { StateCitySelector, StateCityLookupMeta } from "./StateCitySelector";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { getLocalizedName } from "@/lib/i18n/formatters";
import { presentAuthError } from "../utils/present-auth-error";

const emptySubscribe = () => () => {};

interface PatientRegisterFormProps {
  initialPhone?: string;
  initialEmail?: string;
}

export function PatientRegisterForm({
  initialPhone = "",
  initialEmail = "",
}: PatientRegisterFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict, language } = useLanguage();
  const t = dict.auth;
  const registration = t.registration;
  const patient = registration.patient;
  const { enterBackendMode } = useAuth();

  const authTarget: "demo" | "live" =
    searchParams.get("target") === "demo" ? "demo" : "live";
  const storedRegisterEmail = useSyncExternalStore(
    emptySubscribe,
    () => localStorage.getItem("pulseid_register_email") || "",
    () => ""
  );
  const [fullName, setFullName] = useState("");
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const email = emailInput ?? (initialEmail || searchParams.get("email") || storedRegisterEmail);
  const [phone, setPhone] = useState(initialPhone);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nationalId, setNationalId] = useState("");
  const [birthDate, setBirthDate] = useState("1995-06-15");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [address, setAddress] = useState("");
  const [countries, setCountries] = useState<CountriesDTO[]>([]);
  const [countryId, setCountryId] = useState<number | undefined>(undefined);
  const [countryName, setCountryName] = useState("Egypt");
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

  useEffect(() => {
    if (authTarget === "demo") {
      return;
    }
    let cancelled = false;
    ReferenceService.getCountries()
      .then((countryList) => {
        if (cancelled || countryList.length === 0) return;
        setCountries(countryList);
        const defaultCountry =
          countryList.find((c) => /egypt|مصر/i.test(`${c.nameEn ?? ""} ${c.nameAr ?? ""}`)) ??
          countryList[0];
        setCountryId((prev) => prev ?? defaultCountry.id);
        setCountryName((prev) => prev || defaultCountry.nameEn || defaultCountry.nameAr || "Egypt");
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authTarget]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitInFlightRef.current) return;

    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      newErrors.fullName = patient.requiredName;
    }
    if (!email.trim() || !email.includes("@")) {
      newErrors.email = patient.invalidEmail;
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
    if (stateId !== null && authTarget === "live" && !countryId) {
      newErrors.state = t.clinicianWizard.selectCountry;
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
      newErrors.terms = registration.termsPatient;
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
      countryName.trim() || "Egypt",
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
          router.push(
            `/auth/login?registered=true&role=patient&email=${encodeURIComponent(email.trim())}`
          );
        } else {
          setErrors({
            form: result.error || patient.registrationFailedDemo,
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
        country: countryName || "Egypt",
        countryId,
        state: stateName,
        city: cityName,
        address: fullAddressString,
        stateId: stateId || undefined,
        cityId: validCityId,
      });

      if (!isMountedRef.current) return;

      if (result.success) {
        enterBackendMode();
        router.push(
          `/auth/login?registered=true&role=patient&email=${encodeURIComponent(email.trim())}`
        );
      } else {
        setErrors({
          form: result.error
            ? presentAuthError(result.error, language, t.errorHandling)
            : patient.registrationFailedLive,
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
          {t.fields.englishName}
        </label>
        <input
          id="patient-name"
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

      {/* Email & Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="patient-email" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            {t.fields.email}
          </label>
          <input
            id="patient-email"
            type="email"
            placeholder={t.placeholders.email}
            value={email}
            onChange={(e) => setEmailInput(e.target.value)}
            className={`w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border ${
              errors.email ? "border-red-500 dark:border-rose-500" : "border-[#E1E6ED] dark:border-[#292b2f]"
            } rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-[#A0AEC0] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors`}
          />
          {errors.email && <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.email}</p>}
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="patient-phone" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            {t.fields.phone}
          </label>
          <input
            id="patient-phone"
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

      {/* National ID & Birth Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="patient-national-id" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            {t.fields.nationalIdExample}
          </label>
          <input
            id="patient-national-id"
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
          <label htmlFor="patient-dob" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
            {t.fields.birthDate}
          </label>
          <DatePicker
            id="patient-dob"
            value={birthDate}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(val) => setBirthDate(val)}
            className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors"
          />
        </div>
      </div>

      {/* Password */}
      <div className="flex flex-col gap-1.5 w-full">
        <label htmlFor="patient-password" className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block">
          {t.fields.password}
        </label>
        <div className="relative">
          <input
            id="patient-password"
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

      {/* Dynamic API Reference Data: Country, State & City */}
      {authTarget === "live" && countries.length > 0 && (
        <div className="flex flex-col gap-1.5 w-full">
          <label
            htmlFor="patient-country"
            className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block"
          >
            {t.clinicianWizard.country}
          </label>
          <select
            id="patient-country"
            value={countryId ?? ""}
            onChange={(e) => {
              const val = e.target.value ? Number(e.target.value) : undefined;
              setCountryId(val);
              const matched = countries.find((c) => c.id === val);
              setCountryName(
                matched ? getLocalizedName(matched, language, t.clinicianWizard.egypt) : t.clinicianWizard.egypt
              );
              setStateId(null);
              setStateName("");
              setCityId(null);
              setCityName("");
              setErrors((prev) => {
                const next = { ...prev };
                delete next.state;
                delete next.city;
                return next;
              });
            }}
            className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#E1E6ED] dark:border-[#292b2f] rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors cursor-pointer"
          >
            <option value="">{t.clinicianWizard.selectCountry}</option>
            {countries.map((c) => (
              <option key={c.id} value={c.id}>
                {getLocalizedName(c, language, `Country ${c.id}`)}
              </option>
            ))}
          </select>
        </div>
      )}

      <StateCitySelector
        mode={authTarget}
        selectedCountryId={countryId ?? null}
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
          {t.fields.address}
        </label>
        <input
          id="patient-address"
          type="text"
          placeholder={t.placeholders.address}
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
          {t.fields.termsLead}{" "}
          <Link href="/terms" target="_blank" rel="noopener noreferrer" className="text-[#078BDE] dark:text-[#7cc1f3] underline hover:text-[#02307D] dark:hover:text-[#34d8e1]">
            {t.fields.terms}
          </Link>{" "}
          {t.fields.and}{" "}
          <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="text-[#078BDE] dark:text-[#7cc1f3] underline hover:text-[#02307D] dark:hover:text-[#34d8e1]">
            {t.fields.privacy}
          </Link>
          .
        </label>
      </div>
      {errors.terms && <p className="text-[11px] text-red-600 dark:text-rose-400 -mt-2">{errors.terms}</p>}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-[50px] mt-2 bg-[#078BDE] hover:bg-[#0677BE] active:bg-[#02307D] text-white font-semibold text-[15px] rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{registration.loadingPatient}</span>
          </>
        ) : (
          <span>{registration.submitPatient}</span>
        )}
      </button>
    </form>
  </div>
  );
}
