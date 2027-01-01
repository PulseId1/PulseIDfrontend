/**
 * Formats backend ACL / authorization error messages into concise, user-friendly
 * English or Arabic text without overflowing containers or exposing raw backend
 * comma-separated category lists or internal flags.
 */

const CATEGORY_LABELS: Record<string, { en: string; ar: string }> = {
  AllergyMenu: { en: "Allergies", ar: "الحساسية" },
  ChronicDiseases: { en: "Chronic Conditions", ar: "الأمراض المزمنة" },
  CurrentMedications: { en: "Current Medications", ar: "الأدوية الحالية" },
  PastMedicalHistory: { en: "Past Medical History", ar: "التاريخ المرضي السابق" },
  PreviousSurgicalProcedures: { en: "Previous Surgeries", ar: "العمليات الجراحية السابقة" },
  EmergencyContact: { en: "Emergency Contact", ar: "جهة اتصال الطوارئ" },
  MedicalDiagnoses: { en: "Medical Diagnoses", ar: "التشخيصات الطبية" },
  MedicalHistory: { en: "Medical History", ar: "التاريخ الطبي" },
  Prescription: { en: "Prescriptions", ar: "الوصفات الطبية" },
  LabTests: { en: "Lab Tests", ar: "التحاليل المخبرية" },
  RadiologyTests: { en: "Radiology & X-rays", ar: "الأشعة" },
  OTC: { en: "OTC Dispensing", ar: "الأدوية بدون وصفة" },
  Consultation: { en: "Consultations", ar: "الاستشارات" },
};

export function humanizeCategoryToken(token: string, language: "en" | "ar" = "en"): string {
  const cleaned = token.trim();
  const mapped = CATEGORY_LABELS[cleaned];
  if (mapped) return mapped[language];
  return cleaned
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .trim();
}

export function isAclCategoryError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("approved access does not include") ||
    lower.includes("does not cover") ||
    lower.includes("readwrite") ||
    lower.includes("permission")
  );
}

export function formatAclError(
  errorOrMessage: unknown,
  language: "en" | "ar" = "en",
  fallback?: string,
): string {
  const raw =
    errorOrMessage instanceof Error
      ? errorOrMessage.message
      : typeof errorOrMessage === "string"
        ? errorOrMessage
        : "";
  const trimmed = raw.trim();
  if (!trimmed) {
    return (
      fallback ||
      (language === "ar"
        ? "تعذّر تنفيذ العملية. يرجى المحاولة مرة أخرى."
        : "Unable to complete this action. Please try again.")
    );
  }

  // Pattern: "Your approved access does not include CurrentMedications (approved categories: ...)."
  const missingMatch = trimmed.match(
    /approved access does not include\s+([A-Za-z0-9_]+)/i,
  );
  if (missingMatch) {
    const label = humanizeCategoryToken(missingMatch[1], language);
    return language === "ar"
      ? `لا تشمل صلاحية الوصول المعتمدة لديك فئة «${label}». يرجى إرسال طلب وصول جديد يتضمن هذه الفئة مع صلاحية التعديل.`
      : `Your approved access does not include ${label}. Send a new access request that includes ${label} with Edit permission to make changes.`;
  }

  // Pattern: Read-only grant attempting a write
  if (/read[\s-]?only|requires?\s+readwrite/i.test(trimmed)) {
    return language === "ar"
      ? "صلاحيتك الحالية للعرض فقط. أرسل طلب وصول جديد بصلاحية التعديل لإضافة أو تحديث السجلات."
      : "Your current access is View-only. Send a new access request with Edit permission to add or update records.";
  }

  // Pattern: Role restriction (403)
  if (/your role cannot/i.test(trimmed)) {
    return language === "ar"
      ? "نوع حسابك لا يملك صلاحية تنفيذ هذا الإجراء على الخادم حاليًا."
      : "Your account role does not currently have permission to perform this action.";
  }

  // Strip noisy parenthetical approved-category dumps if present
  const sanitized = trimmed
    .replace(/\(approved categories:[^)]*\)/gi, "")
    .replace(/,?\s*or leave Categories empty for all\.?/gi, ".")
    .replace(/\s{2,}/g, " ")
    .trim();

  return sanitized || trimmed;
}
