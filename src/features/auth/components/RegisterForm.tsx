"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext";
import { getCountryByCode } from "../utils/countries";
import {
  CountryItem,
  RegistrationData,
  RoleSpecificFields,
} from "../types/auth";
import {
  validatePhoneNumber,
  validateFullName,
} from "../schemas/authValidation";
import { PhoneInput } from "./PhoneInput";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AuthCardShell } from "./AuthCardShell";
import { useLanguage } from "@/lib/i18n/language-context";

export function RegisterForm() {
  const {
    role,
    countryCode,
    phoneNumber,
    startRegister,
  } = useAuth();
  const { language, dict } = useLanguage();
  const t = dict.auth;

  const [selectedCountry, setSelectedCountry] = useState<CountryItem>(() =>
    getCountryByCode(countryCode)
  );

  // Common Fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState(phoneNumber);
  const [email, setEmail] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Patient Fields
  const [nationalId, setNationalId] = useState("");
  const [gender, setGender] = useState<"female" | "male">("male");
  const [state, setState] = useState("Qalyubia");
  const [city, setCity] = useState("Benha");

  // Doctor Fields
  const [specialization, setSpecialization] = useState("");
  const [docLicense, setDocLicense] = useState("");
  const [hospitalAffiliation, setHospitalAffiliation] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");

  // Pharmacist Fields
  const [pharmLicense, setPharmLicense] = useState("");
  const [pharmacyName, setPharmacyName] = useState("");
  const [pharmacyBranch, setPharmacyBranch] = useState("");
  const [syndicateId, setSyndicateId] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const roleName = t.roles[role];

  const doctorSpecialties = [
    { value: "", label: t.registration.selectSpecialty },
    { value: "cardiology", label: t.specialties.cardiology },
    { value: "general_practice", label: t.specialties.generalPractice },
    { value: "internal_medicine", label: t.specialties.internalMedicine },
    { value: "pediatrics", label: t.specialties.pediatrics },
    { value: "orthopedics", label: t.specialties.orthopedics },
    { value: "neurology", label: t.specialties.neurology },
    { value: "dermatology", label: t.specialties.dermatology },
    { value: "ophthalmology", label: t.specialties.ophthalmology },
    { value: "surgery", label: t.specialties.surgery },
    { value: "other", label: t.specialties.other },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    const nameVal = validateFullName(fullName, language);
    if (!nameVal.isValid) {
      newErrors.fullName = nameVal.error || t.validation.required;
    }

    const phoneVal = validatePhoneNumber(phone, selectedCountry, language);
    if (!phoneVal.isValid) {
      newErrors.phone = phoneVal.error || t.validation.required;
    }

    if (!agreedToTerms) {
      newErrors.terms =
        role === "doctor"
          ? t.registration.termsDoctor
          : role === "pharmacist"
            ? t.registration.termsPharmacist
            : t.registration.termsPatient;
    }

    let roleFields: RoleSpecificFields;

    if (role === "patient") {
      roleFields = {
        dateOfBirth: "1995-01-01",
        gender,
        nationalId: nationalId || undefined,
        emergencyContactName: undefined,
        emergencyContactPhone: undefined,
      };
    } else if (role === "doctor") {
      if (!specialization) {
        newErrors.specialization = t.validation.required;
      }
      if (!docLicense.trim()) {
        newErrors.docLicense = t.validation.required;
      } else if (docLicense.trim().length < 4) {
        newErrors.docLicense = t.validation.invalidLicense;
      }
      roleFields = {
        specialization,
        licenseNumber: docLicense.trim(),
        hospitalAffiliation: hospitalAffiliation || undefined,
        yearsExperience: yearsExperience || undefined,
      };
    } else {
      if (!pharmLicense.trim()) {
        newErrors.pharmLicense = t.validation.required;
      } else if (pharmLicense.trim().length < 4) {
        newErrors.pharmLicense = t.validation.invalidLicense;
      }
      if (!pharmacyName.trim()) {
        newErrors.pharmacyName = t.validation.required;
      }
      roleFields = {
        licenseNumber: pharmLicense.trim(),
        pharmacyName: pharmacyName.trim(),
        pharmacyBranch: pharmacyBranch || undefined,
        syndicateId: syndicateId || undefined,
      };
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const regData: RegistrationData = {
        role,
        fullName: fullName.trim(),
        countryCode: selectedCountry.code,
        phoneNumber: phone.trim(),
        roleFields,
      };
      await startRegister(regData);
    } catch {
      setErrors({
        form: t.validation.unexpectedError,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCardShell heroImage="/auth/hero-info.jpg" heroAlt={t.imageAlt}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full space-y-5 text-start"
      >
        {/* Active Role Indicator */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#292b2f]">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#bacfd7]">
            <span>{t.legacyRegister.selectedRole}</span>
            <Badge variant="blue" size="sm">
              {roleName}
            </Badge>
          </div>
          <Link
            href={`/auth/role?lang=${language}`}
            className="text-xs text-[#0080DF] dark:text-[#7cc1f3] hover:underline font-semibold flex items-center gap-1"
          >
            <span>{t.legacyRegister.changeRole}</span>
            <span aria-hidden="true" className={language === "ar" ? "rotate-180" : ""}>
              →
            </span>
          </Link>
        </div>

        {/* Header (Matching 3-info.jpg) */}
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#002D62] dark:text-[#fbfeff] tracking-tight">
            {t.info.title[role]}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-[#bacfd7] leading-relaxed">
            {t.info.subtitle[role]}
          </p>
        </div>

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          {errors.form && (
            <div className="p-2.5 bg-red-50 dark:bg-rose-950/60 border border-red-200 dark:border-rose-800/60 rounded-xl text-xs text-red-600 dark:text-rose-300">
              {errors.form}
            </div>
          )}

          {/* Full Name */}
          <Input
            id="register-fullname"
            label={t.fields.fullName}
            placeholder={t.placeholders.patientNameExample}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
            }}
            error={errors.fullName}
            isRequired
            disabled={isSubmitting}
            rightIcon={
              <svg
                className="w-4 h-4 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            }
          />

          {/* Mobile Phone Input */}
          <PhoneInput
            id="register-phone"
            label={t.fields.phone}
            value={phone}
            selectedCountry={selectedCountry}
            onChangePhone={(newVal) => {
              setPhone(newVal);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
            }}
            onSelectCountry={(c) => {
              setSelectedCountry(c);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
            }}
            error={errors.phone}
            disabled={isSubmitting}
            isRequired
          />

          {/* Email Address (Matching 3-info.jpg) */}
          <Input
            id="register-email"
            type="email"
            label={t.fields.email}
            placeholder={t.placeholders.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            rightIcon={
              <svg
                className="w-4 h-4 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            }
          />

          {/* Role-Specific Fields */}
          {role === "patient" && (
            <>
              {/* National ID */}
              <Input
                id="patient-national-id"
                label={t.fields.optionalNationalId}
                placeholder={t.placeholders.nationalId}
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                disabled={isSubmitting}
                rightIcon={
                  <svg
                    className="w-4 h-4 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <rect
                      x="3"
                      y="4"
                      width="18"
                      height="16"
                      rx="2"
                      strokeWidth="2"
                    />
                    <circle cx="9" cy="10" r="2" strokeWidth="2" />
                    <line x1="15" y1="8" x2="17" y2="8" strokeWidth="2" />
                    <line x1="15" y1="12" x2="17" y2="12" strokeWidth="2" />
                  </svg>
                }
              />

              {/* Gender Selector (Matching 3-info.jpg) */}
              <div className="w-full text-start">
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#bacfd7] mb-1.5">
                  {t.fields.gender}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setGender("female")}
                    className={`h-11 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      gender === "female"
                        ? "border-[#0080DF] dark:border-[#34d8e1] bg-[#F0F9FF] dark:bg-[#078bde]/20 text-[#0080DF] dark:text-[#fbfeff] ring-1 ring-[#0080DF]/30"
                        : "border-slate-200 dark:border-[#292b2f] bg-[#F8FAFC] dark:bg-[#2b2b2b] text-slate-600 dark:text-[#bacfd7] hover:border-slate-300 dark:hover:border-[#078bde]/50"
                    }`}
                  >
                    <span className="text-sm">♀</span>
                    <span>{t.fields.female}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGender("male")}
                    className={`h-11 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      gender === "male"
                        ? "border-[#0080DF] dark:border-[#34d8e1] bg-[#F0F9FF] dark:bg-[#078bde]/20 text-[#0080DF] dark:text-[#fbfeff] ring-1 ring-[#0080DF]/30"
                        : "border-slate-200 dark:border-[#292b2f] bg-[#F8FAFC] dark:bg-[#2b2b2b] text-slate-600 dark:text-[#bacfd7] hover:border-slate-300 dark:hover:border-[#078bde]/50"
                    }`}
                  >
                    <span className="text-sm">♂</span>
                    <span>{t.fields.male}</span>
                  </button>
                </div>
              </div>

              {/* Country (Matching 3-info.jpg) */}
              <Select
                id="patient-country"
                label={t.legacyRegister.country}
                value="Egypt"
                onChange={() => {}}
                options={[{ value: "Egypt", label: t.legacyRegister.egypt }]}
                disabled={isSubmitting}
              />

              {/* State & City (Matching 3-info.jpg) */}
              <div className="grid grid-cols-2 gap-3">
                <Select
                  id="patient-state"
                  label={t.legacyRegister.state}
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  options={[
                    { value: "Qalyubia", label: t.locations.qalyubia },
                    { value: "Cairo", label: t.locations.cairo },
                    { value: "Giza", label: t.locations.giza },
                    { value: "Alexandria", label: t.locations.alexandria },
                  ]}
                  disabled={isSubmitting}
                />

                <Select
                  id="patient-city"
                  label={t.legacyRegister.city}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  options={[
                    { value: "Benha", label: t.locations.benha },
                    { value: "Nasr City", label: t.locations.nasrCity },
                    { value: "Dokki", label: t.locations.dokki },
                    { value: "Smouha", label: t.locations.smouha },
                  ]}
                  disabled={isSubmitting}
                />
              </div>
            </>
          )}

          {/* Doctor Fields */}
          {role === "doctor" && (
            <>
              <Select
                id="doctor-specialization"
                label={t.fields.specialty}
                value={specialization}
                onChange={(e) => {
                  setSpecialization(e.target.value);
                  if (errors.specialization) {
                    setErrors((prev) => ({ ...prev, specialization: "" }));
                  }
                }}
                options={doctorSpecialties}
                error={errors.specialization}
                isRequired
                disabled={isSubmitting}
              />

              <Input
                id="doctor-license"
                label={t.fields.license}
                placeholder={t.placeholders.doctorLicenseExample}
                value={docLicense}
                onChange={(e) => {
                  setDocLicense(e.target.value);
                  if (errors.docLicense) {
                    setErrors((prev) => ({ ...prev, docLicense: "" }));
                  }
                }}
                error={errors.docLicense}
                isRequired
                disabled={isSubmitting}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  id="doctor-affiliation"
                  label={t.fields.hospital}
                  placeholder={t.placeholders.doctorHospital}
                  value={hospitalAffiliation}
                  onChange={(e) => setHospitalAffiliation(e.target.value)}
                  disabled={isSubmitting}
                />

                <Input
                  id="doctor-experience"
                  type="number"
                  min="0"
                  max="60"
                  label={t.fields.yearsExperience}
                  placeholder={t.placeholders.experience}
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </>
          )}

          {/* Pharmacist Fields */}
          {role === "pharmacist" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  id="pharmacist-license"
                  label={t.fields.pharmacistLicense}
                  placeholder={t.placeholders.pharmacistLicenseExample}
                  value={pharmLicense}
                  onChange={(e) => {
                    setPharmLicense(e.target.value);
                    if (errors.pharmLicense) {
                      setErrors((prev) => ({ ...prev, pharmLicense: "" }));
                    }
                  }}
                  error={errors.pharmLicense}
                  isRequired
                  disabled={isSubmitting}
                />

                <Input
                  id="pharmacist-syndicate"
                  label={t.fields.syndicateId}
                  placeholder={t.placeholders.syndicateExample}
                  value={syndicateId}
                  onChange={(e) => setSyndicateId(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <Input
                id="pharmacist-pharmacy-name"
                label={t.fields.pharmacyName}
                placeholder={t.placeholders.pharmacyName}
                value={pharmacyName}
                onChange={(e) => {
                  setPharmacyName(e.target.value);
                  if (errors.pharmacyName) {
                    setErrors((prev) => ({ ...prev, pharmacyName: "" }));
                  }
                }}
                error={errors.pharmacyName}
                isRequired
                disabled={isSubmitting}
              />

              <Input
                id="pharmacist-branch"
                label={t.fields.pharmacistAddress}
                placeholder={t.placeholders.pharmacyBranch}
                value={pharmacyBranch}
                onChange={(e) => setPharmacyBranch(e.target.value)}
                disabled={isSubmitting}
              />
            </>
          )}

          {/* Terms Checkbox (Matching 3-info.jpg) */}
          <div className="pt-1">
            <label className="flex items-start gap-2.5 cursor-pointer select-none text-start">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => {
                  setAgreedToTerms(e.target.checked);
                  if (errors.terms) setErrors((prev) => ({ ...prev, terms: "" }));
                }}
                className="mt-0.5 rounded dark:bg-[#2b2b2b] dark:border-[#292b2f] text-[#0080DF] focus:ring-[#0080DF]"
              />
              <span className="text-xs text-slate-600 dark:text-[#bacfd7] leading-snug">
                {t.fields.termsLead}{" "}
                <span className="text-[#0080DF] dark:text-[#7cc1f3] font-semibold hover:underline">
                  {t.fields.terms}
                </span>{" "}
                {t.fields.and}{" "}
                <span className="text-[#0080DF] dark:text-[#7cc1f3] font-semibold hover:underline">
                  {t.fields.privacy}
                </span>
              </span>
            </label>
            {errors.terms && (
              <p className="mt-1 text-xs text-red-500 dark:text-rose-400 font-medium">
                {errors.terms}
              </p>
            )}
          </div>

          {/* Submit */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full h-12 text-sm mt-2"
            isLoading={isSubmitting}
            rightIcon={
              <span className={language === "ar" ? "rotate-180" : ""}>→</span>
            }
          >
            {t.registerEntry.submit}
          </Button>
        </form>

        {/* Switch to Login */}
        <div className="text-center pt-1 text-xs text-slate-500 dark:text-[#bacfd7]">
          <span>{t.info.alreadyHaveAccount} </span>
          <Link
            href={`/auth/login?role=${role}&lang=${language}`}
            className="text-[#0080DF] dark:text-[#7cc1f3] hover:underline font-semibold"
          >
            {t.info.signIn}
          </Link>
        </div>
      </motion.div>
    </AuthCardShell>
  );
}
