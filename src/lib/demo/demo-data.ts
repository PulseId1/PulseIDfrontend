/**
 * PulseID Demo Data Fixtures
 *
 * Provides realistic, internally consistent, and completely fictional
 * Egyptian healthcare demo fixtures for offline demonstration of the
 * Patient and Doctor portals.
 *
 * Operational Rules:
 * - Completely isolated from production API services.
 * - ZERO real patient or clinician data.
 * - NEVER submitted to the live backend database.
 */

import {
  UIPatientProfile,
  MedicalRecordItem,
  AccessRequestItem,
  StatesDTO,
  CitysDTO,
} from "@/lib/api/types";

export interface DemoAppointment {
  id: string;
  patientName: string;
  patientNameAr: string;
  nationalId: string;
  age: number;
  gender: "Female" | "Male";
  time: string;
  reason: string;
  status: "Checked In" | "In Progress" | "Scheduled" | "Completed";
  accessGranted: boolean;
  bloodType: string;
  phone: string;
  keyConditions: string[];
  keyAllergies: string[];
}

export interface DemoDoctorProfile {
  id: string;
  nameEn: string;
  nameAr: string;
  title: string;
  specialty: string;
  licenseNumber: string;
  nationalId: string;
  email: string;
  phone: string;
  clinicAddress: string;
  hospitalAffiliations: string[];
  bio: string;
  consultationHours: string;
  avatarUrl?: string;
  rating: number;
  totalPatients: number;
  activeGrantsCount: number;
  criticalReviewsCount: number;
}

export interface DemoAccount {
  id: string;
  role: "patient" | "doctor" | "pharmacist";
  typeId: 1 | 2 | 3;
  fullName: string;
  fullNameAr?: string;
  email: string;
  phone: string;
  nationalId: string;
  password: string;
  userName: string;
  gender: "male" | "female";
  birthDate: string;
  createdAt: string;
  address?: string;
  state?: string;
  city?: string;
  // Patient specific
  bloodType?: string;
  bloodTypeId?: number;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  initialCondition?: string;
  // Doctor specific
  license?: string;
  specialty?: string;
  hospitalAffiliation?: string;
  title?: string;
  clinicAddress?: string;
  medicalLicenseName?: string;
  medicalLicenseSize?: number;
  professionalIdName?: string;
  professionalIdSize?: number;
  verificationStatus?: "verified" | "pending";
}

/**
 * Predefined Demonstration Accounts
 * Includes default Egyptian fixtures for Sara Mahmoud Ibrahim (Patient)
 * and Dr. Tarek Al-Husseini (Doctor), alongside accounts dynamically
 * registered during the user session.
 */
export const INITIAL_DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "PID-8924-EGY",
    role: "patient",
    typeId: 1,
    fullName: "Ahmed Hassan",
    fullNameAr: "أحمد حسن",
    email: "ahmed.hassan@pulseid-demo.eg",
    phone: "01012345678",
    userName: "ahmed.hassan",
    nationalId: "29209140108924",
    password: "Password123!",
    gender: "male",
    birthDate: "1992-09-14",
    createdAt: "2026-11-01T00:00:00.000Z",
    address: "Nasr City, Cairo, Egypt",
    state: "Cairo",
    city: "Nasr City",
    bloodType: "O+",
    bloodTypeId: 1,
    emergencyContactName: "Hassan Mohamed",
    emergencyContactPhone: "01001234567",
    emergencyContactRelation: "Father",
    initialCondition: "Mild Hypertension",
  },
  {
    id: "DOC-DEMO-8842",
    role: "doctor",
    typeId: 2,
    fullName: "Dr. Tarek Al-Husseini",
    fullNameAr: "د. طارق الحسيني",
    email: "dr.tarek.husseini@pulseid-demo.eg",
    phone: "01223456789",
    userName: "dr.tarek",
    nationalId: "28405160109988",
    password: "Password123!",
    gender: "male",
    birthDate: "1984-05-16",
    createdAt: "2026-11-01T00:00:00.000Z",
    address: "Suite 402, Elite Medical Tower, Road 90, New Cairo, Egypt",
    state: "Cairo",
    city: "New Cairo",
    license: "EG-MED-491028",
    specialty: "Pulmonology, Allergy & Critical Care Medicine",
    hospitalAffiliation: "Kasr Al Ainy University Hospitals & New Cairo Specialized Hospital",
    title: "MD, FCCP — Senior Consultant Pulmonologist",
    clinicAddress: "Suite 402, Elite Medical Tower, Road 90, New Cairo, Egypt",
  },
  {
    id: "PH-284",
    role: "pharmacist",
    typeId: 3,
    fullName: "Pharmacist Mohamed Ali",
    fullNameAr: "صيدلي محمد علي",
    email: "mohamed.ali@pulseid-demo.eg",
    phone: "01123456789",
    userName: "ph.mohamed",
    nationalId: "28807150104821",
    password: "Password123!",
    gender: "male",
    birthDate: "1988-07-15",
    createdAt: "2026-11-01T00:00:00.000Z",
    address: "Al Shifa Pharmacy, El Merghany St, Heliopolis, Cairo, Egypt",
    state: "Cairo",
    city: "Heliopolis",
    license: "PH-2841-EGY",
    specialty: "Clinical Pharmacy & Medication Safety Review",
    hospitalAffiliation: "Al Shifa Pharmacy Network",
    title: "PharmD — Lead Clinical Pharmacist",
    clinicAddress: "Al Shifa Pharmacy, Branch 12, Heliopolis, Cairo",
  },
];

/**
 * Primary Fictional Demo Patient: Ahmed Hassan (Matching Figma Node 299:1910 / 299:4931)
 * Authentic Egyptian patient profile with Mild Hypertension, Penicillin allergy,
 * verified prescriptions, lab records, and emergency contacts.
 */
export const INITIAL_DEMO_PATIENT: UIPatientProfile = {
  id: "PID-8924-EGY",
  nameEn: "Ahmed Hassan",
  nameAr: "أحمد حسن",
  nationalId: "29209140108924",
  birthDate: "1992-09-14T00:00:00.000Z",
  genderTypeId: 1, // Male
  bloodTypeId: 1, // O+
  phone: "01012345678",
  email: "ahmed.hassan@pulseid-demo.eg",
  address: "Nasr City, Cairo, Egypt",
  emergencyContacts: [
    {
      id: "ec-1",
      fullName: "Hassan Mohamed",
      phone: "01001234567",
      relationship: "Father",
    },
    {
      id: "ec-2",
      fullName: "Mariam Hassan",
      phone: "01123456789",
      relationship: "Sister",
    },
  ],
  chronicDiseases: [
    {
      id: 1,
      name: "Mild Hypertension",
      date: "Jan 2025",
      notes: "Essential hypertension. Monitored via Connected Omron Device Ecosystem.",
      status: "Active Follow-up",
      latestReading: "128/82 mmHg",
      connectedDevice: "Omron Evolv BP7000",
      assignedTherapy: "Lisinopril 10mg",
      physician: "Dr. Sherif Mansour",
    },
    {
      id: 2,
      name: "Asthma (Mild Intermittent)",
      date: "Nov 2024",
      notes: "Verified with Ministry of Health National Respiratory Registry.",
      status: "Seasonal Trigger",
      assignedTherapy: "Ventolin Inhaler (100mcg)",
      physician: "Al-Borg Diagnostic Center",
      triggers: ["Cold Weather", "Dust & Pollen", "Vigorous Cardio"],
      emergencyProtocol: "2 puffs as needed for wheezing or prior to heavy exercise.",
    },
  ],
  allergyMenu: [
    {
      id: 1,
      name: "Penicillin",
      severity: "Severe",
      reactionType: "Anaphylaxis risk",
      date: "Documented 2020",
    },
    {
      id: 2,
      name: "Dust Mites",
      severity: "Moderate",
      reactionType: "Respiratory allergy",
      date: "Documented 2022",
    },
  ],
  currentMedications: [
    {
      id: 1,
      name: "Lisinopril",
      dosage: "10 mg tablet",
      frequency: "1 tablet daily (Morning)",
      assignedBy: "Dr. Sherif Mansour",
      date: "2025-01-10",
      status: "Active",
    },
    {
      id: 2,
      name: "Ventolin Inhaler",
      dosage: "100 mcg inhaler",
      frequency: "2 puffs as needed",
      assignedBy: "Dr. Laila Mostafa",
      date: "2024-11-08",
      status: "Active",
    },
  ],
  pastMedicalHistory: [
    {
      id: 1,
      name: "Pneumonia",
      date: "Winter 2022",
      conditionDescription: "Treated as outpatient at Cleopatra Hospital. Full resolution.",
      recoveryStatus: "Fully Resolved",
    },
    {
      id: 2,
      name: "Concussion",
      date: "Summer 2019",
      conditionDescription: "Sports-related mild concussion. CT scan clear. Full recovery.",
      recoveryStatus: "Resolved",
    },
  ],
  previousSurgicalProcedures: [
    {
      id: 1,
      name: "Appendectomy (2018)",
      date: "June 2018",
      hospital: "Dar Al Fouad Hospital",
      surgeon: "Dr. Tarek Mansour",
      reason: "Acute appendicitis; uncomplicated laparoscopic procedure under general anesthesia.",
    },
  ],
};

