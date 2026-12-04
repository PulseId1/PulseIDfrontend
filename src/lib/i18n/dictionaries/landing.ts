import type { WidenStrings } from "../types";

export const landingEn = {
  hero: {
    titleLine1: "Your Health Data.",
    titleLine2: "One Secure Identity.",
    subtitle:
      "PulseID brings your medical records together in one secure place, helping you manage your health information and control how it is shared with authorized healthcare professionals.",
    getStarted: "Get Started",
    intro: "Intro",
    followUs: "FOLLOW PULSEID:",
    emailAlt: "Email",
    socialAria: {
      facebook: "PulseID on Facebook",
      linkedin: "PulseID on LinkedIn",
      instagram: "PulseID on Instagram",
      email: "Contact PulseID Admin via Email",
    },
  },
  challenges: {
    titleBeforeHighlight: "Healthcare Data Is Scattered. ",
    titleHighlight: "PulseID Brings It Together.",
    subtitle:
      "Today's healthcare landscape forces patients and doctors to navigate five major systemic roadblocks.",
    carouselAria: "Healthcare challenges slides",
    viewSlideAria: "View {title}",
    prevChallengeAria: "Previous challenge",
    nextChallengeAria: "Next challenge",
    medicalFiles: [
      {
        name: "clinic_visit.pdf",
        body: "Outpatient clinical consultation record stored in isolated clinic silo.",
      },
      {
        name: "discharge_summary.docx",
        body: "Hospital inpatient discharge summary unavailable during specialist visit.",
      },
      {
        name: "lab_panel.pdf",
        body: "Blood chemistry lab results printed on paper slip and misplaced.",
      },
      {
        name: "mri_scan.dicom",
        body: "Radiology scan saved on physical disc without digital viewer access.",
      },
      {
        name: "rx_prescription.pdf",
        body: "Handwritten medication prescription without verified dosage.",
      },
    ],
    privacyEvents: [
      {
        title: "Hospital EHR requested access",
        sub: "Data shared without direct patient consent",
        time: "2m ago",
      },
      {
        title: "Diagnostic report exported",
        sub: "Sent to third-party lab without audit trail",
        time: "15m ago",
      },
      {
        title: "Consent token unverified",
        sub: "Access revocation log unavailable across clinics",
        time: "1h ago",
      },
      {
        title: "Clinic portal data retained",
        sub: "Patient visibility into staff reads unavailable",
        time: "3h ago",
      },
      {
        title: "External transfer logged",
        sub: "Record duplicated without patient signature",
        time: "5h ago",
      },
    ],
    prescriptions: [
      {
        name: "Amoxicillin Clavulanate",
        dose: "500mg / 125mg",
        clinic: "Outpatient Clinic A",
        detail: "Handwritten · Dose unverified",
      },
      {
        name: "Warfarin Sodium",
        dose: "5mg Daily",
        clinic: "Cardiology Unit",
        detail: "Interaction check missing",
      },
      {
        name: "Metformin HCl",
        dose: "850mg BID",
        clinic: "Internal Medicine",
        detail: "Paper slip misplaced",
      },
      {
        name: "Atorvastatin",
        dose: "20mg Nightly",
        clinic: "Private Practice",
        detail: "Dosage handwriting unclear",
      },
    ],
    repeatTests: [
      {
        test: "Duplicate Lipid Panel",
        cost: "$65.00",
        note: "Repeated within 7 days · Clinic A -> Clinic B",
        time: "Today",
      },
      {
        test: "Repeat Lumbar MRI",
        cost: "$320.00",
        note: "Prior radiology scan unretrievable across hospitals",
        time: "2d ago",
      },
      {
        test: "Duplicate HbA1c Panel",
        cost: "$45.00",
        note: "Previous lab PDF lost before consultation",
        time: "5d ago",
      },
      {
        test: "Repeat Chest X-Ray",
        cost: "$80.00",
        note: "CD-ROM unreadable at outpatient intake",
        time: "1w ago",
      },
    ],
    providers: [
      {
        initials: "KM",
        name: "Dr. Karim Mansour",
        spec: "Cardiologist",
        source: "Cairo District · Unlinked Registry",
      },
      {
        initials: "LN",
        name: "Dr. Laila Nour",
        spec: "Pediatric Specialist",
        source: "Giza Directory · Status Pending",
      },
      {
        initials: "OH",
        name: "Dr. Omar Hassan",
        spec: "Orthopedic Surgeon",
        source: "Alexandria · Separate Silo",
      },
      {
        initials: "SA",
        name: "Dr. Salma Adel",
        spec: "Endocrinologist",
        source: "Maadi Clinic · Unsynced Profile",
      },
    ],
    cards: {
      history: {
        number: "01",
        title: "Fragmented Medical History",
        mobileDescription:
          "Disconnected clinics and paper files leave doctors without critical history.",
        desktopDescription:
          "Disconnected clinics, paper files, and delayed handoffs leave doctors without critical history.",
        sampleTitle: "clinic_visit.pdf",
        sampleMeta: "Stored in isolated clinic silo",
        sampleBadge: "Siloed",
        cta: "See Pulse Record",
      },
      privacy: {
        number: "02",
        title: "Limited Privacy & Consent",
        mobileDescription:
          "Patients lack clear visibility or audit control over who accesses records.",
        desktopDescription:
          "Patients lack visibility or auditable control over which clinics, third parties, or staff access and retain their sensitive diagnoses.",
        sampleTitle: "Consent token unverified",
        sampleMeta: "Access audit log unavailable",
        sampleBadge: "Unverified",
        cta: "See Biometric Consent",
      },
      prescriptions: {
        number: "03",
        title: "Unverified Prescriptions",
        mobileDescription:
          "Paper prescriptions get misplaced or misread, risking dosage errors.",
        desktopDescription:
          "Paper prescriptions get misplaced or misread, risking dosage errors and delays.",
        sampleTitle: "Amoxicillin Clavulanate",
        sampleMeta: "500mg / 125mg · Handwritten slip",
        sampleBadge: "Unclear",
        cta: "See Smart Prescription & OCR",
      },
      testing: {
        number: "04",
        title: "Redundant Testing",
        mobileDescription:
          "Patients repeatedly pay for duplicate labs when prior scans cannot transfer.",
        desktopDescription:
          "Patients repeatedly pay for duplicate labs and scans when prior records cannot transfer.",
        sampleTitle: "Repeat Lumbar MRI",
        sampleMeta: "Prior scan unretrievable across sites",
        sampleBadge: "$320.00",
        cta: "See Clinical Analytics",
      },
      providers: {
        number: "05",
        title: "Scattered Providers",
        mobileDescription:
          "Patients struggle to find credentialed specialists across fragmented directories.",
        desktopDescription:
          "Patients struggle to find credentialed specialists across fragmented regional registries.",
        sampleTitle: "Dr. Karim Mansour",
        sampleMeta: "Cardiologist · Unlinked Registry",
        sampleBadge: "Unsynced",
        cta: "See Verified Ecosystem",
      },
    },
  },
  features: {
    heading: "Healthcare Features Designed Around You",
    subheading:
      "From managing medical records to understanding your health, PulseID makes healthcare information smarter, simpler, and more accessible.",
    tabs: {
      record: "Pulse Record",
      nlp: "PulseNLP",
      assist: "RAG System",
      alerts: "Alerts",
      emerg: "Emergency",
      bio: "Biometric",
      eco: "Ecosystem",
      ana: "Analytics",
      otc: "OTC",
    },
    pulseRecord: {
      clinic: "Clinic",
      clinicAlt: "Clinical consultation record",
      hospital: "Hospital A",
      hospitalAlt: "Hospital discharge summary record",
      lab: "Laboratory",
      labAlt: "Lab Report",
      radiology: "Radiology Center",
      radiologyAlt: "Chest X-Ray",
      pharmacy: "Pharmacy",
      pharmacyAlt: "Pharmacy Prescription",
      verified: "Verified",
      coreEyebrow: "CONSOLIDATED CORE",
      coreLine1: "Unified",
      coreLine2: "Medical Record",
      coreBrand: "Pulse ID",
    },
    pulseNlp: {
      step1: "1 · PRESCRIPTION",
      originalRx: "Original Rx",
      rxAlt: "Handwritten prescription",
      scanningProgress: "Scanning {step} of 5...",
      readPrescription: "Read prescription",
      reScan: "Re-scan",
      reScanTitle: "Scan again",
      step2: "2 · EXTRACTED TEXT",
      aiDraft: "AI draft",
      analyzingHandwriting: "Analyzing handwriting...",
      identifiedCount: "{count} / 5 identified",
      extractedFields: "EXTRACTED FIELDS",
      engineName: "PulseNLP Clinical OCR Engine",
      pendingLine: "Line #{num} · Pending optical scan",
      waiting: "Waiting",
      transcribingLine: "Transcribing section #{num} with PulseNLP...",
      badgeRead: "Read",
      badgeGuess: "Best guess",
      directionsLabel: "Directions:",
      savedToProfile: "Saved to patient profile!",
      confirmAndSave: "Confirm & save",
      verifiedPipeline: "Verified by Clinical NLP Pipeline",
    },
    rag: {
      patientMode: "Patient mode",
      doctorMode: "Doctor mode",
      promptHint: "Click any sample prompt to ask",
      patientQueries: {
        q1: "Can I take ibuprofen with my asthma?",
        q1Short: "\"Can I take ibuprofen with my asthma?\"",
        q2: "What are the side effects of Uniloxam 750mg?",
        q2Short: "\"What are the side effects of Uniloxam?\"",
      },
      doctorQueries: {
        q1: "Summarize relevant history for asthma follow-up",
        q1Short: "\"Summarize asthma follow-up history\"",
        q2: "Screen active medications for drug-drug interactions",
        q2Short: "\"Screen drug-drug interactions\"",
      },
      thinking: "PulseID Clinical AI is analyzing verified records",
      shortAnswerLabel: "SHORT ANSWER",
      shortAnswerIbuprofen:
        "Not without checking first. Ibuprofen can trigger breathing problems in some people with asthma.",
      shortAnswerUniloxam:
        "Common side effects include mild nausea, headache, or dizziness. Stop and call your doctor if you develop joint or tendon pain.",
      whyLabel: "WHY",
      whyIbuprofen:
        "Ibuprofen is an NSAID. In a subset of people with asthma, especially those who react to aspirin, NSAIDs can cause wheezing or bronchospasm.",
      whyUniloxam:
        "Uniloxam is levofloxacin, a broad-spectrum fluoroquinolone antibacterial. Take with a full glass of water and complete the full prescribed course.",
      fromRecordLabel: "FROM YOUR RECORD",
      recordAllergy: "Allergy list: aspirin / NSAID sensitivity (unverified)",
      recordCondition: "Condition: Bronchial asthma (Verified by Dr. Mona Amin)",
      whatToDoStrong: "WHAT TO DO:",
      whatToDoText:
        "Ask your pharmacist for an asthma-safe alternative like paracetamol, unless your doctor advised otherwise.",
      clinicalSynthesisLabel: "CLINICAL SYNTHESIS · ASTHMA COHORT TIMELINE",
      clinicalSynthesisTitle:
        "28-year-old female with moderate persistent asthma. Maintenance: Symbicort Turbuhaler 160/4.5 mcg.",
      medHistoryTitle: "Medication History",
      medHistoryBody:
        "Good adherence reported. Ventolin inhaler used ≤ 2x/week for acute relief.",
      recentDiagTitle: "Recent Diagnostics",
      recentDiagBody:
        "Normal chest radiograph (Sep 2026). Spirometry: FEV1 84% predicted.",
      riskAlertsTitle: "Risk Alerts",
      riskAlertsBody:
        "Reported NSAID cross-sensitivity. Avoid ketorolac, diclofenac & ibuprofen.",
      fhirFooter:
        "Verified across 3 institutions (Clinic, Radiology, Pharmacy) via PulseID FHIR",
      exportNote: "Export clinical note",
    },
    alerts: {
      eyebrow: "WHERE IT APPEARS IN THE SYSTEM",
      pharmacistTitle: "Pharmacist · Dispensing Screen",
      rxTag: "Rx #4471",
      drug1Name: "Uniloxam 750 mg tabs",
      drug1Generic: "levofloxacin",
      interactionTitle: "Interaction · Moderate",
      interactionBody:
        "Patient takes warfarin. Fluoroquinolones can raise INR and potentiate bleeding risk. Pharmacist or prescriber review required prior to dispense.",
      documented: "Clinical consultation documented",
      reviewAction: "Review before dispensing",
      drug2Name: "Tebofortin 120",
      drug2Generic: "Ginkgo biloba extract",
      medInfoTitle: "PULSEID · Medical Information",
      allergyRegistry: "Allergy Registry",
      penicillinLabel: "Penicillin (Amoxicillin / Ampicillin)",
      aspirinLabel: "Aspirin & NSAIDs",
      unverified: "Unverified",
      allergyConflictTitle: "Allergy conflict flagged",
      acknowledged: "Acknowledged",
      dismissWarning: "Dismiss warning",
      allergyConflictBody:
        "New pending Rx item: Amoxicillin (penicillin beta-lactam class). Active documented patient hypersensitivity reaction. Consult prescribing clinician immediately.",
    },
    emergency: {
      eyebrow: "EMERGENCY TELEMETRY SEARCH",
      title: "Patient Emergency Locator",
      subtitle:
        "Life-saving telemetry is retrieved instantly upon authorized identity resolution.",
      methods: {
        name: "Name",
        id: "National ID",
        finger: "Fingerprint",
        face: "Face",
      },
      fingerToken: "Biometric Hardware Token #FING-8841",
      faceToken: "Facial Geometry Hash #FACE-0294",
      inputLabels: {
        name: "Patient Full Name",
        id: "14-Digit National ID Number",
        finger: "Touch Hardware Biometric Sensor",
        face: "Facial Landmark Sensor Stream",
      },
      identifiedPrefix: "Identified:",
      switchCohort: "Switch Cohort Record:",
      overrideBanner: "EMERGENCY ACCESS OVERRIDE",
      physicianLicense: "Dr. Tarek Al-Husseini · license verified",
      identifiedBy: "Identified by {method}",
      bloodGroupLabel: "BLOOD GROUP",
      allergiesLabel: "ALLERGIES",
      chronicLabel: "CHRONIC CONDITIONS",
      familyLabel: "FAMILY HISTORY",
      medicationsLabel: "CURRENT MEDICATIONS",
      contactLabel: "EMERGENCY CONTACT",
      dialing: "Dialing...",
      tapToCall: "[Tap to call]",
      privacyNote: "NOT VISIBLE IN EMERGENCY MODE · requires explicit patient consent",
      lockedLabs: "Lab results",
      lockedRadiology: "Radiology",
      lockedFullRecords: "Full records",
      yrsUnit: "yrs",
      patients: {
        sara: {
          name: "Sara Mahmoud Ibrahim",
          bloodNote: "Universal red cell donor",
          allergies: ["Penicillin (Amoxicillin)", "Aspirin & NSAIDs"],
          chronic: ["Bronchial asthma", "Seasonal allergic rhinitis"],
          family: "Family history of asthma (mother)",
          medications: ["Symbicort Turbuhaler 160", "Ventolin Inhaler 100 mcg"],
          contactName: "Ahmed Mahmoud",
          contactRelation: "brother",
        },
        tarek: {
          name: "Amr Tarek Hassan",
          bloodNote: "A+ / AB+ Compatible",
          allergies: ["Sulfa drugs (Sulfonamides)"],
          chronic: ["Type 2 Diabetes Mellitus", "Hypertension"],
          family: "Coronary artery disease (father)",
          medications: ["Metformin 1000mg", "Concor 5mg"],
          contactName: "Mona Hassan",
          contactRelation: "wife",
        },
      },
    },
    biometric: {
      card1Title: "Sign in to PulseID",
      card1Subtitle: "Tap the sensor",
      fingerAlt: "Fingerprint sensor",
      fingerVerified: "Fingerprint verified",
      fingerScanning: "Scanning fingerprint...",
      readyToScan: "Ready to scan",
      dataUsedLabel: "Data used: ",
      fingerPrivacyNote:
        "template in phone's secure hardware enclave → signed challenge. No raw fingerprint image reaches PulseID.",
      card2Title: "Face verification",
      card2Subtitle: "Tap the frame",
      faceVerified: "Face verified",
      faceScanning: "Scanning landmarks...",
      facePrivacyNote:
        "depth sensor + infrared landmarks on device. Biometric template never leaves device boundary.",
      attestationTitle: "Cryptographic Hardware Attestation",
      attestationSub: "FIDO2 / WebAuthn Level 3 Compliance",
      identityVerified: "Identity verified",
      identityPending: "Identity pending",
      zeroStorageTitle: "Zero Biometric Data Stored on PulseID Cloud",
      zeroStorageBody:
        "PulseID utilizes asymmetric public-key cryptography. The private key never leaves the device's Secure Enclave / TPM chip.",
      speedTitle: "Instant Verification Speed (< 280ms)",
      speedBody:
        "Emergency responders and medical staff can authenticate conscious or unconscious patients in trauma triage within seconds.",
      hardwareToken: "Hardware Token: Secure Enclave v4",
    },
    ecosystem: {
      meshTitle: "LIVE INTEROPERABILITY MESH",
      clickPrompt: "Click a node to inspect",
      nodes: {
        doctorTitle: "Doctor / Clinic",
        doctorStatus: "• Connected",
        doctorGateway: "Doctor / Clinic Gateway",
        pharmacyTitle: "Pharmacy",
        pharmacyStatus: "• e-Rx sync",
        pharmacyGateway: "Pharmacy Dispense Network",
        labTitle: "Laboratory",
        labStatus: "• HL7 ingest",
        labGateway: "Diagnostic Laboratory Pipeline",
        hospitalTitle: "Hospital",
        hospitalStatus: "• EHR bridge",
        hospitalGateway: "Hospital Inpatient EHR Bridge",
      },
      patientNode: "PATIENT",
      consentRoot: "Consent Root",
      fhirVersion: "FHIR · HL7 Interoperability Protocol v4.0",
      activeSession: "Active Session (12h lease)",
      requestHeader: "Access Request · Granular Scope",
      pendingBadge: "Pending 1",
      doctorName: "Dr. Tarek Al-Husseini",
      doctorSpecialty: "Consultant Pulmonologist",
      approved: "Approved",
      pendingApproval: "Pending Approval",
      scopeRecords: "Medical Records",
      scopeRx: "Prescriptions",
      scopeAllergies: "Allergies",
      reasonHeading: "REASON FOR ACCESS",
      reasonText:
        "Clinical consultation, asthma management, and spirometry test review.",
      expiresText: "Expires today at 09:15 PM (12 hours)",
      reviewApproveBtn: "Review & Approve",
      revokeBtn: "Revoke",
    },
    analytics: {
      cohortBanner:
        "ILLUSTRATIVE DEMO VALUES · Real figures computed from de-identified cohort",
      telemetryLive: "Telemetry Live · 42 events/min",
      kpiGlycemic: "Glycemic control (HbA1c < 7%)",
      kpiMeanAge: "Mean age",
      kpiComplication: "Any complication",
      kpiMeds: "Avg meds / patient",
      riskChartTitle: "1,000 patients by risk level",
      filterAll: "All",
      filterLow: "Low",
      filterHigh: "High",
      lowRiskCount: "460 Low Risk",
      moderateRiskCount: "330 Moderate",
      highRiskCount: "210 High Risk",
      riskFactorsTitle: "Risk factors (% of cohort) · Click to inspect",
      factorObesity: "Obesity (BMI ≥ 30)",
      factorHypertension: "Hypertension",
      factorSedentary: "Sedentary Lifestyle",
      factorFamily: "Family History",
      filterFootnote:
        "Filters reflect verified clinical records from participating clinics.",
      simulatorTitle: "12m Complications Simulator",
      simulateBtn: "Simulate PulseID",
      resetBtn: "Reset",
      months: {
        m3: "3m",
        m6: "6m",
        m9: "9m",
        m12: "12m",
      },
      standardHeadline: "Standard Care: Projected complication rate reaches 53%.",
      managedHeadline: "PulseID Care: Drops complication risk to 18% (-66% RRR).",
      standardSub: "Delayed interventions lead to acute exacerbations.",
      managedSub: "Prevented 350 hospitalizations · $1.4M cohort savings.",
    },
    otc: {
      eyebrow: "OTC DISPENSING ENTRY",
      title: "Over-the-Counter Screening",
      sampleCount: "4 Sample OTCs",
      subtitle:
        "Select an OTC product to verify allergies, active prescriptions, and safe dosing guidance before dispensing.",
      clearedBadge: "Cleared",
      alertBadge: "Alert",
      consoleHeader: "PulseID OTC Safety Console",
      patientTag: "Patient: Sara M. · Verified",
      counselingLabel: "PHARMACIST COUNSELING GUIDANCE",
      loggedSuccess: "Logged to Patient PulseID Timeline",
      approveLogBtn: "Approve & Log OTC Dispense",
      overrideBtn: "Document Clinical Override Review",
      syncNote: "Synced with Patient & Doctor Records",
      products: [
        {
          id: "paracetamol",
          name: "Paracetamol 500 mg",
          active: "Acetaminophen 500 mg tablets",
          dosage: "500 mg · Up to 3x daily",
          category: "Pain & Fever",
          safetyStatus: "safe",
          safetyTitle: "Safe for Patient Profile",
          safetyDetail:
            "No allergy or NSAID cross-sensitivity detected. Compatible with active Warfarin (within standard max daily dose) and bronchial asthma.",
          guidance:
            "Up to 3 times daily as needed for 3 days. Do not combine with other paracetamol-containing products.",
        },
        {
          id: "ibuprofen",
          name: "Ibuprofen 400 mg",
          active: "Ibuprofen (NSAID) 400 mg film-coated",
          dosage: "400 mg · Every 8 hours",
          category: "Anti-inflammatory",
          safetyStatus: "caution",
          safetyTitle: "Contraindication & Allergy Flag",
          safetyDetail:
            "Patient record shows Aspirin/NSAID sensitivity and active Warfarin therapy. High risk of bronchospasm and GI bleeding. Recommend Paracetamol instead.",
          guidance:
            "Pharmacist override blocked without prescriber review due to documented NSAID allergy.",
        },
        {
          id: "cetirizine",
          name: "Cetirizine 10 mg",
          active: "Cetirizine dihydrochloride 10 mg",
          dosage: "10 mg · Once daily",
          category: "Allergy Relief",
          safetyStatus: "safe",
          safetyTitle: "Compatible · Low Sedation",
          safetyDetail:
            "Cleared against patient asthma maintenance (Symbicort) and chronic medication history with zero drug-drug interactions.",
          guidance:
            "Take 1 tablet once daily in the evening. Monitor mild drowsiness.",
        },
        {
          id: "omeprazole",
          name: "Omeprazole 20 mg",
          active: "Omeprazole gastro-resistant capsules",
          dosage: "20 mg · Before breakfast",
          category: "Digestive Care",
          safetyStatus: "caution",
          safetyTitle: "Moderate Interaction Notice",
          safetyDetail:
            "May modestly elevate INR when co-administered with Warfarin. Counsel patient to maintain regular INR monitoring if used > 7 days.",
          guidance:
            "Take 1 capsule 30 minutes before morning meal for up to 14 days.",
        },
      ],
    },
  },
  connectedHealth: {
    heading: "Your Health, Smarter and More Connected.",
    subheading:
      "PulseID brings your medical records, AI-powered insights, and secure healthcare sharing together in one connected experience.",
    card1Title: "Your Complete Medical Story",
    pillAnalysis: "AI Medical Analysis",
    pillInsights: "Health Insights",
    pillSummaries: "Smart Summaries",
    card2Title: "Understand Your Health Better",
    card2Start: "Start",
    card2BotAlt: "AI Bot",
    card2WaveformAlt: "Waveform telemetry",
    card3Title: "Connect Your Healthcare Team",
  },
  howItWorks: {
    headingBefore: "How ",
    headingBrand: "PulseID",
    headingAfter: " Works",
    subtitle:
      "Getting started with PulseID is simple. Follow a few easy steps to manage your medical records and stay connected with your healthcare providers.",
    blueCardTitle: "Your Health Journey Starts Here",
    blueCardAlt: "Pulse telemetry",
    heartCardTitle: "My Medical Records",
    heartCardSubtitle: "All your health information in one secure place.",
    heartCardAlt: "3D Anatomical Heart",
    steps: [
      {
        label: "Step 1",
        title: "Create Your Account",
        description:
          "Sign up and set up your personal profile to get started with PulseID.",
      },
      {
        label: "Step 2",
        title: "Add Your Medical Information",
        description:
          "Upload your prescriptions, lab results, and medical reports to build your digital medical record.",
      },
      {
        label: "Step 3",
        title: "Manage & Share Your Records",
        description:
          "Access your medical information, explore AI-powered insights, and securely share your records with authorized healthcare professionals.",
      },
    ],
  },
  connectsEveryone: {
    heading: "Healthcare That Connects Everyone",
    subheading:
      "PulseID brings patients, doctors, and pharmacists together through a smarter, more connected healthcare experience.",
    switchToTitle: "Click to switch to {role}",
    cards: [
      {
        id: "doctor",
        role: "Doctor",
        cta: "Get Started as Doctor",
        description:
          "Access patient-approved medical records, review health history, and make more informed clinical decisions.",
        photoAlt: "Doctor reviewing clinical health records",
      },
      {
        id: "patient",
        role: "Patient Experience",
        cta: "Get Started as Patient",
        description:
          "Keep your medical records, prescriptions, and test results organized while staying in control of who can access your health information.",
        photoAlt: "Patient managing personal health records",
      },
      {
        id: "pharmacist",
        role: "Pharmacists",
        cta: "Get Started as Pharmacist",
        description:
          "Access relevant prescription information and use digital medical records to support a more organized healthcare workflow.",
        photoAlt: "Pharmacist verifying digital prescription",
      },
    ],
  },
  faq: {
    eyebrow: "Get Your Answer",
    heading: "Frequently Asked Questions",
    subheading:
      "Hover or click on any question to view clear, concise answers and explore the platform live.",
    happyPatientsCount: "84k+",
    happyPatientsLabel: "Happy Patients",
    items: [
      {
        id: "faq-1",
        number: "1/",
        question: "What is PulseID and how does it work?",
        answer:
          "PulseID is a unified healthcare identity and medical records platform. It seamlessly links all your prescriptions, lab tests, and hospital visits into one secure, patient-controlled digital timeline.",
        badgeLabel: "Unified Medical Record",
      },
      {
        id: "faq-2",
        number: "2/",
        question: "How can I upload and manage my medical records?",
        answer:
          "Simply snap a photo of any handwritten prescription or upload diagnostic PDFs. PulseID automatically reads, tags, date-stamps, and consolidates the records into your profile.",
        badgeLabel: "Instant Document Upload",
      },
      {
        id: "faq-3",
        number: "3/",
        question: "How does PulseID protect my personal health data?",
        answer:
          "All health records are safeguarded with zero-knowledge AES-256 encryption. Only you hold the decryption keys, and access is protected by biometric verification and strict audit logging.",
        badgeLabel: "Zero-Knowledge Encryption",
      },
      {
        id: "faq-4",
        number: "4/",
        question: "Can I securely share my medical records with doctors?",
        answer:
          "Yes. You can grant instant, temporary, or selective access to verified physicians through a time-limited QR code or direct digital link that you can revoke at any second.",
        badgeLabel: "Consent-Driven Access",
      },
      {
        id: "faq-5",
        number: "5/",
        question: "How does the AI Medical Assistant work?",
        answer:
          "PulseID integrates clinical NLP and RAG (Retrieval-Augmented Generation) to transcribe handwritten prescriptions, clarify complex lab findings, and screen for medication interactions in seconds.",
        badgeLabel: "Clinical AI & NLP",
      },
      {
        id: "faq-6",
        number: "6/",
        question: "Who can access my medical records?",
        answer:
          "Only you and the licensed healthcare providers you explicitly authorize. PulseID never sells or exposes your health data to advertisers, employers, or third-party brokers.",
        badgeLabel: "Patient-Owned Identity",
      },
      {
        id: "faq-7",
        number: "7/",
        question:
          "How does PulseID help prevent medication errors and drug interactions?",
        answer:
          "Whenever a doctor or pharmacy prescribes new medication, PulseID automatically cross-checks active regimens against known allergies and contraindications, alerting clinicians instantly.",
        badgeLabel: "Automated Safety Screening",
      },
      {
        id: "faq-8",
        number: "8/",
        question:
          "How can I access emergency medical information through PulseID?",
        answer:
          "First responders and emergency ER staff can scan your dedicated Emergency QR code or NFC badge to view vital stats—blood type, chronic conditions, and emergency contacts—even if you are unconscious.",
        badgeLabel: "Emergency Telemetry",
      },
    ],
  },
  ctaBanner: {
    imageAlt: "Global Healthcare Connectivity",
    heading: "Your Health Data. Your Control. Your PulseID.",
    buttonText: "Get Started Today",
  },
  team: {
    heading: "Team",
    subheading:
      "A 17-member team across AI, engineering, security, medicine, pharmacy and business.",
    linkedinLabel: "LinkedIn:",
    viewProfile: "[view profile]",
    footerNote:
      "Supported by AI engineers, developers, cybersecurity specialists and a clinical and pharmacy review team.",
    slideBadge: "PULSE ID · Investor Pitch 2026 • 12",
    founders: [
      {
        id: "maryam-ebrahim",
        name: "Maryam Ebrahim",
        role: "Founder & CEO",
        bio: "Originated the idea behind PulseID and leads the company.",
      },
      {
        id: "mohamed-helmy",
        name: "Mohamed Helmy",
        role: "Co-founder & CTO",
        bio: "Leads technical development and PulseNLP.",
      },
      {
        id: "youssef-elgendy",
        name: "Youssef Elgendy",
        role: "Co-founder & CBO",
        bio: "Leads business strategy, financial planning and marketing direction.",
      },
      {
        id: "mahmoud-ibrahim",
        name: "Mahmoud Ibrahim",
        role: "Co-founder & CMO",
        bio: "Leads marketing, digital content and social media presence.",
      },
    ],
  },
} as const;

