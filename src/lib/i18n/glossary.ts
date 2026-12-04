import type { GlossaryEntry } from "./types";

/**
 * Centralized Modern Standard Arabic & English healthcare terminology glossary.
 * Every dictionary slice adheres to these standard clinical and platform terms
 * so patients, doctors, and pharmacists experience consistent Arabic copy.
 */
export const PULSEID_GLOSSARY: readonly GlossaryEntry[] = [
  // User Roles
  { key: "patient", category: "roles", en: "Patient", ar: "مريض", note: "User role label" },
  { key: "doctor", category: "roles", en: "Doctor", ar: "طبيب", note: "Licensed physician role" },
  { key: "pharmacist", category: "roles", en: "Pharmacist", ar: "صيدلي", note: "Licensed pharmacist role" },

  // Core Platform & Navigation
  { key: "pulseIdBrand", category: "navigation", en: "PulseID", ar: "PulseID", note: "Proper brand name kept untranslated" },
  { key: "dashboard", category: "navigation", en: "Dashboard", ar: "لوحة التحكم" },
  { key: "home", category: "navigation", en: "Home", ar: "الرئيسية" },
  { key: "profile", category: "navigation", en: "Profile", ar: "الملف الشخصي" },
  { key: "medicalInfo", category: "navigation", en: "Medical Info", ar: "المعلومات الطبية" },
  { key: "medicalRecords", category: "navigation", en: "Medical Records", ar: "السجلات الطبية" },
  { key: "myPatients", category: "navigation", en: "My Patients", ar: "مرضاي" },
  { key: "findPatient", category: "navigation", en: "Find Patient", ar: "البحث عن مريض" },
  { key: "accessRequests", category: "navigation", en: "Access Requests", ar: "طلبات الوصول" },
  { key: "qrAccess", category: "navigation", en: "QR Access", ar: "الوصول عبر QR" },
  { key: "prescriptions", category: "navigation", en: "Prescriptions", ar: "الوصفات الطبية" },
  { key: "dispense", category: "navigation", en: "Dispense", ar: "صرف الدواء" },
  { key: "otc", category: "navigation", en: "OTC", ar: "أدوية بدون وصفة" },

  // Clinical & Medical Terminology
  { key: "bloodType", category: "clinical", en: "Blood Type", ar: "فصيلة الدم" },
  { key: "allergies", category: "clinical", en: "Allergies", ar: "الحساسية" },
  { key: "chronicConditions", category: "clinical", en: "Chronic Conditions", ar: "الأمراض المزمنة" },
  { key: "vitalSigns", category: "clinical", en: "Vital Signs", ar: "العلامات الحيوية" },
  { key: "bloodPressure", category: "clinical", en: "Blood Pressure", ar: "ضغط الدم" },
  { key: "heartRate", category: "clinical", en: "Heart Rate", ar: "معدل ضربات القلب" },
  { key: "oxygenSaturation", category: "clinical", en: "Oxygen Saturation", ar: "تشبع الأكسجين" },
  { key: "bloodGlucose", category: "clinical", en: "Blood Glucose", ar: "نسبة السكر في الدم" },
  { key: "bodyTemperature", category: "clinical", en: "Body Temperature", ar: "درجة حرارة الجسم" },
  { key: "surgeries", category: "clinical", en: "Surgeries", ar: "العمليات الجراحية" },
  { key: "familyHistory", category: "clinical", en: "Family History", ar: "التاريخ المرضي العائلي" },
  { key: "labResults", category: "clinical", en: "Lab Results", ar: "نتائج التحاليل" },
  { key: "radiology", category: "clinical", en: "Radiology & Imaging", ar: "الأشعة والتصوير الطبي" },
  { key: "vaccinations", category: "clinical", en: "Vaccinations", ar: "التطعيمات" },
  { key: "emergencyContact", category: "clinical", en: "Emergency Contact", ar: "جهة اتصال للطوارئ" },
  { key: "bmi", category: "clinical", en: "BMI", ar: "مؤشر كتلة الجسم" },

  // Prescriptions & Pharmacy
  { key: "prescription", category: "prescriptions", en: "Prescription", ar: "وصفة طبية" },
  { key: "activePrescriptions", category: "prescriptions", en: "Active Prescriptions", ar: "الوصفات الطبية النشطة" },
  { key: "dispenseMedication", category: "prescriptions", en: "Dispense Medication", ar: "صرف الدواء" },
  { key: "dosage", category: "prescriptions", en: "Dosage", ar: "الجرعة" },
  { key: "frequency", category: "prescriptions", en: "Frequency", ar: "التكرار" },
  { key: "duration", category: "prescriptions", en: "Duration", ar: "المدة" },
  { key: "diagnosis", category: "prescriptions", en: "Diagnosis", ar: "التشخيص" },
  { key: "clinicalNotes", category: "prescriptions", en: "Clinical Notes", ar: "الملاحظات السريرية" },
  { key: "medication", category: "prescriptions", en: "Medication", ar: "الدواء" },

  // Identity, Location & Profile
  { key: "nationalId", category: "profile", en: "National ID", ar: "الرقم القومي" },
  { key: "medicalLicense", category: "profile", en: "Medical License", ar: "ترخيص مزاولة المهنة" },
  { key: "specialty", category: "profile", en: "Specialty", ar: "التخصص الطبي" },
  { key: "governorate", category: "profile", en: "Governorate / State", ar: "المحافظة" },
  { key: "city", category: "profile", en: "City", ar: "المدينة" },
  { key: "gender", category: "profile", en: "Gender", ar: "النوع" },
  { key: "male", category: "profile", en: "Male", ar: "ذكر" },
  { key: "female", category: "profile", en: "Female", ar: "أنثى" },
  { key: "dateOfBirth", category: "profile", en: "Date of Birth", ar: "تاريخ الميلاد" },
  { key: "phoneNumber", category: "profile", en: "Phone Number", ar: "رقم الهاتف" },
  { key: "email", category: "profile", en: "Email Address", ar: "البريد الإلكتروني" },

  // Statuses & Access Control
  { key: "pending", category: "status", en: "Pending", ar: "قيد الانتظار" },
  { key: "approved", category: "status", en: "Approved", ar: "تمت الموافقة" },
  { key: "rejected", category: "status", en: "Rejected", ar: "مرفوض" },
  { key: "revoked", category: "status", en: "Revoked", ar: "تم إلغاء الوصول" },
  { key: "dispensed", category: "status", en: "Dispensed", ar: "تم الصرف" },
  { key: "active", category: "status", en: "Active", ar: "نشط" },
  { key: "completed", category: "status", en: "Completed", ar: "مكتمل" },
  { key: "verified", category: "status", en: "Verified", ar: "موثق" },

  // Auth
  { key: "signIn", category: "auth", en: "Sign In", ar: "تسجيل الدخول" },
  { key: "signUp", category: "auth", en: "Sign Up", ar: "إنشاء حساب" },
  { key: "logOut", category: "auth", en: "Log Out", ar: "تسجيل الخروج" },
  { key: "verifyOtp", category: "auth", en: "Verify Code", ar: "تأكيد الرمز" },
] as const;

export const GLOSSARY_BY_KEY = Object.fromEntries(
  PULSEID_GLOSSARY.map((entry) => [entry.key, entry]),
) as Record<(typeof PULSEID_GLOSSARY)[number]["key"], GlossaryEntry>;