/**
 * Fictional Demo Patient Medical Records
 */
export const DEMO_MEDICAL_RECORDS: MedicalRecordItem[] = [
  // --- 1. Medical History (Figma Node 299:3677) ---
  {
    id: "rec-his-1",
    category: "history",
    title: "Community-acquired pneumonia",
    subtitle: "Jun 18–25, 2023 • Dr. Omar Farouk • Internal Medicine",
    date: "Jun 18–25, 2023",
    facility: "Cairo University Hospital",
    doctor: "Dr. Omar Farouk",
    statusBadge: { label: "Recovered", variant: "normal" },
    description: "Condition: Right lower-lobe pneumonia, treated as an outpatient. Treatment: Seven-day antibiotic course, hydration and clinical follow-up. Recovery: Symptoms resolved; no ongoing respiratory limitations.",
    pdfAvailable: true,
    isBackendSupported: false,
  },
  {
    id: "rec-his-2",
    category: "history",
    title: "Mild concussion",
    subtitle: "Jun 03–17, 2024 • Dr. Mona El-Shazly • Neurology",
    date: "Jun 03–17, 2024",
    facility: "Al Borg Medical Center",
    doctor: "Dr. Mona El-Shazly",
    statusBadge: { label: "Recovered", variant: "normal" },
    description: "Condition: Headache and dizziness after a minor sports injury; no loss of consciousness. Treatment: Relative rest and a gradual return to normal activities. Recovery: Symptoms resolved at follow-up; no persistent neurological deficit.",
    pdfAvailable: true,
    isBackendSupported: false,
  },

  // --- 2. Lab Tests & Biomarkers (Figma Node 1005:7559) ---
  {
    id: "rec-lab-1",
    category: "labs",
    title: "Fasting Blood Glucose",
    subtitle: "Requested by: Dr. Sherif Mansour • Laboratory: Al Borg Diagnostics, Maadi Branch • Date: Aug 14, 2024",
    date: "Aug 14, 2024",
    facility: "Al Borg Diagnostics, Maadi Branch",
    doctor: "Dr. Sherif Mansour",
    requestedBy: "Dr. Sherif Mansour",
    performedBy: "Dr. Hoda Kamal (Clinical Pathologist)",
    laboratory: "Al Borg Diagnostics, Maadi Branch",
    studySizeLabel: "186 MB",
    biomarker: {
      minLabel: "Fasting Baseline: 70 mg/dL",
      valueLabel: "Patient: 94 mg/dL",
      maxLabel: "Upper Normal: 99 mg/dL",
      percent: 78,
      rangeNote: "Optimal Clinical Range",
      statusNote: "Within safe physiological threshold",
    },
    statusBadge: { label: "Normal (94 mg/dL)", variant: "normal" },
    metrics: [
      { label: "Fasting Baseline", value: "70 mg/dL" },
      { label: "Patient", value: "94 mg/dL" },
      { label: "Upper Normal", value: "99 mg/dL" },
    ],
    findings: "Optimal Clinical Range (70–99 mg/dL). Within safe physiological threshold.",
    pdfAvailable: true,
    isBackendSupported: false,
  },
  {
    id: "rec-lab-2",
    category: "labs",
    title: "Comprehensive Lipid Panel",
    subtitle: "Requested by: Dr. Mona El-Shazly • Laboratory: Al Borg Diagnostics, Maadi Branch • Date: Oct 28, 2026",
    date: "Oct 28, 2026",
    facility: "Al Borg Diagnostics, Maadi Branch",
    doctor: "Dr. Mona El-Shazly",
    requestedBy: "Dr. Mona El-Shazly",
    performedBy: "Al Borg Automated Chemistry Lab",
    laboratory: "Al Borg Diagnostics, Maadi Branch",
    studySizeLabel: "42 MB",
    biomarker: {
      minLabel: "Optimal: <150 mg/dL",
      valueLabel: "Patient: 178 mg/dL",
      maxLabel: "Borderline High: 200 mg/dL",
      percent: 62,
      rangeNote: "Optimal Clinical Range",
      statusNote: "Total cholesterol within desirable threshold",
    },
    instructions: "Fast 10–12 hours prior to morning blood draw.",
    statusBadge: { label: "Normal (178 mg/dL)", variant: "normal" },
    metrics: [
      { label: "HDL (GOOD)", value: "54 mg/dL", note: "Optimal (>40)" },
      { label: "LDL (CALCULATED)", value: "102 mg/dL", note: "Near Optimal" },
      { label: "TRIGLYCERIDES", value: "110 mg/dL", note: "Normal (<150)" },
      { label: "NON-HDL", value: "124 mg/dL", note: "Low Risk" },
    ],
    findings: "HDL 54 mg/dL, LDL 102 mg/dL, Triglycerides 110 mg/dL, Non-HDL 124 mg/dL.",
    pdfAvailable: true,
    isBackendSupported: false,
  },
  {
    id: "rec-lab-3",
    category: "labs",
    title: "Complete Blood Count (CBC)",
    subtitle: "Requested by: Dr. Sherif Mansour • Laboratory: Al Borg Diagnostics • Date: Aug 14, 2024",
    date: "Aug 14, 2024",
    facility: "Al Borg Diagnostics",
    doctor: "Dr. Sherif Mansour",
    requestedBy: "Dr. Sherif Mansour",
    performedBy: "Hematology Spectrometry Unit",
    laboratory: "Al Borg Diagnostics",
    studySizeLabel: "24 MB",
    statusBadge: { label: "Within range", variant: "normal" },
    description: "Hemoglobin: 14.8 g/dL (13.5–17.5) • WBC: 6.4 ×10⁹/L (4.0–11.0) • Platelets: 245 ×10⁹/L (150–450) • Hematocrit: 44% (41–53). Interpretation: No anemia, leukocytosis or platelet abnormality.",
    pdfAvailable: true,
    isBackendSupported: false,
  },
  {
    id: "rec-lab-4",
    category: "labs",
    title: "HbA1c (Glycated Hemoglobin)",
    subtitle: "Requested by: Dr. Laila Mostafa • Laboratory: Al Mokhtabar Labs, Dokki • Date: Oct 25, 2026",
    date: "Oct 25, 2026",
    facility: "Al Mokhtabar Labs, Dokki",
    doctor: "Dr. Laila Mostafa",
    doctorId: "dr-laila-mostafa",
    requestedBy: "Dr. Laila Mostafa",
    performedBy: "Dr. Tarek Fouad (Lab Director)",
    laboratory: "Al Mokhtabar Labs, Dokki",
    studySizeLabel: "18 MB",
    biomarker: {
      minLabel: "Target Lower: 4.5%",
      valueLabel: "Patient: 6.8%",
      maxLabel: "Clinical Target: 7.0%",
      percent: 72,
      rangeNote: "Optimal Clinical Range",
      statusNote: "Improved glycemic control vs prior 7.4%",
    },
    statusBadge: { label: "Controlled (6.8%)", variant: "normal" },
    findings: "Glycemic control improved compared to baseline (7.4%). Continue current regimen and daily glucose log.",
    pdfAvailable: true,
    isBackendSupported: false,
  },

  // --- 3. Radiology & X-rays (Figma Node 1005:8175) ---
  {
    id: "rec-rad-1",
    category: "radiology",
    title: "Chest PA Digital Radiograph",
    subtitle: "Aug 14, 2024 • XR-2024-884 • Dr. Nader Fouad",
    date: "Aug 14, 2024",
    facility: "Cairo Scan Diagnostic Imaging",
    doctor: "Dr. Nader Fouad",
    doctorId: "dr-nader-fouad",
    requestedBy: "Dr. Tarek Ezzat",
    performedBy: "Dr. Nader Fouad",
    bodyPart: "Chest",
    studyCode: "XR-2024-884",
    studySizeLabel: "186 MB",
    statusBadge: { label: "No acute findings", variant: "normal" },
    findings: "Findings: Lungs clear; no focal infiltrates, consolidation or pleural effusion. Normal cardiothoracic ratio; skeletal thorax intact.",
    dicomViewerUrl: "#dicom",
    downloadUrl: "#download",
    pdfAvailable: true,
    isBackendSupported: false,
  },
  {
    id: "rec-rad-2",
    category: "radiology",
    title: "Brain MRI",
    subtitle: "Jun 04, 2024 • MRI-2024-1092 • Dr. Mona El-Shazly",
    date: "Jun 04, 2024",
    facility: "Al Borg Scan & Radiology Center",
    doctor: "Dr. Mona El-Shazly",
    requestedBy: "Dr. Mona El-Shazly",
    performedBy: "Dr. Nader Fouad",
    bodyPart: "Brain",
    studyCode: "MRI-2024-1092",
    studySizeLabel: "312 MB",
    statusBadge: { label: "Normal study", variant: "normal" },
    findings: "Findings: No acute infarct, intracranial hemorrhage or mass effect. Normal ventricular size. No structural abnormality following the concussion.",
    dicomViewerUrl: "#dicom",
    downloadUrl: "#download",
    pdfAvailable: true,
    isBackendSupported: false,
  },
  {
    id: "rec-rad-3",
    category: "radiology",
    title: "Head CT without contrast",
    subtitle: "Jun 03, 2024 • CT-2024-615 • Dr. Nader Fouad",
    date: "Jun 03, 2024",
    facility: "Cairo Scan Diagnostic Imaging",
    doctor: "Dr. Nader Fouad",
    doctorId: "dr-nader-fouad",
    requestedBy: "Dr. Mona El-Shazly",
    performedBy: "Dr. Nader Fouad",
    bodyPart: "Head",
    studyCode: "CT-2024-615",
    studySizeLabel: "148 MB",
    statusBadge: { label: "No acute findings", variant: "normal" },
    findings: "Findings: No acute intracranial hemorrhage, skull fracture or midline shift. Clinical follow-up recommended for persistent symptoms.",
    dicomViewerUrl: "#dicom",
    downloadUrl: "#download",
    pdfAvailable: true,
    isBackendSupported: false,
  },
  {
    id: "rec-rad-4",
    category: "radiology",
    title: "Thyroid Ultrasound",
    subtitle: "Jul 22, 2026 • US-2026-338 • Dr. Salma Adel",
    date: "Jul 22, 2026",
    facility: "Al Borg Scan & Radiology Center",
    doctor: "Dr. Salma Adel",
    requestedBy: "Dr. Laila Mostafa",
    performedBy: "Dr. Salma Adel",
    bodyPart: "Neck / Thyroid",
    studyCode: "US-2026-338",
    studySizeLabel: "64 MB",
    statusBadge: { label: "Normal study", variant: "normal" },
    findings: "Findings: Normal thyroid gland size and homogeneous echogenicity; no discrete nodules or cervical lymphadenopathy.",
    dicomViewerUrl: "#dicom",
    downloadUrl: "#download",
    pdfAvailable: true,
    isBackendSupported: false,
  },

  // --- 4. Medical Diagnoses (Figma Node 1005:8772) ---
  {
    id: "rec-diag-1",
    category: "diagnoses",
    title: "Community-acquired pneumonia",
    subtitle: "Jun 18, 2023 • Dr. Omar Farouk • Internal Medicine",
    date: "Jun 18, 2023",
    facility: "Cairo University Hospital",
    doctor: "Dr. Omar Farouk",
    doctorId: "dr-omar-farouk",
    severity: "Moderate · resolved",
    description: "Acute right lower-lobe respiratory infection with cough and fever.",
    treatment: "Outpatient antibiotic course and supportive care.",
    followUp: "Full clinical recovery documented Jun 25, 2023.",
    studySizeLabel: "12 MB",
    statusBadge: { label: "Moderate · resolved", variant: "resolved" },
    pdfAvailable: true,
    isBackendSupported: false,
  },
  {
    id: "rec-diag-2",
    category: "diagnoses",
    title: "Concussion without loss of consciousness",
    subtitle: "Jun 03, 2024 • Dr. Mona El-Shazly • Neurology",
    date: "Jun 03, 2024",
    facility: "Al Borg Medical Center",
    doctor: "Dr. Mona El-Shazly",
    severity: "Mild · resolved",
    description: "Transient headache and dizziness following a sports injury.",
    treatment: "CT and subsequent MRI showed no acute structural injury; relative rest advised.",
    followUp: "Symptoms resolved by Jun 17, 2024.",
    studySizeLabel: "15 MB",
    statusBadge: { label: "Mild · resolved", variant: "resolved" },
    pdfAvailable: true,
    isBackendSupported: false,
  },
  {
    id: "rec-diag-3",
    category: "diagnoses",
    title: "Borderline LDL elevation",
    subtitle: "Aug 14, 2024 • Dr. Omar Farouk • Internal Medicine",
    date: "Aug 14, 2024",
    facility: "Cairo University Hospital",
    doctor: "Dr. Omar Farouk",
    doctorId: "dr-omar-farouk",
    severity: "Mild · monitored",
    description: "LDL cholesterol 102 mg/dL, within the near-optimal range.",
    treatment: "Heart-healthy diet and regular physical activity; no medication initiated.",
    followUp: "Routine lipid reassessment at the next annual review.",
    studySizeLabel: "9 MB",
    statusBadge: { label: "Mild · monitored", variant: "monitored" },
    pdfAvailable: true,
    isBackendSupported: false,
  },

  // --- 5. Prescriptions (Figma Nodes 1006:9889, 1006:9485, 1006:9557) ---
  {
    id: "rec-rx-1",
    category: "prescriptions",
    title: "Amoxicillin + Paracetamol",
    subtitle: "RX-240814-01  •  Added Aug 14, 2024  •  Dispensed Aug 15, 2024",
    date: "Aug 14, 2024",
    facility: "Mariam Adel · El Ezaby Pharmacy, Maadi",
    doctor: "Dr. Nader Fouad · Internal Medicine",
    doctorId: "dr-nader-fouad",
    statusBadge: { label: "DISPENSED", variant: "active" },
    description: "Amoxicillin 500 mg • Paracetamol 500 mg",
    findings: "Verified therapeutic prescription: Amoxicillin 500 mg (3 times/day) & Paracetamol 500 mg (Up to 3 times/day as needed).",
    prescriptionMeta: {
      rxCode: "RX-240814-01",
      addedDate: "Aug 14, 2024",
      dispensedDate: "Aug 15, 2024",
      origin: "doctor",
      status: "dispensed",
      doctorId: "dr-nader-fouad",
      doctorName: "Dr. Nader Fouad",
      doctorSpecialty: "Internal Medicine",
      pharmacistId: "mariam-adel",
      pharmacistName: "Mariam Adel",
      pharmacyName: "El Ezaby Pharmacy",
      pharmacyLocation: "Maadi",
      medications: [
        {
          name: "Amoxicillin 500 mg",
          quantity: "21 capsules",
          dosage: "1 capsule",
          frequency: "3 times/day",
          duration: "7 days",
          instructions: "Take with water.",
        },
        {
          name: "Paracetamol 500 mg",
          quantity: "12 tablets",
          dosage: "1 tablet",
          frequency: "Up to 3 times/day",
          duration: "4 days",
          instructions: "As needed for pain or fever.",
        },
      ],
    },
    pdfAvailable: true,
    isBackendSupported: false,
  },
  {
    id: "rec-rx-2",
    category: "prescriptions",
    title: "Augmentin + Cataflam",
    subtitle: "RX-240702-02  •  Added Jul 02, 2024",
    date: "Jul 02, 2024",
    facility: "Patient Added",
    doctor: "",
    instructions: "Taken with meals (patient note).",
    statusBadge: { label: "PATIENT ADDED", variant: "normal" },
    description: "Augmentin 625 mg • Cataflam 50 mg",
    findings: "Self-recorded prescription added by patient.",
    prescriptionMeta: {
      rxCode: "RX-240702-02",
      addedDate: "Jul 02, 2024",
      origin: "patient",
      status: "patient_added",
      instructions: "Taken with meals (patient note).",
      medications: [
        {
          name: "Augmentin 625 mg",
          quantity: "21 tablets",
          dosage: "1 tablet",
          frequency: "3 times/day",
          duration: "7 days",
          instructions: "Taken with meals.",
        },
        {
          name: "Cataflam 50 mg",
          quantity: "10 tablets",
          dosage: "1 tablet",
          frequency: "2 times/day",
          duration: "5 days",
          instructions: "Taken with meals.",
        },
      ],
    },
    pdfAvailable: true,
    isBackendSupported: false,
  },
  {
    id: "rec-rx-3",
    category: "prescriptions",
    title: "Vitamin D3",
    subtitle: "RX-240618-03 • Issued Jun 18, 2024",
    date: "Jun 18, 2024",
    facility: "Nada Fathy · El Ezaby Pharmacy, Heliopolis",
    doctor: "Dr. Karim Samir · Endocrinology",
    doctorId: "dr-karim-samir",
    statusBadge: { label: "DISPENSED", variant: "active" },
    description: "Cholecalciferol 50,000 IU",
    findings: "Verified maintenance therapy: Cholecalciferol (Vitamin D3) 50,000 IU capsule once weekly with food for 8 weeks.",
    prescriptionMeta: {
      rxCode: "RX-240618-03",
      addedDate: "Jun 18, 2024",
      dispensedDate: "Jun 18, 2024",
      origin: "doctor",
      status: "dispensed",
      doctorId: "dr-karim-samir",
      doctorName: "Dr. Karim Samir",
      doctorSpecialty: "Endocrinology",
      pharmacistId: "nada-fathy",
      pharmacistName: "Nada Fathy",
      pharmacyName: "El Ezaby Pharmacy",
      pharmacyLocation: "Heliopolis",
      medications: [
        {
          name: "Cholecalciferol 50,000 IU",
          quantity: "8 capsules",
          dosage: "1 capsule",
          frequency: "Once weekly",
          duration: "8 weeks",
          instructions: "Take after main meal.",
        },
      ],
    },
    pdfAvailable: true,
    isBackendSupported: false,
  },

  // --- 6. OTC Dispensing (Figma Node 526:10081) ---
  {
    id: "rec-otc-1",
    category: "otc",
    title: "Panadol Extra (Paracetamol 500mg + Caffeine 65mg)",
    subtitle: "OTC-2026-412 • Dispensed Oct 28, 2026 • Mariam Adel · El Ezaby Pharmacy, Maadi",
    date: "2026-10-28",
    facility: "El Ezaby Pharmacy · Maadi, Cairo",
    doctor: "Mariam Adel (PharmD)",
    statusBadge: { label: "Dispensed • OTC", variant: "normal" },
    description: "Dispensed 24 caplets for acute tension headache relief.",
    findings: "Active ingredient: Paracetamol 500 mg + Caffeine 65 mg • Quantity: 24 caplets • Dosage: 1–2 caplets every 6 hours as needed (max 8/24h).",
    pdfAvailable: false,
    isBackendSupported: false,
  },
  {
    id: "rec-otc-2",
    category: "otc",
    title: "Otrivin Adult Nasal Spray 0.1% (Xylometazoline)",
    subtitle: "OTC-2026-318 • Dispensed Oct 14, 2026 • Nada Fathy · El Ezaby Pharmacy, Heliopolis",
    date: "2026-10-14",
    facility: "El Ezaby Pharmacy · Heliopolis, Cairo",
    doctor: "Nada Fathy (PharmD)",
    statusBadge: { label: "Dispensed • OTC", variant: "normal" },
    description: "Dispensed 10 ml nasal spray for seasonal nasal congestion.",
    findings: "Active ingredient: Xylometazoline HCl 0.1% • Quantity: 1 bottle (10 ml) • Dosage: 1 spray per nostril up to 3 times daily for max 5 days.",
    pdfAvailable: false,
    isBackendSupported: false,
  },
];

