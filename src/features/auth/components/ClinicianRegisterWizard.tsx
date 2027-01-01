"use client";

import React, { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthService } from "@/lib/api/auth-service";
import { ReferenceService } from "@/lib/api/reference-service";
import type { BloodTypeDTO, CountriesDTO } from "@/lib/api/types";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { isEgyptianMobile } from "../schemas/authValidation";
import { StateCitySelector, StateCityLookupMeta } from "./StateCitySelector";
import {
  Loader2,
  FileCheck,
  X,
  Camera,
  Eye,
  ArrowLeft,
  ChevronDown,
  Check,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { getLocalizedName, interpolate } from "@/lib/i18n/formatters";
import { presentAuthError } from "../utils/present-auth-error";

const emptySubscribe = () => () => {};

export interface ClinicianRegisterWizardProps {
  readonly role: "doctor" | "pharmacist";
  readonly initialPhone?: string;
  readonly initialEmail?: string;
}

export function ClinicianRegisterWizard({
  role,
  initialPhone = "",
  initialEmail = "",
}: ClinicianRegisterWizardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict, language } = useLanguage();
  const t = dict.auth;
  const w = t.clinicianWizard;
  const registration = t.registration;
  const roleCopy = role === "doctor" ? registration.doctor : registration.pharmacist;
  const { enterBackendMode } = useAuth();

  const authTarget: "demo" | "live" =
    searchParams.get("target") === "demo" ? "demo" : "live";

  const storedRegisterEmail = useSyncExternalStore(
    emptySubscribe,
    () => localStorage.getItem("pulseid_register_email") || "",
    () => ""
  );

  // Step 1 vs Step 2 navigation matching Figma 353:9776 -> 353:9872
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1: Personal Information fields
  const [fullName, setFullName] = useState("");
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const email =
    emailInput ?? (initialEmail || searchParams.get("email") || storedRegisterEmail);
  const [phone, setPhone] = useState(initialPhone);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nationalId, setNationalId] = useState("");
  // Optional fields kept in UI per confirmed backend contract
  const [gender, setGender] = useState<"male" | "female">("male");
  const [birthDate, setBirthDate] = useState("1990-01-01");
  const [bloodTypeId, setBloodTypeId] = useState<number | undefined>(undefined);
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

  // Live optional dropdown reference lists
  const [countries, setCountries] = useState<CountriesDTO[]>([]);
  const [bloodTypes, setBloodTypes] = useState<BloodTypeDTO[]>([]);

  // Step 2: Professional Identity Verification & Optional Practice Details
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [professionalIdFile, setProfessionalIdFile] = useState<File | null>(null);
  const [licenseNumber, setLicenseNumber] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [clinicHospital, setClinicHospital] = useState("");
  const [address, setAddress] = useState("");
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [profilePreviewUrl, setProfilePreviewUrl] = useState<string | null>(null);
  const [showOptionalPractice, setShowOptionalPractice] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitInFlightRef = useRef(false);
  const demoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  const specialtyOptions: Array<{ value: string; label: string }> = [
    { value: "Pulmonology & Respiratory Medicine", label: t.specialties.pulmonology },
    { value: "Cardiology & Cardiovascular Medicine", label: t.specialties.cardiology },
    { value: "Internal Medicine", label: t.specialties.internalMedicine },
    { value: "General Surgery", label: t.specialties.generalSurgery },
    { value: "Pediatrics & Child Health", label: t.specialties.pediatrics },
    { value: "Neurology", label: t.specialties.neurology },
    { value: "Orthopedic Surgery", label: t.specialties.orthopedics },
    { value: "Dermatology", label: t.specialties.dermatology },
    { value: "Other Specialization", label: t.specialties.other },
  ];

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (profilePreviewUrl) URL.revokeObjectURL(profilePreviewUrl);
    };
  }, [profilePreviewUrl]);

  useEffect(() => {
    if (authTarget === "demo") {
      return;
    }
    let cancelled = false;
    Promise.all([
      ReferenceService.getCountries().catch(() => []),
      ReferenceService.getBloodTypesWithStatus({ allowDemoFallback: false }).catch(() => ({
        items: [] as BloodTypeDTO[],
        isLiveSeeded: false,
      })),
    ]).then(([countryList, bloodRes]) => {
      if (cancelled) return;
      setCountries(countryList);
      if (countryList.length > 0) {
        const defaultCountry =
          countryList.find((c) => /egypt|مصر/i.test(`${c.nameEn ?? ""} ${c.nameAr ?? ""}`)) ??
          countryList[0];
        setCountryId((prev) => prev ?? defaultCountry.id);
        setCountryName((prev) => prev || defaultCountry.nameEn || defaultCountry.nameAr || "Egypt");
      }
      setBloodTypes(bloodRes.items);
    });
    return () => {
      cancelled = true;
    };
  }, [authTarget]);

  const handleProfilePhotoChange = (file: File | null) => {
    if (!file) return;
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        profileImage:
          dict.patient.messages["Please choose a PNG, JPG, or WebP image under 5 MB."],
      }));
      return;
    }
    if (profilePreviewUrl) URL.revokeObjectURL(profilePreviewUrl);
    setProfileImageFile(file);
    setProfilePreviewUrl(URL.createObjectURL(file));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.profileImage;
      return next;
    });
  };

  const handleDocumentValidation = (
    file: File | null,
    field: "licenseDoc" | "syndicateDoc"
  ): boolean => {
    if (!file) return true;
    const allowed = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
    if (!allowed.includes(file.type)) {
      setErrors((prev) => ({ ...prev, [field]: registration.allowedFiles }));
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, [field]: registration.fileTooLarge }));
      return false;
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
    return true;
  };

  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!fullName.trim()) {
      newErrors.fullName =
        role === "doctor" ? registration.doctor.requiredName : registration.patient.requiredName;
    }
    if (!email.trim() || !email.includes("@")) {
      newErrors.email =
        role === "doctor" ? registration.doctor.invalidEmail : registration.patient.invalidEmail;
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
    if (!birthDate.trim()) {
      newErrors.birthDate = t.fields.birthDate;
    }
    if (stateId !== null && authTarget === "live" && !countryId) {
      newErrors.state = w.selectCountry;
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

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep1()) return;
    setStep(2);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitInFlightRef.current) return;

    if (!validateStep1()) {
      setStep(1);
      return;
    }

    if (!agreedToTerms) {
      setErrors({ terms: registration.termsPatient });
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
      clinicHospital.trim(),
      address.trim(),
      cityName.trim(),
      stateName.trim(),
      countryName.trim(),
    ]
      .filter(Boolean)
      .join(", ");

    if (authTarget === "demo") {
      demoTimerRef.current = setTimeout(() => {
        submitInFlightRef.current = false;
        if (!isMountedRef.current) return;
        setIsSubmitting(false);

        const demoRes =
          role === "doctor"
            ? DemoService.registerDemoDoctor({
                fullName: fullName.trim(),
                email: email.trim(),
                phone: phone.trim(),
                password,
                nationalId: nationalId.trim(),
                birthDate: birthDate || "1985-04-12",
                gender: gender || "male",
                license: licenseNumber.trim() || "DOC-DEMO",
                specialty: specialty || "Pulmonology & Respiratory Medicine",
                hospitalAffiliation: clinicHospital.trim() || "PulseID Partner Clinic",
                clinicAddress: fullAddressString,
                address: fullAddressString,
                state: stateName,
                city: cityName,
                medicalLicenseName: licenseFile?.name,
                medicalLicenseSize: licenseFile?.size,
                professionalIdName: professionalIdFile?.name,
                professionalIdSize: professionalIdFile?.size,
              })
            : DemoService.registerDemoPharmacist({
                fullName: fullName.trim(),
                email: email.trim(),
                phone: phone.trim(),
                password,
                nationalId: nationalId.trim(),
                birthDate: birthDate || "1988-06-15",
                gender: gender || "male",
                license: licenseNumber.trim() || "PHM-DEMO",
                pharmacyName: clinicHospital.trim() || "PulseID Partner Pharmacy",
                clinicAddress: fullAddressString,
                address: fullAddressString,
                state: stateName,
                city: cityName,
                medicalLicenseName: licenseFile?.name,
                medicalLicenseSize: licenseFile?.size,
                professionalIdName: professionalIdFile?.name,
                professionalIdSize: professionalIdFile?.size,
              });

        if (demoRes.success && demoRes.account) {
          router.push(
            `/auth/login?registered=true&role=${role}&email=${encodeURIComponent(
              email.trim()
            )}`
          );
        } else {
          setErrors({
            form: demoRes.error || roleCopy.registrationFailedDemo,
          });
        }
      }, 250);
      return;
    }

    try {
      const result = await AuthService.register({
        role,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        nationalId: nationalId.trim(),
        gender,
        birthDate: `${birthDate}T00:00:00.000Z`,
        bloodTypeId,
        country: countryName || "Egypt",
        countryId,
        state: stateName,
        city: cityName,
        address: fullAddressString,
        license: licenseNumber.trim() || undefined,
        specialization: role === "doctor" && specialty.trim() ? specialty.trim() : undefined,
        clinicHospital: clinicHospital.trim() || undefined,
        stateId: stateId || undefined,
        cityId: validCityId,
        profileImageFile: profileImageFile || undefined,
        licenseFile: licenseFile || undefined,
        professionalIdFile: professionalIdFile || undefined,
      });

      if (!isMountedRef.current) return;

      if (result.success) {
        enterBackendMode();
        router.push(
          `/auth/login?registered=true&role=${role}&email=${encodeURIComponent(
            email.trim()
          )}`
        );
      } else {
        setErrors({
          form: result.error
            ? presentAuthError(result.error, language, t.errorHandling)
            : roleCopy.registrationFailedLive,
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

  const activeBloodTypes =
    authTarget === "demo" ? ReferenceService.PRESENTATION_ONLY_BLOOD_TYPES : bloodTypes;

  const figmaInputWrapperClass =
    "bg-[#c0cae31a] dark:bg-[#2b2b2b] border-[0.5px] rounded-[8px] h-[56px] relative flex items-center px-[15.5px] gap-3 focus-within:border-[#078BDE] dark:focus-within:border-[#34d8e1] transition-colors w-full";

  return (
    <div className="w-full flex flex-col items-start min-w-0">
      {/* Compact Role Indicator + Change Role */}
      <div className="flex items-center justify-between w-full mb-3">
        <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3] border border-blue-200 dark:border-[#078bde]/30 capitalize">
          {t.roles[role]} {t.info.account}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-semibold text-[#41474F] dark:text-[#bacfd7]">
            {interpolate(w.stepOf, { step })}
          </span>
          <Link
            href="/auth/role"
            className="text-xs text-[#078BDE] dark:text-[#7cc1f3] hover:underline font-medium"
          >
            {t.info.changeRole}
          </Link>
        </div>
      </div>

      {step === 1 ? (
        /* STEP 1: Personal Information matching Figma Node 353:9776 */
        <form
          onSubmit={handleNextStep}
          className="w-full flex flex-col items-start"
          data-node-id="353:9776"
          noValidate
        >
          <div className="pb-[20px] w-full flex flex-col gap-[8px]" data-node-id="353:9778">
            <h1
              className="text-[28px] sm:text-[30px] font-bold leading-normal text-[#02307d] dark:text-[#fbfeff] font-heading"
              data-node-id="353:9781"
            >
              {w.personalTitle}
            </h1>
            <p
              className="text-[15px] sm:text-[16px] font-normal leading-normal text-[#41474f] dark:text-[#bacfd7]"
              data-node-id="353:9783"
            >
              {w.personalSubtitle}
            </p>
          </div>

          <div className="flex flex-col gap-[20px] w-full pb-[20px]" data-node-id="353:9785">
            {errors.form && (
              <div
                role="alert"
                className="w-full p-3.5 rounded-xl bg-red-50 dark:bg-rose-950/60 border border-red-200 dark:border-rose-800/60 text-red-700 dark:text-rose-300 text-xs"
              >
                {errors.form}
              </div>
            )}

            {/* Full Name (353:9786) */}
            <div className="flex flex-col gap-[8px] w-full" data-node-id="353:9786">
              <label
                htmlFor="clinician-fullname"
                className="text-[12px] font-medium text-[#41474f] dark:text-[#bacfd7]"
              >
                {w.fullName}
              </label>
              <div
                className={`${figmaInputWrapperClass} ${
                  errors.fullName
                    ? "border-rose-500 dark:border-rose-400"
                    : "border-[#dde7ff] dark:border-[#292b2f]"
                }`}
                data-node-id="353:9789"
              >
                <input
                  id="clinician-fullname"
                  type="text"
                  placeholder={t.placeholders.patientNameExample}
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
                  }}
                  className="flex-1 bg-transparent border-none outline-none text-[16px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8b8b8b] min-w-0"
                />
                <Image
                  src="/assets/auth/icon-profile.svg"
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className="size-[24px] shrink-0 object-contain opacity-80"
                />
              </div>
              {errors.fullName && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.fullName}</p>
              )}
            </div>

            {/* Email Address */}
            <div className="flex flex-col gap-[8px] w-full">
              <label
                htmlFor="clinician-email"
                className="text-[12px] font-medium text-[#41474f] dark:text-[#bacfd7]"
              >
                {t.fields.email}
              </label>
              <div
                className={`${figmaInputWrapperClass} ${
                  errors.email
                    ? "border-rose-500 dark:border-rose-400"
                    : "border-[#dde7ff] dark:border-[#292b2f]"
                }`}
              >
                <input
                  id="clinician-email"
                  type="email"
                  dir="ltr"
                  placeholder={t.registerEntry.emailPlaceholder}
                  value={email}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                  }}
                  className="flex-1 bg-transparent border-none outline-none text-[16px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8b8b8b] min-w-0 text-start"
                />
                <Image
                  src="/assets/auth/icon-email.svg"
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className="size-[24px] shrink-0 object-contain opacity-80"
                />
              </div>
              {errors.email && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.email}</p>
              )}
            </div>

            {/* Phone Number with +20 Egypt Box (1042:23724) */}
            <div className="flex flex-col gap-[8px] w-full" data-node-id="1042:23724">
              <label
                htmlFor="clinician-phone"
                className="text-[12px] font-medium text-[#41474f] dark:text-[#bacfd7]"
              >
                {w.phoneNumber}
              </label>
              <div
                className={`bg-[#c0cae31a] dark:bg-[#2b2b2b] border-[0.5px] ${
                  errors.phone
                    ? "border-rose-500 dark:border-rose-400"
                    : "border-[#dde7ff] dark:border-[#292b2f]"
                } rounded-[8px] h-[56px] relative flex items-center ps-[15.5px] overflow-hidden focus-within:border-[#078BDE] dark:focus-within:border-[#34d8e1] transition-colors w-full`}
                data-node-id="1042:23727"
              >
                <Image
                  src="/assets/auth/icon-phone.svg"
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className="size-[24px] shrink-0 object-contain me-3"
                />
                <input
                  id="clinician-phone"
                  type="tel"
                  dir="ltr"
                  placeholder={t.placeholders.phone}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                  }}
                  className="flex-1 bg-transparent border-none outline-none text-[16px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8b8b8b] min-w-0 font-mono text-start pe-2"
                />
                <div
                  dir="ltr"
                  className="border-s-[0.5px] border-[#d0deff] dark:border-[#292b2f] h-full w-[79px] shrink-0 flex items-center justify-center gap-[4px]"
                  data-node-id="1042:23733"
                >
                  <Image
                    src="/assets/auth/flag-egypt.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="size-[24px] object-contain shrink-0"
                  />
                  <span className="text-[12px] font-medium text-[#040a17] dark:text-[#fbfeff]">
                    +20
                  </span>
                </div>
              </div>
              {errors.phone && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.phone}</p>
              )}
            </div>

            {/* Password (353:9804) */}
            <div className="flex flex-col gap-[8px] w-full" data-node-id="353:9804">
              <label
                htmlFor="clinician-password"
                className="text-[12px] font-medium text-[#41474f] dark:text-[#bacfd7]"
              >
                {t.fields.password}
              </label>
              <div
                className={`${figmaInputWrapperClass} ${
                  errors.password
                    ? "border-rose-500 dark:border-rose-400"
                    : "border-[#dde7ff] dark:border-[#292b2f]"
                }`}
                data-node-id="353:9807"
              >
                <input
                  id="clinician-password"
                  type={showPassword ? "text" : "password"}
                  placeholder={w.passwordPlaceholder}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
                  }}
                  className="flex-1 bg-transparent border-none outline-none text-[16px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8b8b8b] min-w-0"
                />
                <button
                  type="button"
                  aria-label={showPassword ? t.login.hidePassword : t.login.showPassword}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="size-[24px] shrink-0 flex items-center justify-center text-[#8b8b8b] hover:text-[#02307d] dark:hover:text-[#fbfeff] cursor-pointer"
                >
                  {showPassword ? (
                    <Eye className="size-[20px]" />
                  ) : (
                    <Image
                      src="/assets/auth/icon-eye-closed.svg"
                      alt=""
                      width={24}
                      height={24}
                      unoptimized
                      className="size-[24px] object-contain"
                    />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.password}</p>
              )}
            </div>

            {/* National ID Number (353:9814) */}
            <div className="flex flex-col gap-[8px] w-full" data-node-id="353:9814">
              <label
                htmlFor="clinician-national-id"
                className="text-[12px] font-medium text-[#41474f] dark:text-[#bacfd7]"
              >
                {t.fields.nationalId}
              </label>
              <div
                className={`${figmaInputWrapperClass} ${
                  errors.nationalId
                    ? "border-rose-500 dark:border-rose-400"
                    : "border-[#dde7ff] dark:border-[#292b2f]"
                }`}
                data-node-id="353:9817"
              >
                <input
                  id="clinician-national-id"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  maxLength={14}
                  placeholder={w.nationalIdPlaceholder}
                  value={nationalId}
                  onChange={(e) => {
                    setNationalId(e.target.value.replace(/\D/g, ""));
                    if (errors.nationalId) setErrors((prev) => ({ ...prev, nationalId: "" }));
                  }}
                  className="flex-1 bg-transparent border-none outline-none text-[16px] font-mono text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8b8b8b] min-w-0 text-start"
                />
                <Image
                  src="/assets/auth/icon-id-card.svg"
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className="size-[24px] shrink-0 object-contain opacity-80"
                />
              </div>
              {errors.nationalId && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.nationalId}</p>
              )}
            </div>

            {/* Gender Selection (required by Registration API) */}
            <div className="flex flex-col gap-[8px] w-full" data-node-id="353:9824">
              <span className="text-[14px] font-medium text-[#41474f] dark:text-[#bacfd7]">
                {t.fields.gender}
              </span>
              <div className="grid grid-cols-2 gap-[14px] w-full" data-node-id="353:9826">
                <button
                  type="button"
                  aria-pressed={gender === "female"}
                  onClick={() => setGender("female")}
                  data-node-id="353:9827"
                  className={`h-[56px] rounded-[8px] flex items-center justify-center gap-[12px] bg-[#c0cae31a] dark:bg-[#2b2b2b] transition-all cursor-pointer ${
                    gender === "female"
                      ? "border-2 border-[#078bde] text-[#01091e] dark:text-[#fbfeff] font-medium"
                      : "border-[0.5px] border-[#dde7ff] dark:border-[#292b2f] text-[#8b8b8b] dark:text-[#bacfd7] hover:border-[#078bde]/60"
                  }`}
                >
                  <Image
                    src="/assets/auth/icon-female.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="size-[24px] object-contain"
                  />
                  <span className="text-[16px]">{t.fields.female}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={gender === "male"}
                  onClick={() => setGender("male")}
                  data-node-id="353:9832"
                  className={`h-[56px] rounded-[8px] flex items-center justify-center gap-[12px] bg-[#c0cae31a] dark:bg-[#2b2b2b] transition-all cursor-pointer ${
                    gender === "male"
                      ? "border-2 border-[#078bde] text-[#01091e] dark:text-[#fbfeff] font-medium"
                      : "border-[0.5px] border-[#dde7ff] dark:border-[#292b2f] text-[#8b8b8b] dark:text-[#bacfd7] hover:border-[#078bde]/60"
                  }`}
                >
                  <Image
                    src="/assets/auth/icon-male.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="size-[24px] object-contain"
                  />
                  <span className="text-[16px]">{t.fields.male}</span>
                </button>
              </div>
            </div>

            {/* Country, State & City (353:9837) */}
            <div className="flex flex-col gap-[16px] w-full" data-node-id="353:9837">
              <div className="flex flex-col gap-[8px] w-full" data-node-id="353:9838">
                <label
                  htmlFor="clinician-country"
                  className="text-[14px] font-medium text-[#41474f] dark:text-[#bacfd7]"
                >
                  {w.country}
                </label>
                <div className="relative" data-node-id="353:9840">
                  <select
                    id="clinician-country"
                    value={countryId ?? ""}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : undefined;
                      setCountryId(val);
                      const matched = countries.find((c) => c.id === val);
                      setCountryName(
                        matched ? getLocalizedName(matched, language, w.egypt) : w.egypt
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
                    className="w-full h-[56px] ps-4 pe-10 bg-[#c0cae31a] dark:bg-[#2b2b2b] border-[0.5px] border-[#d0deff] dark:border-[#292b2f] rounded-[8px] text-[15px] text-[#040A17] dark:text-[#fbfeff] appearance-none focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] cursor-pointer"
                  >
                    <option value="">
                      {countries.length > 0 ? w.selectCountry : w.egypt}
                    </option>
                    {countries.map((c) => (
                      <option key={c.id} value={c.id}>
                        {getLocalizedName(c, language, `Country ${c.id}`)}
                      </option>
                    ))}
                  </select>
                  <Image
                    src="/assets/auth/icon-arrow-down.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="size-[24px] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-75"
                  />
                </div>
              </div>

              <StateCitySelector
                mode={authTarget}
                variant="figma"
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
            </div>

            {/* Optional Date of Birth & Blood Type (kept in UI as optional fields) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[16px] w-full">
              <div className="flex flex-col gap-[8px] w-full">
                <label
                  htmlFor="clinician-dob"
                  className="text-[12px] font-medium text-[#41474f] dark:text-[#bacfd7]"
                >
                  {t.fields.birthDate}
                </label>
                <DatePicker
                  id="clinician-dob"
                  value={birthDate}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(val) => {
                    setBirthDate(val);
                    if (errors.birthDate) setErrors((prev) => ({ ...prev, birthDate: "" }));
                  }}
                  className="w-full h-[56px] px-4 bg-[#c0cae31a] dark:bg-[#2b2b2b] border-[0.5px] border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] text-[15px] text-[#040A17] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1]"
                />
                {errors.birthDate && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.birthDate}</p>
                )}
              </div>

              <div className="flex flex-col gap-[8px] w-full">
                <label
                  htmlFor="clinician-blood-type"
                  className="text-[12px] font-medium text-[#41474f] dark:text-[#bacfd7]"
                >
                  {w.bloodTypeOptional}
                </label>
                <div className="relative">
                  <select
                    id="clinician-blood-type"
                    value={bloodTypeId ?? ""}
                    onChange={(e) =>
                      setBloodTypeId(e.target.value ? Number(e.target.value) : undefined)
                    }
                    className="w-full h-[56px] ps-4 pe-10 bg-[#c0cae31a] dark:bg-[#2b2b2b] border-[0.5px] border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] text-[15px] text-[#040A17] dark:text-[#fbfeff] appearance-none focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] cursor-pointer"
                  >
                    <option value="">{dict.common.referenceData.selectBloodType}</option>
                    {activeBloodTypes.map((bt) => (
                      <option key={bt.id} value={bt.id}>
                        {getLocalizedName(bt, language, `Blood Group #${bt.id}`)}
                      </option>
                    ))}
                  </select>
                  <Image
                    src="/assets/auth/icon-arrow-down.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="size-[24px] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-75"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Next Button matching Figma 353:9857 */}
          <button
            type="submit"
            data-node-id="353:9857"
            className="w-full h-[56px] bg-[#078bde] hover:bg-[#0677be] active:bg-[#02307d] text-white font-medium text-[14px] rounded-[8px] flex items-center justify-center gap-[8px] transition-colors cursor-pointer shadow-xs"
          >
            <span>{w.next}</span>
            <Image
              src="/assets/auth/icon-arrow-next.svg"
              alt=""
              width={18}
              height={18}
              unoptimized
              className="size-[18px] object-contain rotate-90 rtl:-rotate-90"
            />
          </button>

          {/* Footer link matching Figma 353:9861 */}
          <div className="pt-[32px] w-full flex items-center justify-center" data-node-id="353:9861">
            <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7] text-center">
              {t.info.alreadyHaveAccount}{" "}
              <Link
                href={`/auth/login?role=${role}`}
                className="text-[#078bde] dark:text-[#7cc1f3] font-bold hover:underline"
              >
                {t.info.signIn}
              </Link>
            </p>
          </div>
        </form>
      ) : (
        /* STEP 2: Verify Your Professional Identity matching Figma Node 353:9872 */
        <form
          onSubmit={handleFinalSubmit}
          className="w-full flex flex-col items-start"
          data-node-id="353:9872"
          noValidate
        >
          <button
            type="button"
            onClick={() => {
              setErrors({});
              setStep(1);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#078BDE] dark:text-[#7cc1f3] hover:underline mb-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{w.backToPersonal}</span>
          </button>

          <div className="pb-[32px] w-full flex flex-col gap-[8px]" data-node-id="353:9873">
            <h1
              className="text-[24px] font-bold leading-normal text-[#02307d] dark:text-[#fbfeff] font-heading"
              data-node-id="353:9876"
            >
              {w.verifyTitle}
            </h1>
            <p
              className="text-[15px] sm:text-[16px] font-normal leading-normal text-[#41474f] dark:text-[#bacfd7]"
              data-node-id="353:9878"
            >
              {role === "doctor" ? w.verifyDoctorSubtitle : w.verifyPharmacistSubtitle}
            </p>
          </div>

          {errors.form && (
            <div
              role="alert"
              className="w-full mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-rose-950/60 border border-red-200 dark:border-rose-800/60 text-red-700 dark:text-rose-300 text-xs"
            >
              {errors.form}
            </div>
          )}

          <div className="flex flex-col gap-[24px] w-full pb-[20px]" data-node-id="353:9880">
            {/* Document 1: Medical / Pharmacy License (353:9881) */}
            <div className="flex flex-col gap-[8px] w-full" data-node-id="353:9881">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-medium text-[#41474f] dark:text-[#bacfd7]">
                  {role === "doctor" ? w.medicalLicense : w.pharmacyLicense}
                </span>
                {licenseFile && (
                  <button
                    type="button"
                    onClick={() => setLicenseFile(null)}
                    className="text-xs text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3 h-3" /> {t.fields.remove}
                  </button>
                )}
              </div>

              <div
                className="bg-[#f0f5fa] dark:bg-[#2b2b2b] border-[0.5px] border-[#d0deff] dark:border-[#292b2f] h-[68px] rounded-[8px] px-[15.5px] flex items-center justify-between gap-3 w-full"
                data-node-id="353:9883"
              >
                <div className="flex items-center gap-[8px] min-w-0 flex-1" data-node-id="353:9884">
                  {licenseFile ? (
                    <FileCheck className="size-[26px] text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Image
                      src="/assets/auth/icon-document-cv.svg"
                      alt=""
                      width={30}
                      height={30}
                      unoptimized
                      className="size-[30px] shrink-0 object-contain"
                    />
                  )}
                  <span className="text-[12px] text-[#8b8b8b] dark:text-[#bacfd7] truncate">
                    {licenseFile
                      ? `${licenseFile.name} (${Math.max(1, Math.round(licenseFile.size / 1024))} KB)`
                      : role === "doctor"
                      ? w.uploadMedicalLicensePlaceholder
                      : w.uploadPharmacyLicensePlaceholder}
                  </span>
                </div>

                <label
                  className="bg-white dark:bg-[#3f4042] hover:bg-sky-50 dark:hover:bg-[#35373a] px-[12px] py-[7px] rounded-[13px] text-[14px] sm:text-[16px] text-[#2563eb] dark:text-[#7cc1f3] font-normal shrink-0 cursor-pointer shadow-xs transition-colors"
                  data-node-id="353:9894"
                >
                  <span>{w.upload}</span>
                  <input
                    type="file"
                    aria-label={role === "doctor" ? w.medicalLicense : w.pharmacyLicense}
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      if (handleDocumentValidation(file, "licenseDoc")) {
                        setLicenseFile(file);
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              {errors.licenseDoc && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.licenseDoc}</p>
              )}
            </div>

            {/* Document 2: Professional ID (353:9896) */}
            <div className="flex flex-col gap-[8px] w-full" data-node-id="353:9896">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-medium text-[#41474f] dark:text-[#bacfd7]">
                  {w.professionalId}
                </span>
                {professionalIdFile && (
                  <button
                    type="button"
                    onClick={() => setProfessionalIdFile(null)}
                    className="text-xs text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3 h-3" /> {t.fields.remove}
                  </button>
                )}
              </div>

              <div
                className="bg-[#f0f5fa] dark:bg-[#2b2b2b] border-[0.5px] border-[#d0deff] dark:border-[#292b2f] h-[68px] rounded-[8px] px-[15.5px] flex items-center justify-between gap-3 w-full"
                data-node-id="353:9898"
              >
                <div className="flex items-center gap-[8px] min-w-0 flex-1" data-node-id="353:9899">
                  {professionalIdFile ? (
                    <FileCheck className="size-[26px] text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Image
                      src="/assets/auth/icon-document-cv.svg"
                      alt=""
                      width={30}
                      height={30}
                      unoptimized
                      className="size-[30px] shrink-0 object-contain"
                    />
                  )}
                  <span className="text-[12px] text-[#7ca1f3] dark:text-[#7cc1f3] truncate">
                    {professionalIdFile
                      ? `${professionalIdFile.name} (${Math.max(1, Math.round(professionalIdFile.size / 1024))} KB)`
                      : w.uploadProfessionalIdPlaceholder}
                  </span>
                </div>

                <label
                  className="bg-white dark:bg-[#3f4042] hover:bg-sky-50 dark:hover:bg-[#35373a] px-[12px] py-[7px] rounded-[13px] text-[14px] sm:text-[16px] text-[#2563eb] dark:text-[#7cc1f3] font-normal shrink-0 cursor-pointer shadow-xs transition-colors"
                  data-node-id="353:9909"
                >
                  <span>{w.upload}</span>
                  <input
                    type="file"
                    aria-label={w.professionalId}
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      if (handleDocumentValidation(file, "syndicateDoc")) {
                        setProfessionalIdFile(file);
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              {errors.syndicateDoc && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.syndicateDoc}</p>
              )}
            </div>

            {/* Optional Practice Details Accordion (Specialty, Hospital/Pharmacy, Profile Photo) */}
            <div className="w-full rounded-[8px] border-[0.5px] border-[#dde7ff] dark:border-[#292b2f] bg-[#c0cae31a] dark:bg-[#2b2b2b]/60">
              <button
                type="button"
                aria-expanded={showOptionalPractice}
                onClick={() => setShowOptionalPractice((prev) => !prev)}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-[#02307d] dark:text-[#7cc1f3] cursor-pointer"
              >
                <span>{w.optionalPracticeDetails}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    showOptionalPractice ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showOptionalPractice && (
                <div className="px-4 pb-4 pt-1 flex flex-col gap-3 border-t border-[#dde7ff]/70 dark:border-[#292b2f]">
                  {role === "doctor" && (
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="clinician-specialty"
                        className="text-[12px] font-medium text-[#41474f] dark:text-[#bacfd7]"
                      >
                        {t.fields.doctorSpecialty}
                      </label>
                      <select
                        id="clinician-specialty"
                        value={specialty}
                        onChange={(e) => setSpecialty(e.target.value)}
                        className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] text-[14px] text-[#040A17] dark:text-[#fbfeff]"
                      >
                        <option value="">{registration.selectSpecialty}</option>
                        {specialtyOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="clinician-affiliation"
                      className="text-[12px] font-medium text-[#41474f] dark:text-[#bacfd7]"
                    >
                      {role === "doctor"
                        ? t.fields.hospitalPrimary
                        : t.fields.optionalPharmacyName}
                    </label>
                    <input
                      id="clinician-affiliation"
                      type="text"
                      placeholder={
                        role === "doctor"
                          ? t.placeholders.hospital
                          : t.placeholders.pharmacyName
                      }
                      value={clinicHospital}
                      onChange={(e) => setClinicHospital(e.target.value)}
                      className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] text-[14px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8b8b8b]"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="clinician-license-no"
                      className="text-[12px] font-medium text-[#41474f] dark:text-[#bacfd7]"
                    >
                      {w.optionalLicenseNumber}
                    </label>
                    <input
                      id="clinician-license-no"
                      type="text"
                      placeholder={
                        role === "doctor"
                          ? t.placeholders.doctorLicense
                          : t.placeholders.pharmacistLicense
                      }
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] text-[14px] font-mono text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8b8b8b]"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="clinician-practice-address"
                      className="text-[12px] font-medium text-[#41474f] dark:text-[#bacfd7]"
                    >
                      {role === "doctor"
                        ? t.fields.doctorAddress
                        : t.fields.pharmacistAddress}
                    </label>
                    <input
                      id="clinician-practice-address"
                      type="text"
                      placeholder={
                        role === "doctor"
                          ? t.placeholders.doctorAddress
                          : t.placeholders.pharmacistAddress
                      }
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full h-[46px] px-3.5 bg-white dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] text-[14px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8b8b8b]"
                    />
                  </div>

                  {/* Optional Profile Photo */}
                  <div className="flex items-center gap-3 pt-1">
                    <div className="size-11 rounded-full overflow-hidden bg-[#02307D]/10 dark:bg-[#078bde]/20 border border-[#D0DEFF] dark:border-[#292b2f] flex items-center justify-center shrink-0 relative">
                      {profilePreviewUrl ? (
                        <Image
                          src={profilePreviewUrl}
                          alt=""
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <Camera className="w-4 h-4 text-[#078BDE] dark:text-[#34d8e1]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium text-[#01091E] dark:text-[#fbfeff] truncate">
                        {profileImageFile ? profileImageFile.name : t.fields.profilePhotoHint}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <label className="text-xs font-semibold text-[#078BDE] dark:text-[#7cc1f3] hover:underline cursor-pointer">
                          <span>{t.fields.uploadProfilePhoto}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              handleProfilePhotoChange(e.target.files?.[0] || null);
                              e.target.value = "";
                            }}
                          />
                        </label>
                        {profileImageFile && (
                          <button
                            type="button"
                            onClick={() => {
                              if (profilePreviewUrl) URL.revokeObjectURL(profilePreviewUrl);
                              setProfileImageFile(null);
                              setProfilePreviewUrl(null);
                            }}
                            className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            <X className="w-3 h-3" /> {t.fields.remove}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  {errors.profileImage && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400">
                      {errors.profileImage}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Terms & Conditions matching Figma 353:9911 */}
          <div className="flex flex-col gap-1.5 pb-[16px] w-full" data-node-id="353:9911">
            <div className="flex items-start gap-[16px] w-full" data-node-id="353:9912">
              <button
                type="button"
                role="checkbox"
                aria-checked={agreedToTerms}
                aria-label={`${t.fields.terms} & ${t.fields.privacy}`}
                onClick={() => {
                  setAgreedToTerms((prev) => !prev);
                  if (errors.terms) setErrors((prev) => ({ ...prev, terms: "" }));
                }}
                data-node-id="353:9913"
                className={`mt-0.5 h-[20px] w-[19px] rounded-[5px] border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                  agreedToTerms
                    ? "bg-[#078bde] border-[#078bde] text-white"
                    : "bg-transparent border-[#078bde]"
                }`}
              >
                {agreedToTerms && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </button>
              <span className="text-[14px] text-[#01091e] dark:text-[#fbfeff] leading-normal">
                {t.fields.termsLead}{" "}
                <Link
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#078bde] dark:text-[#7cc1f3] hover:underline"
                >
                  {t.fields.terms}
                </Link>{" "}
                {t.fields.and}{" "}
                <Link
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#078bde] dark:text-[#7cc1f3] hover:underline"
                >
                  {t.fields.privacy}
                </Link>
              </span>
            </div>
            {errors.terms && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.terms}</p>
            )}
          </div>

          {/* Continue Submit Button matching Figma 353:9915 */}
          <button
            type="submit"
            disabled={isSubmitting}
            data-node-id="353:9915"
            className="w-full h-[56px] bg-[#078bde] hover:bg-[#0677be] active:bg-[#02307d] text-white font-medium text-[14px] rounded-[12px] flex items-center justify-center gap-[8px] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-xs"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {role === "doctor" ? w.submittingDoctor : w.submittingPharmacist}
                </span>
              </>
            ) : (
              <>
                <span>{w.continue}</span>
                <Image
                  src="/assets/auth/icon-arrow-next.svg"
                  alt=""
                  width={18}
                  height={18}
                  unoptimized
                  className="size-[18px] object-contain rotate-90 rtl:-rotate-90"
                />
              </>
            )}
          </button>

          {/* Footer matching Figma 353:9919 */}
          <div className="pt-[32px] w-full flex items-center justify-center" data-node-id="353:9919">
            <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7] text-center">
              {t.info.alreadyHaveAccount}{" "}
              <Link
                href={`/auth/login?role=${role}`}
                className="text-[#078bde] dark:text-[#7cc1f3] font-bold hover:underline"
              >
                {t.info.signIn}
              </Link>
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