export type LandingDictionary = WidenStrings<typeof landingEn>;

export const landingAr: LandingDictionary = {
  hero: {
    titleLine1: "بياناتك الصحية.",
    titleLine2: "هوية واحدة آمنة.",
    subtitle:
      "تجمع PulseID سجلاتك الطبية في مكان واحد آمن، لمساعدتك على إدارة معلوماتك الصحية والتحكم الكامل في مشاركتها مع مقدمي الرعاية الصحية المعتمدين.",
    getStarted: "ابدأ الآن",
    intro: "تعرف علينا",
    followUs: "تابع PulseID:",
    emailAlt: "البريد الإلكتروني",
    socialAria: {
      facebook: "PulseID على فيسبوك",
      linkedin: "PulseID على لينكدإن",
      instagram: "PulseID على إنستغرام",
      email: "تواصل مع إدارة PulseID عبر البريد الإلكتروني",
    },
  },
  challenges: {
    titleBeforeHighlight: "البيانات الصحية مشتتة. ",
    titleHighlight: "PulseID توحدها في مكان واحد.",
    subtitle:
      "يفرض واقع الرعاية الصحية اليوم على المرضى والأطباء مواجهة خمسة عوائق رئيسية متكررة.",
    carouselAria: "شرائح تحديات الرعاية الصحية",
    viewSlideAria: "عرض {title}",
    prevChallengeAria: "التحدي السابق",
    nextChallengeAria: "التحدي التالي",
    medicalFiles: [
      {
        name: "clinic_visit.pdf",
        body: "سجل استشارة طبية محفوظ داخل نظام عيادة منفصل عن بقية الجهات.",
      },
      {
        name: "discharge_summary.docx",
        body: "ملخص الخروج من المستشفى غير متاح أثناء زيارة الطبيب المختص.",
      },
      {
        name: "lab_panel.pdf",
        body: "نتائج تحاليل الدم مطبوعة على ورقة معرضة للفقدان أو التلف.",
      },
      {
        name: "mri_scan.dicom",
        body: "أشعة رنين محفوظة على قرص مدمج دون إمكانية عرضها رقمياً.",
      },
      {
        name: "rx_prescription.pdf",
        body: "وصفة دوائية مكتوبة بخط اليد دون تحقق إلكتروني من الجرعة.",
      },
    ],
    privacyEvents: [
      {
        title: "طلب وصول من نظام مستشفى",
        sub: "مشاركة بيانات دون موافقة مباشرة من المريض",
        time: "منذ دقيقتين",
      },
      {
        title: "تصدير تقرير تشخيصي",
        sub: "إرسال إلى معمل خارجي دون سجل تدقيق للوصول",
        time: "منذ 15 دقيقة",
      },
      {
        title: "رمز الموافقة غير موثق",
        sub: "سجل إلغاء الصلاحيات غير متاح بين العيادات",
        time: "منذ ساعة",
      },
      {
        title: "احتفاظ ببيانات بوابة العيادة",
        sub: "عدم توفر رؤية واضحة للمريض لمن اطلع على ملفه",
        time: "منذ 3 ساعات",
      },
      {
        title: "تسجيل نقل خارجي للسجل",
        sub: "نسخ السجل دون توقيع أو تصريح رقمي من المريض",
        time: "منذ 5 ساعات",
      },
    ],
    prescriptions: [
      {
        name: "Amoxicillin Clavulanate",
        dose: "500mg / 125mg",
        clinic: "عيادة خارجية أ",
        detail: "مكتوبة يدوياً · الجرعة غير مؤكدة",
      },
      {
        name: "Warfarin Sodium",
        dose: "5mg يومياً",
        clinic: "وحدة القلب",
        detail: "غياب فحص التداخلات الدوائية",
      },
      {
        name: "Metformin HCl",
        dose: "850mg مرتين يومياً",
        clinic: "الباطنة العامة",
        detail: "فقدان الوصفة الورقية",
      },
      {
        name: "Atorvastatin",
        dose: "20mg مساءً",
        clinic: "عيادة خاصة",
        detail: "خط غير واضح للجرعة",
      },
    ],
    repeatTests: [
      {
        test: "تكرار تحليل الدهون",
        cost: "$65.00",
        note: "أُعيد خلال 7 أيام · العيادة أ ← العيادة ب",
        time: "اليوم",
      },
      {
        test: "إعادة أشعة رنين للفقرات",
        cost: "$320.00",
        note: "تعذر استرجاع الأشعة السابقة بين المستشفيات",
        time: "منذ يومين",
      },
      {
        test: "تكرار السكر التراكمي HbA1c",
        cost: "$45.00",
        note: "فقدان ملف التحليل السابق قبل الكشف",
        time: "منذ 5 أيام",
      },
      {
        test: "إعادة أشعة الصدر",
        cost: "$80.00",
        note: "تعذر قراءة القرص المدمج عند الاستقبال",
        time: "منذ أسبوع",
      },
    ],
    providers: [
      {
        initials: "KM",
        name: "د. كريم منصور",
        spec: "استشاري أمراض القلب",
        source: "القاهرة · سجل غير مرتبط",
      },
      {
        initials: "LN",
        name: "د. ليلى نور",
        spec: "أخصائية طب الأطفال",
        source: "دليل الجيزة · قيد التحقق",
      },
      {
        initials: "OH",
        name: "د. عمر حسن",
        spec: "جراح العظام",
        source: "الإسكندرية · نظام منفصل",
      },
      {
        initials: "SA",
        name: "د. سلمى عادل",
        spec: "أخصائية الغدد الصماء",
        source: "عيادة المعادي · ملف غير متزامن",
      },
    ],
    cards: {
      history: {
        number: "01",
        title: "تشتت التاريخ الطبي",
        mobileDescription:
          "انفصال العيادات والملفات الورقية يحرم الأطباء من الاطلاع على التاريخ المرضي الحرج.",
        desktopDescription:
          "انفصال العيادات والملفات الورقية وتأخر تبادل التقارير يحرم الأطباء من التاريخ الطبي الكامل.",
        sampleTitle: "clinic_visit.pdf",
        sampleMeta: "محفوظ داخل نظام عيادة منفصل",
        sampleBadge: "معزول",
        cta: "استعرض السجل الموحد",
      },
      privacy: {
        number: "02",
        title: "محدودية الخصوصية والموافقة",
        mobileDescription:
          "يفتقر المرضى إلى رؤية واضحة أو تحكم موثق بمن يطلع على سجلاتهم.",
        desktopDescription:
          "يفتقر المرضى إلى الشفافية والتحكم القابل للتدقيق في العيادات والأطراف التي تطلع على تشخيصاتهم الحساسة.",
        sampleTitle: "رمز الموافقة غير موثق",
        sampleMeta: "سجل تدقيق الوصول غير متاح",
        sampleBadge: "غير موثق",
        cta: "استعرض التحقق الحيوي",
      },
      prescriptions: {
        number: "03",
        title: "وصفات طبية غير موثقة",
        mobileDescription:
          "الوصفات الورقية عرضة للضياع أو سوء القراءة، مما يزيد مخاطر أخطاء الجرعات.",
        desktopDescription:
          "الوصفات الورقية قد تُفقد أو يُساء قراءة خطها، مما يعرض المريض لأخطاء الجرعات والتأخير.",
        sampleTitle: "Amoxicillin Clavulanate",
        sampleMeta: "500mg / 125mg · وصفة ورقية",
        sampleBadge: "غير واضح",
        cta: "استعرض قراءة الوصفات الذكية",
      },
      testing: {
        number: "04",
        title: "تكرار الفحوصات بلا داعٍ",
        mobileDescription:
          "يتحمل المرضى تكاليف تحاليل وأشعة مكررة عند تعذر نقل النتائج السابقة.",
        desktopDescription:
          "يتحمل المرضى تكلفة إعادة التحاليل والأشعة مراراً عند تعذر نقل السجلات السابقة بين المراكز.",
        sampleTitle: "إعادة أشعة رنين للفقرات",
        sampleMeta: "تعذر استرجاع الفحص السابق",
        sampleBadge: "$320.00",
        cta: "استعرض التحليلات السريرية",
      },
      providers: {
        number: "05",
        title: "تبعثر أدلة الأطباء",
        mobileDescription:
          "يواجه المرضى صعوبة في الوصول إلى أطباء متخصصين ومعتمدين عبر أدلة متفرقة.",
        desktopDescription:
          "يواجه المرضى صعوبة في العثور على متخصصين مرخصين عبر سجلات إقليمية متفرقة.",
        sampleTitle: "د. كريم منصور",
        sampleMeta: "طبيب قلب · سجل غير مرتبط",
        sampleBadge: "غير متزامن",
        cta: "استعرض المنظومة الموثقة",
      },
    },
  },
  features: {
    heading: "مزايا صحية مصممة حولك",
    subheading:
      "من إدارة السجلات الطبية إلى فهم حالتك الصحية، تجعل PulseID معلوماتك الصحية أكثر ذكاءً وبساطة وسهولة في الوصول.",
    tabs: {
      record: "السجل الموحد",
      nlp: "PulseNLP",
      assist: "المساعد الذكي",
      alerts: "التنبيهات",
      emerg: "الطوارئ",
      bio: "التحقق الحيوي",
      eco: "المنظومة",
      ana: "التحليلات",
      otc: "بدون وصفة",
    },
    pulseRecord: {
      clinic: "عيادة",
      clinicAlt: "سجل استشارة عيادة",
      hospital: "مستشفى أ",
      hospitalAlt: "ملخص خروج مستشفى",
      lab: "معمل تحاليل",
      labAlt: "تقرير معمل",
      radiology: "مركز أشعة",
      radiologyAlt: "أشعة على الصدر",
      pharmacy: "صيدلية",
      pharmacyAlt: "وصفة صيدلية",
      verified: "موثق",
      coreEyebrow: "النواة الموحدة",
      coreLine1: "السجل الطبي",
      coreLine2: "الموحد",
      coreBrand: "Pulse ID",
    },
    pulseNlp: {
      step1: "1 · الوصفة الطبية",
      originalRx: "الوصفة الأصلية",
      rxAlt: "وصفة طبية مكتوبة بخط اليد",
      scanningProgress: "جارٍ مسح {step} من 5...",
      readPrescription: "قراءة الوصفة الطبية",
      reScan: "إعادة المسح",
      reScanTitle: "مسح مرة أخرى",
      step2: "2 · النص المستخرج",
      aiDraft: "مسودة ذكاء اصطناعي",
      analyzingHandwriting: "جارٍ تحليل خط اليد...",
      identifiedCount: "تم التعرف على {count} / 5",
      extractedFields: "الحقول المستخرجة",
      engineName: "محرك PulseNLP الطبي للتعرف الضوئي",
      pendingLine: "السطر #{num} · بانتظار المسح الضوئي",
      waiting: "في الانتظار",
      transcribingLine: "جارٍ تفريغ السطر #{num} عبر PulseNLP...",
      badgeRead: "مقروء بدقة",
      badgeGuess: "أقرب تقدير",
      directionsLabel: "التعليمات:",
      savedToProfile: "تم الحفظ في ملف المريض!",
      confirmAndSave: "تأكيد وحفظ",
      verifiedPipeline: "موثق عبر منظومة المعالجة اللغوية السريرية",
    },
    rag: {
      patientMode: "وضع المريض",
      doctorMode: "وضع الطبيب",
      promptHint: "انقر على أي سؤال نموذجي للتجربة",
      patientQueries: {
        q1: "هل يمكنني تناول الإيبوبروفين مع إصابتي بالربو؟",
        q1Short: "\"هل يمكنني تناول الإيبوبروفين مع الربو؟\"",
        q2: "ما هي الآثار الجانبية لدواء Uniloxam 750mg؟",
        q2Short: "\"ما الآثار الجانبية لدواء Uniloxam؟\"",
      },
      doctorQueries: {
        q1: "لخّص التاريخ المرضي ذي الصلة لمتابعة حالة الربو",
        q1Short: "\"تلخيص تاريخ متابعة الربو\"",
        q2: "افحص الأدوية النشطة للتحقق من التداخلات الدوائية",
        q2Short: "\"فحص التداخلات الدوائية\"",
      },
      thinking: "يقوم المساعد السريري الذكي في PulseID بتحليل السجلات الموثقة",
      shortAnswerLabel: "إجابة مختصرة",
      shortAnswerIbuprofen:
        "لا تستخدمه دون استشارة طبية أولاً؛ إذ قد يسبب الإيبوبروفين صعوبة في التنفس لدى بعض مرضى الربو.",
      shortAnswerUniloxam:
        "تشمل الآثار الجانبية الشائعة غثياناً خفيفاً أو صداعاً أو دواراً. توقف واستشر طبيبك فوراً عند حدوث ألم في المفاصل أو الأوتار.",
      whyLabel: "السبب العلمي",
      whyIbuprofen:
        "الإيبوبروفين من مضادات الالتهاب غير الستيرويدية (NSAIDs)، ولدى فئة من مرضى الربو — خاصة من لديهم حساسية تجاه الأسبرين — قد يحفز ضيق الشعب الهوائية.",
      whyUniloxam:
        "يحتوي Uniloxam على مادة ليفوفلوكساسين، وهي مضاد حيوي واسع المجال من مجموعة الفلوروكينولونات. يُتناول مع كوب كامل من الماء مع إتمام الجرعة الموصوفة بالكامل.",
      fromRecordLabel: "من سجلك الطبي",
      recordAllergy: "قائمة الحساسية: حساسية الأسبرين ومضادات الالتهاب (غير موثقة)",
      recordCondition: "الحالة المزمنة: ربو شعبي (موثق من د. منى أمين)",
      whatToDoStrong: "ما الذي ينبغي فعله:",
      whatToDoText:
        "اسأل الصيدلي عن بديل آمن لمرضى الربو مثل الباراسيتامول، ما لم ينصح طبيبك بخلاف ذلك.",
      clinicalSynthesisLabel: "ملخص سريري · المسار الزمني لحالة الربو",
      clinicalSynthesisTitle:
        "مريضة بعمر 28 عاماً تعاني من ربو مستمر متوسط الشدة. العلاج الوقائي: بخاخ Symbicort Turbuhaler 160/4.5 mcg.",
      medHistoryTitle: "تاريخ الأدوية",
      medHistoryBody:
        "التزام علاجي جيد. استخدام بخاخ Ventolin بمعدل ≤ مرتين أسبوعياً عند اللزوم.",
      recentDiagTitle: "أحدث الفحوصات",
      recentDiagBody:
        "أشعة الصدر طبيعية (سبتمبر 2026). قياس وظائف التنفس: FEV1 بنسبة 84% من المتوقع.",
      riskAlertsTitle: "تنبيهات المخاطر",
      riskAlertsBody:
        "حساسية مسجلة لمضادات الالتهاب غير الستيرويدية. يجب تجنب كيتورولاك وديكلوفيناك وإيبوبروفين.",
      fhirFooter:
        "تم التحقق عبر 3 جهات (العيادة، الأشعة، الصيدلية) وفق معيار PulseID FHIR",
      exportNote: "تصدير الملاحظة السريرية",
    },
    alerts: {
      eyebrow: "موضع الظهور داخل النظام",
      pharmacistTitle: "الصيدلي · شاشة صرف الدواء",
      rxTag: "Rx #4471",
      drug1Name: "أقراص Uniloxam 750 mg",
      drug1Generic: "levofloxacin",
      interactionTitle: "تداخل دوائي · متوسط الشدة",
      interactionBody:
        "يتناول المريض دواء وارفارين (Warfarin). قد ترفع مركبات الفلوروكينولون معامل التجلط INR وتزيد خطر النزيف؛ يلزم مراجعة الصيدلي أو الطبيب المعالج قبل الصرف.",
      documented: "تم توثيق الاستشارة السريرية",
      reviewAction: "المراجعة قبل الصرف",
      drug2Name: "Tebofortin 120",
      drug2Generic: "مستخلص الجنكة بيلوبا",
      medInfoTitle: "PULSEID · المعلومات الطبية",
      allergyRegistry: "سجل الحساسية",
      penicillinLabel: "البنسلين (أموكسيسيلين / أمبيسيلين)",
      aspirinLabel: "الأسبرين ومضادات الالتهاب",
      unverified: "غير موثق",
      allergyConflictTitle: "رُصد تعارض حساسية دوائية",
      acknowledged: "تم الاطلاع",
      dismissWarning: "تأكيد الاطلاع على التنبيه",
      allergyConflictBody:
        "صنف جديد قيد الانتظار في الوصفة: أموكسيسيلين (مجموعة البنسلين). توجد حساسية موثقة لدى المريض؛ يرجى استشارة الطبيب الواصف فوراً.",
    },
    emergency: {
      eyebrow: "بحث مؤشرات الطوارئ",
      title: "محدد هوية المريض في الطوارئ",
      subtitle:
        "يتم استرجاع البيانات الحيوية المنقذة للحياة لحظياً فور التحقق المصرح به من الهوية.",
      methods: {
        name: "الاسم",
        id: "الرقم القومي",
        finger: "البصمة",
        face: "الوجه",
      },
      fingerToken: "رمز التحقق الحيوي للأجهزة #FING-8841",
      faceToken: "تجزئة ملامح الوجه #FACE-0294",
      inputLabels: {
        name: "الاسم الكامل للمريض",
        id: "الرقم القومي (14 رقماً)",
        finger: "مستشعر البصمة الحيوي",
        face: "تدفق مستشعر ملامح الوجه",
      },
      identifiedPrefix: "تم التعرف على:",
      switchCohort: "تبديل السجل التجريبي:",
      overrideBanner: "وصول طارئ مصرح به",
      physicianLicense: "د. طارق الحسيني · ترخيص موثق",
      identifiedBy: "تم التعرف عبر {method}",
      bloodGroupLabel: "فصيلة الدم",
      allergiesLabel: "الحساسية",
      chronicLabel: "الأمراض المزمنة",
      familyLabel: "التاريخ العائلي",
      medicationsLabel: "الأدوية الحالية",
      contactLabel: "جهة اتصال الطوارئ",
      dialing: "جارٍ الاتصال...",
      tapToCall: "[اضغط للاتصال]",
      privacyNote: "غير مرئي في وضع الطوارئ · يتطلب موافقة صريحة من المريض",
      lockedLabs: "نتائج التحاليل",
      lockedRadiology: "الأشعة",
      lockedFullRecords: "السجلات الكاملة",
      yrsUnit: "سنة",
      patients: {
        sara: {
          name: "سارة محمود إبراهيم",
          bloodNote: "متبرع عام لخلايا الدم الحمراء",
          allergies: ["البنسلين (أموكسيسيلين)", "الأسبرين ومضادات الالتهاب"],
          chronic: ["ربو شعبي", "التهاب الأنف التحسسي الموسمي"],
          family: "تاريخ عائلي للربو (الأم)",
          medications: ["Symbicort Turbuhaler 160", "Ventolin Inhaler 100 mcg"],
          contactName: "أحمد محمود",
          contactRelation: "شقيق",
        },
        tarek: {
          name: "عمرو طارق حسن",
          bloodNote: "متوافق مع A+ / AB+",
          allergies: ["مركبات السلفا (Sulfonamides)"],
          chronic: ["السكري من النوع الثاني", "ارتفاع ضغط الدم"],
          family: "أمراض الشرايين التاجية (الأب)",
          medications: ["Metformin 1000mg", "Concor 5mg"],
          contactName: "منى حسن",
          contactRelation: "زوجة",
        },
      },
    },
    biometric: {
      card1Title: "تسجيل الدخول إلى PulseID",
      card1Subtitle: "المس المستشعر",
      fingerAlt: "مستشعر بصمة الإصبع",
      fingerVerified: "تم التحقق من البصمة",
      fingerScanning: "جارٍ فحص البصمة...",
      readyToScan: "جاهز للمسح",
      dataUsedLabel: "البيانات المستخدمة: ",
      fingerPrivacyNote:
        "قالب مشفر داخل بيئة الأمان المحلية للهاتف ← تحدٍ موقّع رقمياً. لا تصل أي صورة خام للبصمة إلى PulseID.",
      card2Title: "التحقق عبر الوجه",
      card2Subtitle: "انقر على الإطار",
      faceVerified: "تم التحقق من الوجه",
      faceScanning: "جارٍ مسح الملامح...",
      facePrivacyNote:
        "مستشعر العمق والأشعة تحت الحمراء على الجهاز فقط؛ ولا يغادر القالب الحيوي نطاق جهازك أبداً.",
      attestationTitle: "توثيق تشفيري عبر العتاد الآمن",
      attestationSub: "التوافق مع FIDO2 / WebAuthn المستوى الثالث",
      identityVerified: "تم توثيق الهوية",
      identityPending: "بانتظار التحقق",
      zeroStorageTitle: "عدم تخزين أي بيانات حيوية على سحابة PulseID",
      zeroStorageBody:
        "تعتمد PulseID على التشفير غير المتماثل بالمفتاح العام؛ ولا يغادر المفتاح الخاص وحدة الأمان المعزولة في جهازك.",
      speedTitle: "سرعة تحقق فورية (< 280ms)",
      speedBody:
        "يستطيع المسعفون والأطباء التحقق من هوية المريض الواعي أو فاقد الوعي في فرز الطوارئ خلال ثوانٍ.",
      hardwareToken: "رمز الأمان المادي: Secure Enclave v4",
    },
    ecosystem: {
      meshTitle: "شبكة التوافق التشغيلي المباشرة",
      clickPrompt: "انقر على أي عقدة لاستعراضها",
      nodes: {
        doctorTitle: "طبيب / عيادة",
        doctorStatus: "• متصل",
        doctorGateway: "بوابة الطبيب والعيادة",
        pharmacyTitle: "صيدلية",
        pharmacyStatus: "• مزامنة الوصفات",
        pharmacyGateway: "شبكة صرف الصيدليات",
        labTitle: "معمل تحاليل",
        labStatus: "• تكامل HL7",
        labGateway: "خط بيانات المختبرات التشخيصية",
        hospitalTitle: "مستشفى",
        hospitalStatus: "• جسر السجلات EHR",
        hospitalGateway: "جسر السجلات الطبية للمستشفيات",
      },
      patientNode: "المريض",
      consentRoot: "مصدر الموافقة",
      fhirVersion: "بروتوكول التبادل الصحي FHIR · HL7 v4.0",
      activeSession: "جلسة نشطة (صلاحية 12 ساعة)",
      requestHeader: "طلب وصول · نطاق محدد",
      pendingBadge: "قيد الانتظار 1",
      doctorName: "د. طارق الحسيني",
      doctorSpecialty: "استشاري الأمراض الصدرية",
      approved: "تمت الموافقة",
      pendingApproval: "بانتظار الموافقة",
      scopeRecords: "السجلات الطبية",
      scopeRx: "الوصفات الطبية",
      scopeAllergies: "الحساسية",
      reasonHeading: "سبب طلب الوصول",
      reasonText: "استشارة سريرية، متابعة الربو، ومراجعة اختبارات وظائف التنفس.",
      expiresText: "تنتهي الصلاحية اليوم الساعة 09:15 مساءً (12 ساعة)",
      reviewApproveBtn: "مراجعة وموافقة",
      revokeBtn: "إلغاء الوصول",
    },
    analytics: {
      cohortBanner:
        "قيم تجريبية توضيحية · أرقام محسوبة من عينة مجهولة الهوية",
      telemetryLive: "قياس لحظي · 42 حدثاً/دقيقة",
      kpiGlycemic: "ضبط السكر التراكمي (HbA1c < 7%)",
      kpiMeanAge: "متوسط العمر",
      kpiComplication: "نسبة المضاعفات",
      kpiMeds: "متوسط الأدوية / مريض",
      riskChartTitle: "تصنيف 1,000 مريض حسب مستوى الخطورة",
      filterAll: "الكل",
      filterLow: "منخفض",
      filterHigh: "مرتفع",
      lowRiskCount: "460 منخفض الخطورة",
      moderateRiskCount: "330 متوسط",
      highRiskCount: "210 مرتفع الخطورة",
      riskFactorsTitle: "عوامل الخطورة (% من العينة) · انقر للفحص",
      factorObesity: "السمنة (BMI ≥ 30)",
      factorHypertension: "ارتفاع ضغط الدم",
      factorSedentary: "قلة النشاط البدني",
      factorFamily: "التاريخ المرضي العائلي",
      filterFootnote:
        "تعكس المرشحات السجلات السريرية الموثقة من العيادات المشاركة.",
      simulatorTitle: "محاكي المضاعفات خلال 12 شهراً",
      simulateBtn: "محاكاة أثر PulseID",
      resetBtn: "إعادة ضبط",
      months: {
        m3: "3 ش",
        m6: "6 ش",
        m9: "9 ش",
        m12: "12 ش",
      },
      standardHeadline: "الرعاية التقليدية: يصل معدل المضاعفات المتوقع إلى 53%.",
      managedHeadline:
        "مع PulseID: ينخفض خطر المضاعفات إلى 18% (تراجع نسبي 66%-).",
      standardSub: "يؤدي تأخر التدخل الطبي إلى تفاقم النوبات الحادة.",
      managedSub: "منع 350 حالة دخول مستشفى · توفير 1.4 مليون دولار للعينة.",
    },
    otc: {
      eyebrow: "تسجيل الصرف بدون وصفة",
      title: "فحص الأدوية التي تصرف بدون وصفة (OTC)",
      sampleCount: "4 أصناف نموذجية",
      subtitle:
        "اختر مستحضراً للتحقق من الحساسيات والوصفات النشطة وإرشادات الجرعة الآمنة قبل الصرف.",
      clearedBadge: "آمن",
      alertBadge: "تنبيه",
      consoleHeader: "وحدة أمان الصرف بدون وصفة في PulseID",
      patientTag: "المريضة: سارة م. · حساب موثق",
      counselingLabel: "إرشادات الصيدلي للمريض",
      loggedSuccess: "تم التسجيل في الجدول الزمني للمريض",
      approveLogBtn: "الموافقة وتسجيل الصرف",
      overrideBtn: "توثيق مراجعة الاستثناء السريري",
      syncNote: "تتم المزامنة مع سجلات المريض والطبيب",
      products: [
        {
          id: "paracetamol",
          name: "Paracetamol 500 mg",
          active: "أقراص أسيتامينوفين 500 ملغ",
          dosage: "500 ملغ · حتى 3 مرات يومياً",
          category: "مسكن وخافض للحرارة",
          safetyStatus: "safe",
          safetyTitle: "آمن لملف المريض",
          safetyDetail:
            "لم يُرصد أي تحسس دوائي أو تعارض مع مضادات الالتهاب. متوافق مع دواء وارفارين ضمن الجرعة القصوى المعتادة وحالة الربو.",
          guidance:
            "حتى 3 مرات يومياً عند اللزوم لمدة 3 أيام، مع تجنب الجمع بين مستحضرات أخرى تحتوي على الباراسيتامول.",
        },
        {
          id: "ibuprofen",
          name: "Ibuprofen 400 mg",
          active: "أقراص إيبوبروفين مغلفة 400 ملغ",
          dosage: "400 ملغ · كل 8 ساعات",
          category: "مضاد للالتهاب",
          safetyStatus: "caution",
          safetyTitle: "تعارض دوائي وتنبيه حساسية",
          safetyDetail:
            "يسجل ملف المريض حساسية تجاه الأسبرين ومضادات الالتهاب غير الستيرويدية مع استخدام دواء وارفارين، مما يرفع خطر التشنج القصبي والنزيف الهضمي. يُنصح بالباراسيتامول بدلاً منه.",
          guidance:
            "تجاوز الصيدلي محجوب دون مراجعة الطبيب الواصف بسبب حساسية NSAID الموثقة.",
        },
        {
          id: "cetirizine",
          name: "Cetirizine 10 mg",
          active: "سيتيريزين ثنائي الهيدروكلوريد 10 ملغ",
          dosage: "10 ملغ · مرة واحدة يومياً",
          category: "تخفيف الحساسية",
          safetyStatus: "safe",
          safetyTitle: "متوافق · نسبة نعاس منخفضة",
          safetyDetail:
            "تم الفحص مقابل علاج الربو الوقائي (Symbicort) وسجل الأمراض المزمنة دون وجود أي تداخلات دوائية.",
          guidance: "قرص واحد يومياً في المساء مع مراقبة أي نعاس خفيف.",
        },
        {
          id: "omeprazole",
          name: "Omeprazole 20 mg",
          active: "كبسولات أوميبرازول مقاومة لحمض المعدة",
          dosage: "20 ملغ · قبل الإفطار",
          category: "رعاية الجهاز الهضمي",
          safetyStatus: "caution",
          safetyTitle: "تنبيه تداخل دوائي متوسط",
          safetyDetail:
            "قد يرفع نسبة INR بدرجة طفيفة عند استخدامه مع وارفارين. يُنصح المريض بمتابعة فحص التجلط بانتظام إذا امتد الاستخدام لأكثر من 7 أيام.",
          guidance: "كبسولة واحدة قبل وجبة الإفطار بـ 30 دقيقة لمدة تصل إلى 14 يوماً.",
        },
      ],
    },
  },
  connectedHealth: {
    heading: "صحتك، بذكاء أكبر وترابط أعمق.",
    subheading:
      "تجمع PulseID سجلاتك الطبية والرؤى المدعومة بالذكاء الاصطناعي والمشاركة الآمنة في تجربة صحية متكاملة.",
    card1Title: "قصتك الطبية الكاملة",
    pillAnalysis: "تحليل طبي ذكي",
    pillInsights: "رؤى صحية",
    pillSummaries: "ملخصات ذكية",
    card2Title: "افهم صحتك بصورة أفضل",
    card2Start: "ابدأ",
    card2BotAlt: "مساعد ذكي",
    card2WaveformAlt: "رسم بياني للمؤشرات الحيوية",
    card3Title: "اربط فريقك الطبي معاً",
  },
  howItWorks: {
    headingBefore: "كيف تعمل منصة ",
    headingBrand: "PulseID",
    headingAfter: "؟",
    subtitle:
      "البدء مع PulseID بسيط وسريع. اتبع ثلاث خطوات واضحة لإدارة سجلاتك الطبية والبقاء على تواصل دائم مع مقدمي الرعاية الصحية.",
    blueCardTitle: "رحلتك الصحية تبدأ هنا",
    blueCardAlt: "مؤشر النبض الرقمي",
    heartCardTitle: "سجلاتي الطبية",
    heartCardSubtitle: "جميع معلوماتك الصحية في مكان واحد آمن.",
    heartCardAlt: "قلب تشريحي ثلاثي الأبعاد",
    steps: [
      {
        label: "الخطوة 1",
        title: "أنشئ حسابك",
        description:
          "سجّل حسابك وأعد ملفك الشخصي خلال دقائق للبدء مع PulseID.",
      },
      {
        label: "الخطوة 2",
        title: "أضف معلوماتك الطبية",
        description:
          "ارفع وصفاتك الطبية ونتائج المختبر والتقارير لبناء سجلك الصحي الرقمي المتكامل.",
      },
      {
        label: "الخطوة 3",
        title: "أدِر سجلاتك وشاركها بأمان",
        description:
          "اطلع على بياناتك الصحية واستكشف الرؤى الذكية وشارك سجلاتك بأمان مع الأطباء والصيادلة المصرح لهم.",
      },
    ],
  },
  connectsEveryone: {
    heading: "رعاية صحية تربط الجميع معاً",
    subheading:
      "تجمع PulseID المرضى والأطباء والصيادلة ضمن تجربة صحية أذكى وأكثر ترابطاً وتنظيماً.",
    switchToTitle: "انقر للانتقال إلى {role}",
    cards: [
      {
        id: "doctor",
        role: "الطبيب",
        cta: "ابدأ الآن كطبيب",
        description:
          "اطلع على السجلات الطبية المصرح بها من المريض، وراجع التاريخ المرضي لاتخاذ قرارات سريرية أدق.",
        photoAlt: "طبيب يراجع السجلات الصحية السريرية",
      },
      {
        id: "patient",
        role: "تجربة المريض",
        cta: "ابدأ الآن كمريض",
        description:
          "حافظ على تنظيم سجلاتك الطبية ووصفاتك ونتائج تحاليلك مع تحكم كامل في صلاحيات الوصول لمعلوماتك الصحية.",
        photoAlt: "مريض يدير سجلاته الصحية الشخصية",
      },
      {
        id: "pharmacist",
        role: "الصيدلي",
        cta: "ابدأ الآن كصيدلي",
        description:
          "تحقق من بيانات الوصفات الطبية واستخدم السجلات الرقمية لدعم صرف دوائي أكثر أماناً وتنظيماً.",
        photoAlt: "صيدلي يتحقق من وصفة طبية رقمية",
      },
    ],
  },
  faq: {
    eyebrow: "احصل على إجابتك",
    heading: "الأسئلة الشائعة",
    subheading:
      "مرّر المؤشر أو انقر على أي سؤال لعرض إجابة واضحة وموجزة واستكشاف المنصة مباشرة.",
    happyPatientsCount: "84k+",
    happyPatientsLabel: "مريض سعيد",
    items: [
      {
        id: "faq-1",
        number: "1/",
        question: "ما هي PulseID وكيف تعمل؟",
        answer:
          "PulseID هي منصة هوية صحية موحدة وإدارة للسجلات الطبية، تربط بسلاسة جميع وصفاتك ونتائج مختبراتك وزيارات المستشفيات في خط زمني رقمي آمن يتحكم فيه المريض.",
        badgeLabel: "السجل الطبي الموحد",
      },
      {
        id: "faq-2",
        number: "2/",
        question: "كيف يمكنني رفع وإدارة سجلاتي الطبية؟",
        answer:
          "ما عليك سوى التقاط صورة لأي وصفة طبية مكتوبة بخط اليد أو رفع تقارير PDF التشخيصية، فتقوم PulseID بقراءتها وتصنيفها وأرشفتها بالتاريخ تلقائياً في ملفك.",
        badgeLabel: "رفع فوري للمستندات",
      },
      {
        id: "faq-3",
        number: "3/",
        question: "كيف تحمي PulseID بياناتي الصحية الشخصية؟",
        answer:
          "تُحمى جميع السجلات بتشفير AES-256 قائم على بنية انعدام المعرفة؛ فأنت وحدك من يملك مفاتيح فك التشفير، مع حماية إضافية بالتحقق الحيوي وسجلات تدقيق دقيقة.",
        badgeLabel: "تشفير انعدام المعرفة",
      },
      {
        id: "faq-4",
        number: "4/",
        question: "هل يمكنني مشاركة سجلاتي الطبية بأمان مع الأطباء؟",
        answer:
          "نعم؛ يمكنك منح وصول فوري أو مؤقت أو انتقائي للأطباء الموثقين عبر رمز QR محدد بمدة زمنية أو رابط رقمي مباشر، مع إمكانية إلغاء الصلاحية في أي لحظة.",
        badgeLabel: "وصول قائم على الموافقة",
      },
      {
        id: "faq-5",
        number: "5/",
        question: "كيف يعمل المساعد الطبي الذكي؟",
        answer:
          "تدمج PulseID تقنيات المعالجة اللغوية السريرية والذكاء الاصطناعي المعزز بالاسترجاع (RAG) لتفريغ الوصفات المكتوبة يدوياً، وتبسيط نتائج التحاليل، وفحص التداخلات الدوائية خلال ثوانٍ.",
        badgeLabel: "الذكاء الاصطناعي السريري",
      },
      {
        id: "faq-6",
        number: "6/",
        question: "من يمكنه الاطلاع على سجلاتي الطبية؟",
        answer:
          "أنت وحدك ومقدمو الرعاية الصحية المرخصون الذين تمنحهم الموافقة الصريحة. لا تبيع PulseID بياناتك الصحية أو تكشفها لأي معلنين أو وسطاء بيانات مطلقاً.",
        badgeLabel: "هوية يمتلكها المريض",
      },
      {
        id: "faq-7",
        number: "7/",
        question: "كيف تساعد PulseID في الوقاية من أخطاء الأدوية وتداخلاتها؟",
        answer:
          "عند قيام أي طبيب أو صيدلي بوصف دواء جديد، تفحص PulseID تلقائياً النظام الدوائي النشط مقابل الحساسيات وموانع الاستعمال المسجلة وتنبه الفريق الطبي فوراً.",
        badgeLabel: "فحص تلقائي للسلامة الدوائية",
      },
      {
        id: "faq-8",
        number: "8/",
        question: "كيف يمكن الوصول لمعلوماتي الطبية الطارئة عبر PulseID؟",
        answer:
          "يستطيع مسعفو الطوارئ وأطباء الاستقبال مسح رمز QR للطوارئ أو شريحة NFC الخاصة بك للاطلاع الفوري على فصيلة الدم والأمراض المزمنة وجهات الاتصال الطارئة حتى في حال فقدان الوعي.",
        badgeLabel: "مؤشرات الطوارئ الحيوية",
      },
    ],
  },
  ctaBanner: {
    imageAlt: "ترابط الرعاية الصحية العالمية",
    heading: "بياناتك الصحية. سيطرتك الكاملة. هويتك في PulseID.",
    buttonText: "ابدأ رحلتك اليوم",
  },
  team: {
    heading: "فريق العمل",
    subheading:
      "فريق من 17 عضواً في مجالات الذكاء الاصطناعي والهندسة والأمن السيبراني والطب والصيدلة والأعمال.",
    linkedinLabel: "لينكدإن:",
    viewProfile: "[عرض الملف]",
    footerNote:
      "بدعم من مهندسي الذكاء الاصطناعي والمطورين وخبراء الأمن السيبراني وفريق المراجعة الطبية والصيدلانية.",
    slideBadge: "PULSE ID · العرض الاستثماري 2026 • 12",
    founders: [
      {
        id: "maryam-ebrahim",
        name: "مريم إبراهيم",
        role: "المؤسسة والرئيسة التنفيذية (CEO)",
        bio: "صاحبة الفكرة الأصلية وراء PulseID وتقود مسيرة الشركة ورؤيتها.",
      },
      {
        id: "mohamed-helmy",
        name: "محمد حلمي",
        role: "الشريك المؤسس والمدير التقني (CTO)",
        bio: "يقود التطوير الهندسي والمنظومة الذكية لقراءة النصوص الطبية PulseNLP.",
      },
      {
        id: "youssef-elgendy",
        name: "يوسف الجندي",
        role: "الشريك المؤسس ومدير الأعمال (CBO)",
        bio: "يقود استراتيجية الأعمال والتخطيط المالي والتوجه التسويقي.",
      },
      {
        id: "mahmoud-ibrahim",
        name: "محمود إبراهيم",
        role: "الشريك المؤسس ومدير التسويق (CMO)",
        bio: "يقود التسويق والمحتوى الرقمي والحضور الإعلامي للمنصة.",
      },
    ],
  },
};