/**
 * Fictional Demo Doctor Profile: Dr. Tarek Al-Husseini
 */
export const INITIAL_DEMO_DOCTOR: DemoDoctorProfile = {
  id: "DOC-DEMO-8842",
  nameEn: "Dr. Tarek Al-Husseini",
  nameAr: "د. طارق الحسيني",
  title: "MD, FCCP — Consultant Pulmonologist",
  specialty: "Pulmonology, Allergy & Critical Care Medicine",
  licenseNumber: "EG-MED-491028",
  nationalId: "28405160109988",
  email: "dr.tarek.husseini@pulseid-demo.eg",
  phone: "01223456789",
  clinicAddress: "Suite 402, Elite Medical Tower, Road 90, New Cairo, Egypt",
  hospitalAffiliations: [
    "Faculty of Medicine, Kasr Al Ainy Hospitals (Associate Professor)",
    "New Cairo Specialized Hospital (Head of Pulmonary Division)",
    "Air Force Specialized Hospital (Visiting Consultant)",
  ],
  bio: "Fellow of the American College of Chest Physicians (FCCP) with 18+ years of clinical experience in adult asthma management, COPD intervention, and pulmonary diagnostics.",
  consultationHours: "Sunday to Thursday: 09:00 AM – 03:00 PM",
  rating: 4.9,
  totalPatients: 1420,
  activeGrantsCount: 14,
  criticalReviewsCount: 3,
};

/**
 * Fictional Consultation Queue for Doctor Dashboard
 */
export const DEMO_APPOINTMENTS: DemoAppointment[] = [
  {
    id: "apt-101",
    patientName: "Sara Mahmoud Ibrahim",
    patientNameAr: "سارة محمود إبراهيم",
    nationalId: "29804120108924",
    age: 28,
    gender: "Female",
    time: "09:30 AM",
    reason: "Asthma Follow-up & Spirometry Assessment",
    status: "In Progress",
    accessGranted: true,
    bloodType: "A+",
    phone: "01098765432",
    keyConditions: ["Bronchial Asthma"],
    keyAllergies: ["Penicillin (Severe)", "Aspirin"],
  },
  {
    id: "apt-102",
    patientName: "Mohamed El-Sayed Gad",
    patientNameAr: "محمد السيد جاد",
    nationalId: "28509120104455",
    age: 41,
    gender: "Male",
    time: "10:15 AM",
    reason: "Post-COVID Chronic Cough & CT Evaluation",
    status: "Checked In",
    accessGranted: true,
    bloodType: "O+",
    phone: "01011223344",
    keyConditions: ["Hypertension", "Post-Viral Cough"],
    keyAllergies: ["Sulfa Drugs"],
  },
  {
    id: "apt-103",
    patientName: "Hoda Abdel-Rahman",
    patientNameAr: "هدى عبد الرحمن",
    nationalId: "29107180106677",
    age: 35,
    gender: "Female",
    time: "11:00 AM",
    reason: "Severe Allergic Rhinitis & Sinusitis Flare",
    status: "Scheduled",
    accessGranted: false,
    bloodType: "B+",
    phone: "01144556677",
    keyConditions: ["Chronic Sinusitis"],
    keyAllergies: ["Latex"],
  },
  {
    id: "apt-104",
    patientName: "Youssef Mansour Ali",
    patientNameAr: "يوسف منصور علي",
    nationalId: "27803040101122",
    age: 48,
    gender: "Male",
    time: "11:45 AM",
    reason: "Pre-Operative Pulmonary Clearance (Hernia Repair)",
    status: "Scheduled",
    accessGranted: true,
    bloodType: "AB+",
    phone: "01233445566",
    keyConditions: ["Mild COPD", "Ex-Smoker"],
    keyAllergies: ["None known"],
  },
  {
    id: "apt-105",
    patientName: "Layla Karim Helmy",
    patientNameAr: "ليلى كريم حلمي",
    nationalId: "29512080103399",
    age: 30,
    gender: "Female",
    time: "01:00 PM",
    reason: "Nocturnal Cough & Suspected Cough-Variant Asthma",
    status: "Scheduled",
    accessGranted: false,
    bloodType: "A-",
    phone: "01099887766",
    keyConditions: ["GERD"],
    keyAllergies: ["Erythromycin"],
  },
  {
    id: "apt-106",
    patientName: "Ahmed Mostafa Fawzy",
    patientNameAr: "أحمد مصطفى فوزي",
    nationalId: "28206250102288",
    age: 44,
    gender: "Male",
    time: "01:45 PM",
    reason: "Sleep Study Review (Obstructive Sleep Apnea)",
    status: "Scheduled",
    accessGranted: true,
    bloodType: "O-",
    phone: "01188776655",
    keyConditions: ["Severe OSA", "Hypertension"],
    keyAllergies: ["Iodinated Contrast"],
  },
];

/**
 * Fictional Access Requests for Patient & Doctor Portals
 */
export const DEMO_ACCESS_REQUESTS: AccessRequestItem[] = [
  {
    id: "ar-1048",
    requestId: "AR-1048",
    doctorId: "dr-sara-ahmed",
    doctorName: "Dr. Sara Ahmed",
    doctorSpecialty: "Cardiologist",
    hospitalClinic: "Cairo Heart Clinic",
    avatarUrl: "/assets/doctor/dr-sara-ahmed.png",
    status: "pending",
    requestedDate: "3 Nov 2026",
    accessExpires: "10 Nov 2026",
    permissionLevel: "View permission",
    reasonForAccess: "Review cardiac risk factors before your cardiology consultation.",
    permissions: [
      { category: "Medical History", details: "Pneumonia, Concussion", recordsCount: 2, items: ["Pneumonia · 12 Mar 2024", "Concussion · 6 Sep 2023"] },
      { category: "Lab Tests", details: "Fasting Blood Glucose, Comprehensive Lipid Panel", recordsCount: 2, items: ["Fasting Blood Glucose · 14 Aug 2024", "Comprehensive Lipid Panel · 14 Aug 2024"] },
      { category: "Allergies", details: "Documented seasonal & medicinal allergies", recordsCount: 1, items: ["Penicillin · Documented 2021"] },
    ],
    viewOnly: true,
    expiresText: "Pending Approval · Requested 3 Nov 2026",
    isBackendSupported: false,
  },
  {
    id: "ar-1047",
    requestId: "AR-1047",
    doctorId: "dr-omar-farouk",
    doctorName: "Dr. Omar Farouk",
    doctorSpecialty: "Internal Medicine",
    hospitalClinic: "Al Salam International Hospital",
    avatarUrl: "/assets/doctor/dr-omar-farouk.png",
    status: "pending",
    requestedDate: "2 Nov 2026",
    accessExpires: "17 Nov 2026",
    permissionLevel: "Edit permission",
    reasonForAccess: "Reconcile your medication list and update documented allergies.",
    permissions: [
      { category: "Allergies", details: "Update documented drug and food allergies", recordsCount: 1, items: ["Penicillin allergy updates"] },
      { category: "Prescriptions", details: "Active therapeutic dosages and schedules", recordsCount: 2, items: ["Metformin 500mg", "Cholecalciferol 50,000 IU"] },
    ],
    viewOnly: false,
    expiresText: "Pending Approval · Requested 2 Nov 2026",
    isBackendSupported: false,
  },
  {
    id: "ar-1042",
    requestId: "AR-1042",
    doctorId: "dr-laila-mostafa",
    doctorName: "Dr. Laila Mostafa",
    doctorSpecialty: "Endocrinologist",
    hospitalClinic: "Dar Al Fouad Hospital",
    avatarUrl: "/assets/doctor/dr-laila-mostafa.png",
    status: "approved",
    requestedDate: "28 Oct 2026",
    accessExpires: "28 Nov 2026",
    approvedDate: "29 Oct 2026",
    decidedAt: "29 Oct 2026",
    permissionLevel: "View permission",
    reasonForAccess: "Monitor glucose levels and review your current treatment plan.",
    permissions: [
      { category: "Medical History", details: "Type 2 diabetes & endocrine assessments", recordsCount: 2, items: ["Type 2 Diabetes Review", "Endocrine Consultation"] },
      { category: "Lab Tests", details: "HbA1c & metabolic blood panels", recordsCount: 2, items: ["HbA1c test 6.8%", "Fast blood panel"] },
      { category: "Allergies", details: "Documented seasonal & medicinal allergies", recordsCount: 1, items: ["Penicillin"] },
      { category: "Prescriptions", details: "Metformin 500mg, Vitamin D3 50,000 IU", recordsCount: 2, items: ["Metformin 500mg", "Cholecalciferol"] },
    ],
    decisionNote: "Approved 29 Oct 2026 · Access started",
    statusFooter: "Access is active",
    viewOnly: true,
    expiresText: "Active Access · Scheduled to expire 28 Nov 2026",
    isBackendSupported: false,
  },
  {
    id: "ar-1041",
    requestId: "AR-1041",
    doctorId: "dr-youssef-adel",
    doctorName: "Dr. Youssef Adel",
    doctorSpecialty: "Pulmonologist",
    hospitalClinic: "Cairo Chest Clinic",
    avatarUrl: "/assets/figma/updates/dr-youssef-adel.png",
    status: "approved",
    requestedDate: "24 Oct 2026",
    accessExpires: "24 Nov 2026",
    approvedDate: "25 Oct 2026",
    decidedAt: "25 Oct 2026",
    permissionLevel: "View permission",
    reasonForAccess: "Review recent test results before a respiratory follow-up.",
    permissions: [
      { category: "Medical History", details: "Respiratory consultations & asthma history", recordsCount: 1, items: ["Asthma Baseline"] },
      { category: "Lab Tests", details: "CBC & inflammatory markers", recordsCount: 1, items: ["Complete Blood Count"] },
    ],
    decisionNote: "Approved 25 Oct 2026 · Access started",
    statusFooter: "Access is active",
    viewOnly: true,
    expiresText: "Active Access · Scheduled to expire 24 Nov 2026",
    isBackendSupported: false,
  },
  {
    id: "ar-1043",
    requestId: "AR-1043",
    doctorId: "dr-hany-nabil",
    doctorName: "Dr. Hany Nabil",
    doctorSpecialty: "Orthopedic Surgeon",
    hospitalClinic: "Nile Orthopedic Center",
    avatarUrl: "/assets/doctor/dr-hany-nabil.png",
    status: "rejected",
    requestedDate: "29 Oct 2026",
    accessExpires: "Not granted",
    decidedAt: "30 Oct 2026",
    permissionLevel: "View permission",
    reasonForAccess: "Review previous injuries and test results for a second opinion.",
    permissions: [
      { category: "Medical History", details: "Trauma history and clinical consults", recordsCount: 2 },
      { category: "Lab Tests", details: "Imaging and orthopedic diagnostic reports", recordsCount: 1 },
    ],
    decisionNote: "Rejected 30 Oct 2026 · No records shared",
    statusFooter: "No access was granted",
    viewOnly: true,
    expiresText: "Rejected 30 Oct 2026 · No records shared",
    isBackendSupported: false,
  },
  {
    id: "ar-1032",
    requestId: "AR-1032",
    doctorId: "dr-mona-samir",
    doctorName: "Dr. Mona Samir",
    doctorSpecialty: "Dermatologist",
    hospitalClinic: "Cleopatra Hospital",
    avatarUrl: "/assets/doctor/dr-mona-samir.png",
    status: "revoked",
    requestedDate: "20 Oct 2026",
    accessExpires: "20 Nov 2026",
    approvedDate: "21 Oct 2026",
    decidedAt: "1 Nov 2026",
    revokedAt: "1 Nov 2026",
    permissionLevel: "View permission",
    reasonForAccess: "Check medication allergies before starting skin treatment.",
    permissions: [
      { category: "Allergies", details: "Contact and medication allergen profile", recordsCount: 1 },
      { category: "Prescriptions", details: "Topical and systemic treatments", recordsCount: 1 },
    ],
    decisionNote: "Approved 21 Oct 2026 · Revoked 1 Nov 2026",
    statusFooter: "Access ended immediately on 1 Nov 2026",
    viewOnly: true,
    expiresText: "Approved 21 Oct 2026 · Revoked 1 Nov 2026",
    isBackendSupported: false,
  },
];

export interface DemoPatientDoctorSummary {
  id: string;
  name: string;
  nameAr: string;
  title: string;
  titleAr: string;
  specialty: string;
  specialtyAr: string;
  hospital: string;
  hospitalAr: string;
  licenseNumber: string;
  clinicAddress: string;
  clinicPhone: string;
  firstVisitDate: string;
  lastVisitDate: string;
  totalVisits: number;
  totalPrescriptions: number;
  totalDiagnoses: number;
  isCurrentlyAssociated: boolean;
  avatarUrl: string;
}

export interface DemoDoctorVisitRecord {
  id: string;
  visitCode: string;
  doctorId: string;
  doctorName: string;
  doctorTitle: string;
  specialty: string;
  hospital: string;
  dateTime: string;
  visitType: string;
  symptoms: string;
  diagnosis: string;
  clinicalNotes: string;
  treatmentPlan: string;
  followUpRecommendations: string;
  nextAppointment: string;
  requestedActionsSummary: string;
  medications: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    status: string;
  }>;
}

export interface DemoPharmacistSummary {
  id: string;
  name: string;
  nameAr: string;
  roleTitle: string;
  roleTitleAr: string;
  pharmacyName: string;
  pharmacyLocation: string;
  avatarUrl: string;
}

export const DEMO_PATIENT_DOCTORS: DemoPatientDoctorSummary[] = [
  {
    id: "dr-laila-mostafa",
    name: "Dr. Laila Mostafa",
    nameAr: "د. ليلى مصطفى",
    title: "Consultant Endocrinologist",
    titleAr: "استشاري الغدد الصماء",
    specialty: "Endocrinology & Diabetes",
    specialtyAr: "الغدد الصماء والسكري",
    hospital: "Dar Al Fouad Hospital",
    hospitalAr: "مستشفى دار الفؤاد",
    licenseNumber: "EMS-284761",
    clinicAddress: "26 July Corridor, 6th of October, Giza",
    clinicPhone: "+20 2 3824 7200",
    firstVisitDate: "8 Apr 2026",
    lastVisitDate: "28 Oct 2026",
    totalVisits: 3,
    totalPrescriptions: 2,
    totalDiagnoses: 2,
    isCurrentlyAssociated: true,
    avatarUrl: "/assets/doctor/dr-laila-mostafa.png",
  },
  {
    id: "dr-youssef-adel",
    name: "Dr. Youssef Adel",
    nameAr: "د. يوسف عادل",
    title: "Consultant Pulmonologist",
    titleAr: "استشاري الأمراض الصدرية",
    specialty: "Pulmonology & Respiratory Medicine",
    specialtyAr: "الأمراض الصدرية والتنفسية",
    hospital: "Cairo Chest Clinic",
    hospitalAr: "عيادة القاهرة للصدر",
    licenseNumber: "EMS-319044",
    clinicAddress: "45 El Merghany St, Heliopolis, Cairo",
    clinicPhone: "+20 2 2419 8100",
    firstVisitDate: "12 Jun 2026",
    lastVisitDate: "24 Oct 2026",
    totalVisits: 2,
    totalPrescriptions: 1,
    totalDiagnoses: 1,
    isCurrentlyAssociated: true,
    avatarUrl: "/assets/figma/updates/dr-youssef-adel.png",
  },
  {
    id: "dr-sara-ahmed",
    name: "Dr. Sara Ahmed",
    nameAr: "د. سارة أحمد",
    title: "Consultant Cardiologist",
    titleAr: "استشاري أمراض القلب",
    specialty: "Cardiology",
    specialtyAr: "أمراض القلب والأوعية الدموية",
    hospital: "Cairo Heart Clinic",
    hospitalAr: "عيادة القاهرة للقلب",
    licenseNumber: "EMS-402115",
    clinicAddress: "18 Tahrir St, Dokki, Giza",
    clinicPhone: "+20 2 3748 5510",
    firstVisitDate: "3 Nov 2026",
    lastVisitDate: "3 Nov 2026",
    totalVisits: 1,
    totalPrescriptions: 1,
    totalDiagnoses: 1,
    isCurrentlyAssociated: false,
    avatarUrl: "/assets/doctor/dr-sara-ahmed.png",
  },
  {
    id: "dr-omar-farouk",
    name: "Dr. Omar Farouk",
    nameAr: "د. عمر فاروق",
    title: "Internal Medicine Specialist",
    titleAr: "أخصائي الباطنة",
    specialty: "Internal Medicine",
    specialtyAr: "الطب الباطني",
    hospital: "Al Salam International Hospital",
    hospitalAr: "مستشفى السلام الدولي",
    licenseNumber: "EMS-225890",
    clinicAddress: "Corniche El Nil, Maadi, Cairo",
    clinicPhone: "+20 2 2524 0250",
    firstVisitDate: "18 Jun 2023",
    lastVisitDate: "14 Aug 2024",
    totalVisits: 2,
    totalPrescriptions: 1,
    totalDiagnoses: 2,
    isCurrentlyAssociated: false,
    avatarUrl: "/assets/doctor/dr-omar-farouk.png",
  },
  {
    id: "dr-nader-fouad",
    name: "Dr. Nader Fouad",
    nameAr: "د. نادر فؤاد",
    title: "Internal Medicine Consultant",
    titleAr: "استشاري الباطنة",
    specialty: "Internal Medicine",
    specialtyAr: "الطب الباطني",
    hospital: "Cairo Medical Center",
    hospitalAr: "مركز القاهرة الطبي",
    licenseNumber: "EMS-198432",
    clinicAddress: "12 Makram Ebeid St, Nasr City, Cairo",
    clinicPhone: "+20 2 2274 9900",
    firstVisitDate: "14 Aug 2024",
    lastVisitDate: "14 Aug 2024",
    totalVisits: 1,
    totalPrescriptions: 1,
    totalDiagnoses: 1,
    isCurrentlyAssociated: true,
    avatarUrl: "/assets/doctor/dr-omar-farouk.png",
  },
  {
    id: "dr-hany-nabil",
    name: "Dr. Hany Nabil",
    nameAr: "د. هاني نبيل",
    title: "Orthopedic Surgeon",
    titleAr: "جراح العظام",
    specialty: "Orthopedic Surgery",
    specialtyAr: "جراحة العظام",
    hospital: "Nile Orthopedic Center",
    hospitalAr: "مركز النيل للعظام",
    licenseNumber: "EMS-371902",
    clinicAddress: "90th St, New Cairo, Cairo",
    clinicPhone: "+20 2 2617 4400",
    firstVisitDate: "29 Oct 2026",
    lastVisitDate: "29 Oct 2026",
    totalVisits: 0,
    totalPrescriptions: 0,
    totalDiagnoses: 0,
    isCurrentlyAssociated: false,
    avatarUrl: "/assets/doctor/dr-hany-nabil.png",
  },
  {
    id: "dr-mona-samir",
    name: "Dr. Mona Samir",
    nameAr: "د. منى سمير",
    title: "Consultant Dermatologist",
    titleAr: "استشاري الجلدية",
    specialty: "Dermatology",
    specialtyAr: "الأمراض الجلدية",
    hospital: "Cleopatra Hospital",
    hospitalAr: "مستشفى كليوباترا",
    licenseNumber: "EMS-310877",
    clinicAddress: "39 Cleopatra St, Heliopolis, Cairo",
    clinicPhone: "+20 2 2414 3931",
    firstVisitDate: "20 Oct 2026",
    lastVisitDate: "21 Oct 2026",
    totalVisits: 1,
    totalPrescriptions: 0,
    totalDiagnoses: 0,
    isCurrentlyAssociated: false,
    avatarUrl: "/assets/doctor/dr-mona-samir.png",
  },
];

export const DEMO_DOCTOR_VISITS: DemoDoctorVisitRecord[] = [
  {
    id: "vis-1028",
    visitCode: "VIS-1028",
    doctorId: "dr-laila-mostafa",
    doctorName: "Dr. Laila Mostafa",
    doctorTitle: "Consultant Endocrinologist",
    specialty: "Endocrinology & Diabetes",
    hospital: "Dar Al Fouad Hospital",
    dateTime: "28 Oct 2026 • 10:30 AM",
    visitType: "In-person follow-up",
    symptoms: "Occasional fatigue; no increased thirst or frequent urination.",
    diagnosis: "Type 2 diabetes mellitus • Vitamin D deficiency",
    clinicalNotes:
      "Glucose control has improved. HbA1c 6.8%; BP 124/78 mmHg. Continue the current diabetes plan and begin vitamin D replacement.",
    treatmentPlan:
      "Continue metformin and start vitamin D replacement. HbA1c test due by 21 Jan 2027; nutrition & dietetics referral due by 25 Nov 2026.",
    followUpRecommendations:
      "Continue daily glucose tracking. Repeat HbA1c and attend nutrition counseling.",
    nextAppointment: "28 Jan 2027 • 10:30 AM",
    requestedActionsSummary:
      "Metformin continued • Cholecalciferol prescribed • HbA1c & nutrition referral requested",
    medications: [
      {
        name: "Metformin · continued",
        dosage: "500 mg",
        frequency: "Twice daily",
        duration: "Ongoing",
        status: "continued",
      },
      {
        name: "Cholecalciferol (Vitamin D3) · prescribed",
        dosage: "50,000 IU",
        frequency: "Once weekly",
        duration: "8 weeks, through 16 Dec 2026",
        status: "prescribed",
      },
    ],
  },
  {
    id: "vis-0715",
    visitCode: "VIS-0715",
    doctorId: "dr-laila-mostafa",
    doctorName: "Dr. Laila Mostafa",
    doctorTitle: "Consultant Endocrinologist",
    specialty: "Endocrinology & Diabetes",
    hospital: "Dar Al Fouad Hospital",
    dateTime: "15 Jul 2026 • 11:00 AM",
    visitType: "In-person follow-up",
    symptoms: "Fatigue improving; mild neck fullness reported.",
    diagnosis: "Type 2 diabetes mellitus",
    clinicalNotes:
      "Home glucose readings are improving. Metformin is well tolerated. Thyroid ultrasound requested for reported neck fullness; no palpable nodule.",
    treatmentPlan:
      "Continue metformin 500 mg twice daily and schedule diagnostic thyroid ultrasound prior to October review.",
    followUpRecommendations:
      "Continue metformin and balanced meals. Complete the thyroid ultrasound before the next review.",
    nextAppointment: "28 Oct 2026 • 10:30 AM",
    requestedActionsSummary:
      "Thyroid ultrasound requested • Completed 22 Jul 2026; no abnormality reported",
    medications: [
      {
        name: "Metformin · continued",
        dosage: "500 mg",
        frequency: "Twice daily",
        duration: "Ongoing",
        status: "continued",
      },
    ],
  },
  {
    id: "vis-0408",
    visitCode: "VIS-0408",
    doctorId: "dr-laila-mostafa",
    doctorName: "Dr. Laila Mostafa",
    doctorTitle: "Consultant Endocrinologist",
    specialty: "Endocrinology & Diabetes",
    hospital: "Dar Al Fouad Hospital",
    dateTime: "8 Apr 2026 • 09:00 AM",
    visitType: "Initial consultation",
    symptoms: "Increased thirst, frequent urination, and persistent fatigue.",
    diagnosis: "Type 2 diabetes mellitus — first diagnosis",
    clinicalNotes:
      "HbA1c 7.4% and fasting glucose 148 mg/dL reviewed. Discussed diagnosis, medication use, nutrition, and home glucose monitoring.",
    treatmentPlan:
      "Initiate Metformin 500 mg twice daily with meals and commence home fasting blood glucose diary.",
    followUpRecommendations:
      "Start metformin with meals. Record fasting glucose daily and return in three months.",
    nextAppointment: "15 Jul 2026 • 11:00 AM",
    requestedActionsSummary: "Metformin prescribed • Home glucose monitoring explained",
    medications: [
      {
        name: "Metformin · prescribed",
        dosage: "500 mg",
        frequency: "Twice daily with meals",
        duration: "3 months",
        status: "prescribed",
      },
    ],
  },
  {
    id: "vis-y-201",
    visitCode: "VIS-2024-901",
    doctorId: "dr-youssef-adel",
    doctorName: "Dr. Youssef Adel",
    doctorTitle: "Consultant Pulmonologist",
    specialty: "Pulmonology & Respiratory Medicine",
    hospital: "Cairo Chest Clinic",
    dateTime: "24 Oct 2026 • 01:15 PM",
    visitType: "In-person follow-up",
    symptoms: "Mild seasonal wheezing on exertion; nocturnal sleep undisturbed.",
    diagnosis: "Mild intermittent bronchial asthma",
    clinicalNotes:
      "Peak expiratory flow 92% predicted. Chest clear on auscultation. Inhaler technique verified.",
    treatmentPlan: "Maintain Ventolin rescue inhaler PRN and avoid dust exposure.",
    followUpRecommendations: "Repeat spirometry in 6 months or sooner if shortness of breath recurs.",
    nextAppointment: "24 Apr 2027 • 01:00 PM",
    requestedActionsSummary: "Ventolin inhaler continued • Peak flow diary reviewed",
    medications: [
      {
        name: "Ventolin Inhaler · continued",
        dosage: "100 mcg",
        frequency: "2 puffs PRN",
        duration: "Ongoing",
        status: "continued",
      },
    ],
  },
];

export const DEMO_PHARMACISTS: DemoPharmacistSummary[] = [
  {
    id: "mariam-adel",
    name: "Mariam Adel",
    nameAr: "مريم عادل",
    roleTitle: "Dispensing pharmacist",
    roleTitleAr: "صيدلي صرف أدوية",
    pharmacyName: "El Ezaby Pharmacy",
    pharmacyLocation: "Maadi, Cairo",
    avatarUrl: "/assets/figma/updates/mariam-adel.png",
  },
  {
    id: "nada-fathy",
    name: "Nada Fathy",
    nameAr: "ندى فتحي",
    roleTitle: "Dispensing pharmacist",
    roleTitleAr: "صيدلي صرف أدوية",
    pharmacyName: "El Ezaby Pharmacy",
    pharmacyLocation: "Heliopolis, Cairo",
    avatarUrl: "/assets/pharmacist/1af2086220affecd5f498aeca93f64918a91bf86.png",
  },
];

/**
 * Demo Egyptian Governorates (States)
 * Complete reference dataset representing all 27 Egyptian governorates.
 */
export const DEMO_EGYPTIAN_STATES: StatesDTO[] = [
  { id: 1, nameEn: "Cairo", nameAr: "القاهرة" },
  { id: 2, nameEn: "Giza", nameAr: "الجيزة" },
  { id: 3, nameEn: "Alexandria", nameAr: "الإسكندرية" },
  { id: 4, nameEn: "Qalyubia", nameAr: "القليوبية" },
  { id: 5, nameEn: "Sharqia", nameAr: "الشرقية" },
  { id: 6, nameEn: "Dakahlia", nameAr: "الدقهلية" },
  { id: 7, nameEn: "Gharbia", nameAr: "الغربية" },
  { id: 8, nameEn: "Monufia", nameAr: "المنوفية" },
  { id: 9, nameEn: "Beheira", nameAr: "البحيرة" },
  { id: 10, nameEn: "Kafr El Sheikh", nameAr: "كفر الشيخ" },
  { id: 11, nameEn: "Damietta", nameAr: "دمياط" },
  { id: 12, nameEn: "Port Said", nameAr: "بورسعيد" },
  { id: 13, nameEn: "Ismailia", nameAr: "الإسماعيلية" },
  { id: 14, nameEn: "Suez", nameAr: "السويس" },
  { id: 15, nameEn: "Red Sea", nameAr: "البحر الأحمر" },
  { id: 16, nameEn: "South Sinai", nameAr: "جنوب سيناء" },
  { id: 17, nameEn: "North Sinai", nameAr: "شمال سيناء" },
  { id: 18, nameEn: "Faiyum", nameAr: "الفيوم" },
  { id: 19, nameEn: "Beni Suef", nameAr: "بني سويف" },
  { id: 20, nameEn: "Minya", nameAr: "المنيا" },
  { id: 21, nameEn: "Asyut", nameAr: "أسيوط" },
  { id: 22, nameEn: "Sohag", nameAr: "سوهاج" },
  { id: 23, nameEn: "Qena", nameAr: "قنا" },
  { id: 24, nameEn: "Luxor", nameAr: "الأقصر" },
  { id: 25, nameEn: "Aswan", nameAr: "أسوان" },
  { id: 26, nameEn: "Matrouh", nameAr: "مطروح" },
  { id: 27, nameEn: "New Valley", nameAr: "الوادي الجديد" },
];

/**
 * Demo Egyptian Cities & Districts
 * Structured with foreign-key stateId referencing DEMO_EGYPTIAN_STATES.
 */
export const DEMO_EGYPTIAN_CITIES: CitysDTO[] = [
  // Cairo (stateId: 1)
  { id: 101, stateId: 1, nameEn: "New Cairo (Tagamoa)", nameAr: "القاهرة الجديدة" },
  { id: 102, stateId: 1, nameEn: "Nasr City", nameAr: "مدينة نصر" },
  { id: 103, stateId: 1, nameEn: "Maadi", nameAr: "المعادي" },
  { id: 104, stateId: 1, nameEn: "Heliopolis (Masr El Gedida)", nameAr: "مصر الجديدة" },
  { id: 105, stateId: 1, nameEn: "Zamalek", nameAr: "الزمالك" },
  { id: 106, stateId: 1, nameEn: "Downtown Cairo", nameAr: "وسط البلد" },
  { id: 107, stateId: 1, nameEn: "Shorouk City", nameAr: "مدينة الشروق" },
  { id: 108, stateId: 1, nameEn: "Madinaty", nameAr: "مدينتي" },
  { id: 109, stateId: 1, nameEn: "Mokattam", nameAr: "المقطم" },
  { id: 110, stateId: 1, nameEn: "Rehab City", nameAr: "مدينة الرحاب" },

  // Giza (stateId: 2)
  { id: 201, stateId: 2, nameEn: "6th of October City", nameAr: "مدينة 6 أكتوبر" },
  { id: 202, stateId: 2, nameEn: "Sheikh Zayed City", nameAr: "مدينة الشيخ زايد" },
  { id: 203, stateId: 2, nameEn: "Dokki", nameAr: "الدقي" },
  { id: 204, stateId: 2, nameEn: "Mohandessin", nameAr: "المهندسين" },
  { id: 205, stateId: 2, nameEn: "Haram", nameAr: "الهرم" },
  { id: 206, stateId: 2, nameEn: "Faisal", nameAr: "فيصل" },
  { id: 207, stateId: 2, nameEn: "Agouza", nameAr: "العجوزة" },
  { id: 208, stateId: 2, nameEn: "Giza City", nameAr: "مدينة الجيزة" },

  // Alexandria (stateId: 3)
  { id: 301, stateId: 3, nameEn: "Smouha", nameAr: "سموحة" },
  { id: 302, stateId: 3, nameEn: "Sidi Gaber", nameAr: "سيدي جابر" },
  { id: 303, stateId: 3, nameEn: "Montaza", nameAr: "المنتزه" },
  { id: 304, stateId: 3, nameEn: "Gleem", nameAr: "جليم" },
  { id: 305, stateId: 3, nameEn: "Stanly", nameAr: "ستانلي" },
  { id: 306, stateId: 3, nameEn: "Miami", nameAr: "ميامي" },
  { id: 307, stateId: 3, nameEn: "Borg El Arab", nameAr: "برج العرب" },

  // Qalyubia (stateId: 4)
  { id: 401, stateId: 4, nameEn: "Banha", nameAr: "بنها" },
  { id: 402, stateId: 4, nameEn: "Shubra El Kheima", nameAr: "شبرا الخيمة" },
  { id: 403, stateId: 4, nameEn: "Obour City", nameAr: "مدينة العبور" },

  // Sharqia (stateId: 5)
  { id: 501, stateId: 5, nameEn: "Zagazig", nameAr: "الزقازيق" },
  { id: 502, stateId: 5, nameEn: "10th of Ramadan", nameAr: "العاشر من رمضان" },

  // Dakahlia (stateId: 6)
  { id: 601, stateId: 6, nameEn: "Mansoura", nameAr: "المنصورة" },
  { id: 602, stateId: 6, nameEn: "Mit Ghamr", nameAr: "ميت غمر" },

  // Gharbia (stateId: 7)
  { id: 701, stateId: 7, nameEn: "Tanta", nameAr: "طنطا" },
  { id: 702, stateId: 7, nameEn: "El Mahalla El Kubra", nameAr: "المحلة الكبرى" },

  // Monufia (stateId: 8)
  { id: 801, stateId: 8, nameEn: "Shibin El Kom", nameAr: "شبين الكوم" },
  { id: 802, stateId: 8, nameEn: "Sadat City", nameAr: "مدينة السادات" },

  // Beheira (stateId: 9)
  { id: 901, stateId: 9, nameEn: "Damanhour", nameAr: "دمنهور" },

  // Kafr El Sheikh (stateId: 10)
  { id: 1001, stateId: 10, nameEn: "Kafr El Sheikh City", nameAr: "كفر الشيخ" },

  // Damietta (stateId: 11)
  { id: 1101, stateId: 11, nameEn: "Damietta City", nameAr: "دمياط" },
  { id: 1102, stateId: 11, nameEn: "New Damietta", nameAr: "دمياط الجديدة" },

  // Port Said (stateId: 12)
  { id: 1201, stateId: 12, nameEn: "Port Said City", nameAr: "مدينة بورسعيد" },
  { id: 1202, stateId: 12, nameEn: "Port Fouad", nameAr: "بورفؤاد" },

  // Ismailia (stateId: 13)
  { id: 1301, stateId: 13, nameEn: "Ismailia City", nameAr: "الإسماعيلية" },

  // Suez (stateId: 14)
  { id: 1401, stateId: 14, nameEn: "Suez City", nameAr: "السويس" },
  { id: 1402, stateId: 14, nameEn: "Ain Sokhna", nameAr: "العين السخنة" },

  // Red Sea (stateId: 15)
  { id: 1501, stateId: 15, nameEn: "Hurghada", nameAr: "الغردقة" },
  { id: 1502, stateId: 15, nameEn: "El Gouna", nameAr: "الجونة" },

  // South Sinai (stateId: 16)
  { id: 1601, stateId: 16, nameEn: "Sharm El Sheikh", nameAr: "شرم الشيخ" },
  { id: 1602, stateId: 16, nameEn: "Dahab", nameAr: "دهب" },

  // North Sinai (stateId: 17)
  { id: 1701, stateId: 17, nameEn: "Arish", nameAr: "العريش" },

  // Faiyum (stateId: 18)
  { id: 1801, stateId: 18, nameEn: "Faiyum City", nameAr: "مدينة الفيوم" },

  // Beni Suef (stateId: 19)
  { id: 1901, stateId: 19, nameEn: "Beni Suef City", nameAr: "مدينة بني سويف" },

  // Minya (stateId: 20)
  { id: 2001, stateId: 20, nameEn: "Minya City", nameAr: "مدينة المنيا" },

  // Asyut (stateId: 21)
  { id: 2101, stateId: 21, nameEn: "Asyut City", nameAr: "مدينة أسيوط" },

  // Sohag (stateId: 22)
  { id: 2201, stateId: 22, nameEn: "Sohag City", nameAr: "مدينة سوهاج" },

  // Qena (stateId: 23)
  { id: 2301, stateId: 23, nameEn: "Qena City", nameAr: "مدينة قنا" },

  // Luxor (stateId: 24)
  { id: 2401, stateId: 24, nameEn: "Luxor City", nameAr: "مدينة الأقصر" },

  // Aswan (stateId: 25)
  { id: 2501, stateId: 25, nameEn: "Aswan City", nameAr: "مدينة أسوان" },

  // Matrouh (stateId: 26)
  { id: 2601, stateId: 26, nameEn: "Marsa Matrouh", nameAr: "مرسى مطروح" },
  { id: 2602, stateId: 26, nameEn: "North Coast / Sahel", nameAr: "الساحل الشمالي" },

  // New Valley (stateId: 27)
  { id: 2701, stateId: 27, nameEn: "Kharga", nameAr: "الخارجة" },
];
