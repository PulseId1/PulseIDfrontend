import type { WidenStrings } from "../types";

export const legalEn = {
  privacy: {
    eyebrow: "Legal & Compliance",
    title: "PulseID Privacy Policy",
    updatedAt: "Last updated: November 2026 • Effective upon launch",
    sections: {
      sovereignty: {
        title: "1. Patient Data Sovereignty & Ownership",
        body: "At {appName}, we fundamentally believe that your healthcare data belongs exclusively to you. Unlike legacy hospital portals and commercial aggregator systems, {appName} does not sell, monetize, broker, or leverage your protected health information (PHI) for advertising or unauthorized clinical profiling. You retain sole cryptographic ownership of your medical records at all times.",
      },
      encryption: {
        title: "2. Zero-Knowledge & End-to-End Encryption",
        body: "All biometric indicators, prescription scans, diagnostic laboratory reports, and physician consultations are encrypted both in transit (TLS 1.3 with forward secrecy) and at rest (AES-256-GCM). Verification keys are anchored to your verified biometric identity, ensuring that neither unauthorized third parties nor platform operators can decrypt your medical histories without your authenticated consent.",
      },
      consent: {
        title: "3. Granular, Revocable Consent Architecture",
        intro:
          "Whenever you visit an accredited doctor, hospital clinic, or partner pharmacy, disclosure of your clinical profile requires an explicit digital consent transaction.",
        bullets: [
          {
            label: "Time-bound access:",
            text: "Consultations expire automatically following appointments.",
          },
          {
            label: "Scope-limited disclosure:",
            text: "Grant access strictly to relevant diagnostic specialties.",
          },
          {
            label: "Instant revocation:",
            text: "Revoke any provider or laboratory access with one click from your profile.",
          },
        ],
      },
      law151: {
        title: "4. Egyptian Data Protection Law No. 151 of 2020 Compliance",
        intro:
          "PulseID strictly adheres to the Egyptian Personal Data Protection Law (Law No. 151 of 2020). Health and medical data are classified as sensitive personal data under Egyptian jurisdiction.",
        bullets: [
          "Explicit, verifiable consent obtained prior to processing sensitive health records.",
          "Local data residency compliance and strict access audits.",
          "Direct right of inspection, correction, and permanent erasure upon request.",
        ],
      },
      standards: {
        title: "5. International Standards & Interoperability",
        body: "{appName} is architected to align with international clinical privacy regulations, including the Health Insurance Portability and Accountability Act (HIPAA), General Data Protection Regulation (GDPR Article 9 for special category health data), and Fast Healthcare Interoperability Resources (HL7® FHIR® Release 4).",
      },
      dpo: {
        title: "6. Contact Our Data Protection Officer",
        prefix:
          "For privacy inquiries, audit trail verification requests, or data deletion mandates, contact our Data Protection Officer at:",
      },
    },
  },
  terms: {
    eyebrow: "Platform Agreement",
    title: "PulseID Terms & Conditions",
    updatedAt: "Last updated: November 2026 • Effective upon launch",
    sections: {
      acceptance: {
        title: "1. Acceptance of Terms",
        body: "By accessing, creating an account on, or interacting with {appName}, you agree to be bound by these Terms & Conditions. If you represent a healthcare provider, hospital, or licensed pharmacy, you additionally confirm that your clinical credentials have been legitimately issued by the pertinent medical licensing authority or Ministry of Health.",
      },
      integrity: {
        title: "2. Medical Identity & Credential Integrity",
        body: "Users must provide verified, accurate identification when registering a patient, physician, or pharmacist account. Impersonation of licensed healthcare practitioners or falsification of national health records triggers automatic platform suspension and mandatory referral to regulatory and legal authorities.",
      },
      clinical: {
        title: "3. Clinical Responsibility & Emergency Care",
        body: "{appName} provides secure digital health infrastructure, interoperability tools, and AI-driven insights to facilitate clinical care. However, {appName} is not an emergency medical dispatch facility. In acute, life-threatening situations, patients must immediately contact local emergency services (Ambulance 123 in Egypt).",
      },
      prescriptions: {
        title: "4. Electronic Prescriptions & Dispensing Protocol",
        body: "All prescriptions routed through the PulseID network require valid digital authorization from a licensed physician. Partner pharmacies agree to dispense medications solely in compliance with standard pharmaceutical regulations and active contraindication alerts.",
      },
      notices: {
        title: "5. Inquiries & Legal Notices",
        prefix:
          "For legal inquiries, dispute resolutions, or institutional partnership agreements, contact the PulseID administrative office at:",
      },
    },
  },
  dataProtection: {
    eyebrow: "National Regulatory Compliance",
    title: "Egyptian Data Protection Law No. 151 / 2020",
    subtitle:
      "PulseID is engineered from the ground up to comply with the legal obligations governing sensitive health data processing within the Arab Republic of Egypt.",
    sections: {
      classification: {
        title: "1. Classification as Sensitive Personal Data",
        beforeStrong:
          "Under Article 1 and Article 12 of Law 151/2020, electronic health records, diagnostic tests, biometric indicators, and medical histories are classified as ",
        strong: "Sensitive Personal Data",
        afterStrong:
          ". Processing such information requires explicit, written or verifiable digital authorization from the data subject.",
      },
      consentProtocol: {
        title: "2. Mandatory Patient Consent Protocol",
        intro:
          "No healthcare practitioner, clinical consultant, lab technician, or hospital may access a patient's records without a time-locked, biometric consent token generated by the patient:",
        bullets: [
          "Consent is requested on a per-consultation or granular specialty basis.",
          "Patients retain the legal right to inspect every access log in real-time.",
          "Consent can be revoked instantaneously at any time without punitive measures.",
        ],
      },
      safeguards: {
        title: "3. Technical Safeguards & Zero-Knowledge Bridges",
        body: "In compliance with executive security standards, data is stored using AES-256-GCM encryption with cryptographic keys held by the user. Raw biometric markers never leave the user's authorized device, preventing unauthorized centralized exfiltration.",
      },
      dpoContact: {
        title: "4. Data Protection Officer (DPO) Contact",
        prefix:
          "For official regulatory requests, audit requests, or to exercise your statutory rights under Law 151/2020 (right to access, right to rectify, right to erase), contact our legal and compliance office at:",
      },
    },
    viewPrivacyLink: "View General Privacy Policy",
  },
  about: {
    eyebrow: "Our Identity & Purpose",
    title: "Unifying Healthcare Data. Empowering Every Patient.",
    subtitle:
      "PulseID was founded on a simple conviction: your medical history should travel with you seamlessly, securely, and completely under your control. We bridge hospitals, private clinics, diagnostic labs, and pharmacies into one verified digital health ecosystem.",
    pillarsEyebrow: "Core Foundations",
    pillarsTitle: "The Principles That Guide PulseID",
    pillars: [
      {
        num: "01",
        title: "Patient Sovereignty",
        description:
          "You own your health records. No clinic, hospital, or corporate entity can access, share, or analyze your diagnostics without your explicit, time-locked biometric consent.",
      },
      {
        num: "02",
        title: "Total Interoperability",
        description:
          "Engineered on FHIR HL7 v4.0 standards to break down proprietary software silos between hospital EHR systems, private clinics, diagnostic centers, and pharmacies.",
      },
      {
        num: "03",
        title: "Clinical Safety First",
        description:
          "Real-time automated contraindication warnings, OCR handwritten prescription validation, and verified doctor registries eliminate preventable adverse events.",
      },
    ],
    ctaTitle: "Ready to Experience Connected Healthcare?",
    ctaSubtitle:
      "Join thousands of patients, doctors, and pharmacists modernizing care across Egypt.",
    ctaPrimary: "Create Free Account",
    ctaSecondary: "Contact Our Team",
  },
  spark: {
    eyebrow: "The Origin Story",
    title: "The Spark That Ignited PulseID",
    subtitle:
      "PulseID wasn't conceived in a corporate boardroom. It was born from repeated, frustrating encounters with medical record silos during critical family consultations and hospital visits in Egypt.",
    chapters: [
      {
        label: "Chapter 01 • The Breaking Point",
        title: "When Seconds Count, Records Shouldn't Go Missing",
        paragraphs: [
          "Every member of our founding team has watched a relative or patient navigate an emergency room with a bulky folder of crumpled paper prescriptions, incompatible CDs of MRI scans, and forgotten blood test results. Doctors were forced to guess or re-order diagnostics, losing precious intervention time.",
        ],
      },
      {
        label: "Chapter 02 • The Architecture",
        title: "Bridging Tech & Clinical Medicine",
        paragraphs: [
          "We realized that healthcare wasn't suffering from a lack of technology—it was suffering from a lack of interoperability. Hospitals bought proprietary software that locked data inside their walls. Clinics stored paper cards. Pharmacies had no real-time cross-check against doctor scripts.",
          "By uniting software engineers, data architects, and biomedical professionals, we architected PulseID: a zero-knowledge, biometric-anchored passport where the patient is the root authority of consent.",
        ],
      },
      {
        label: "Chapter 03 • The Horizon",
        title: "Looking Ahead to 2026 and Beyond",
        paragraphs: [
          "Our target launch on 20 November 2026 marks the first stage of nationwide deployment across Egypt, connecting hundreds of partner pharmacies, private clinics, and hospital EHR systems into one trusted national health identity.",
        ],
      },
    ],
    ctaTeam: "Meet the Team",
    ctaAwards: "View Our Awards",
  },
  awards: {
    eyebrow: "Milestones & Honors",
    title: "Awards & Ecosystem Recognition",
    subtitle:
      "Validation from clinical juries, biomedical engineers, and startup incubators recognizing PulseID's commitment to transformative healthcare technology.",
    verifiedBadge: "✓ Official Validation Verified",
    items: [
      {
        year: "2026",
        title: "Healthcare Innovation Finalist",
        organization: "National Healthtech Summit Egypt",
        category: "Interoperability & Data Sovereignty",
        description:
          "Recognized for pioneering decentralized biometric consent architectures that adhere strictly to Law 151/2020 while enabling real-time EHR sharing.",
      },
      {
        year: "2026",
        title: "Top Digital Health Pioneer",
        organization: "MENA Health Tech Acceleration",
        category: "Clinical Workflow Innovation",
        description:
          "Awarded for our intelligent OCR electronic prescription verification network connecting independent retail pharmacies with licensed clinics.",
      },
      {
        year: "2025",
        title: "Best Technological Architecture",
        organization: "Regional Hackathon for Digital Transformation",
        category: "Biomedical Systems & Security",
        description:
          "First prize awarded for the zero-knowledge biometric credential bridge, proving patient identity without storing raw biometric files on central servers.",
      },
    ],
    ctaTitle: "Interested in Clinical Evaluation or Partnerships?",
    ctaSubtitle:
      "Reach out to our executive office for whitepapers and validation reports.",
    ctaPrimary: "Contact Executives",
    ctaSecondary: "About Platform",
  },
  contact: {
    eyebrow: "Get In Touch",
    title: "Contact PulseID",
    subtitle:
      "Have questions about platform integration, clinical partnerships, or your health data? We are here to help.",
    officialInboxLabel: "Official Central Inbox",
    officialInboxTitle: "General & Administrative",
    officialInboxDesc:
      "All partnerships, provider verification, and user inquiries:",
    hqLabel: "Headquarters",
    hqTitle: "Cairo, Egypt",
    hqLine1: "PulseID Health Technologies S.A.E.",
    hqLine2: "Greater Cairo Innovation Hub, Egypt",
    socialLabel: "Follow Our Journey",
    socialFacebook: "Facebook • PulseID",
    socialLinkedIn: "LinkedIn • PulseID Technologies",
    socialInstagram: "Instagram • @pulseid.eg",
    formTitle: "Send Us a Message",
    formSubtitle:
      "Fill in the details below and our clinical operations team will respond promptly.",
    successTitle: "Message Received!",
    successBody:
      "Thank you, {name}. We have received your message and sent a confirmation to {email}.",
    fallbackName: "there",
    fallbackEmail: "your email",
    sendAnother: "Send another inquiry",
    fullNameLabel: "Full Name *",
    fullNamePlaceholder: "e.g. Dr. Omar / Ahmed",
    emailLabel: "Email Address *",
    emailPlaceholder: "yourname@domain.com",
    roleLabel: "Your Role",
    roles: {
      patient: "Patient",
      doctor: "Doctor / Clinic",
      pharmacist: "Pharmacist",
      hospital: "Hospital / Lab Partner",
      investor: "Investor / Media",
    },
    subjectLabel: "Subject *",
    subjectPlaceholder: "Reason for contact",
    messageLabel: "Message *",
    messagePlaceholder: "Please share details about your inquiry...",
    submitButton: "Submit Message to {email}",
  },
} as const;

export type LegalDictionary = WidenStrings<typeof legalEn>;

export const legalAr: LegalDictionary = {
  privacy: {
    eyebrow: "الشؤون القانونية والامتثال",
    title: "سياسة الخصوصية لمنصة PulseID",
    updatedAt: "آخر تحديث: نوفمبر 2026 • سارية فور الإطلاق",
    sections: {
      sovereignty: {
        title: "1. سيادة المريض وملكية البيانات الصحية",
        body: "في {appName}، نؤمن تماماً بأن بياناتك الصحية ملك لك وحدك. بخلاف بوابات المستشفيات التقليدية ومنصات تجميع البيانات التجارية، لا تقوم {appName} ببيع أو استثمار أو تسويق معلوماتك الصحية المحمية لأغراض إعلانية أو تصنيفات سريرية غير مصرح بها. وتحتفظ بالملكية التشفيرية الكاملة لسجلاتك الطبية في جميع الأوقات.",
      },
      encryption: {
        title: "2. التشفير الشامل وبنية انعدام المعرفة",
        body: "تخضع جميع المؤشرات الحيوية وصور الوصفات الطبية وتقارير المختبرات التشخيصية واستشارات الأطباء للتشفير أثناء النقل (TLS 1.3 مع السرية الأمامية) وأثناء التخزين (AES-256-GCM). وترتبط مفاتيح التحقق بهويتك الحيوية الموثقة، بما يضمن عدم قدرة أي طرف ثالث غير مصرح له أو مشغلي المنصة على فك تشفير تاريخك المرضي دون موافقتك الموثقة.",
      },
      consent: {
        title: "3. منظومة موافقة دقيقة وقابلة للإلغاء",
        intro:
          "في كل مرة تزور فيها طبيباً معتمداً أو عيادة أو صيدلية شريكة، يتطلب الاطلاع على ملفك السريري معاملة موافقة رقمية صريحة.",
        bullets: [
          {
            label: "وصول محدد بمدة زمنية:",
            text: "تنتهي صلاحية الاطلاع تلقائياً عقب انتهاء الموعد أو الاستشارة.",
          },
          {
            label: "إفصاح محدد النطاق:",
            text: "امنح صلاحية الوصول للتخصصات التشخيصية ذات الصلة فقط.",
          },
          {
            label: "إلغاء فوري:",
            text: "ألغِ صلاحية أي مقدم رعاية أو مختبر بنقرة واحدة من ملفك الشخصي.",
          },
        ],
      },
      law151: {
        title: "4. الامتثال لقانون حماية البيانات الشخصية المصري رقم 151 لسنة 2020",
        intro:
          "تلتزم PulseID التزاماً صارماً بقانون حماية البيانات الشخصية المصري رقم 151 لسنة 2020؛ حيث تُصنف البيانات الصحية والطبية ضمن البيانات الشخصية الحساسة وفقاً للتشريع المصري.",
        bullets: [
          "الحصول على موافقة صريحة وقابلة للتحقق قبل معالجة أي سجلات صحية حساسة.",
          "الالتزام بضوابط استضافة البيانات محلياً والتدقيق الصارم لسجلات الوصول.",
          "الحق المباشر في الاطلاع والتصحيح والمحو الدائم بناءً على طلبك.",
        ],
      },
      standards: {
        title: "5. المعايير الدولية والتوافق التشغيلي",
        body: "تم تصميم {appName} لتتوافق مع الأطر التنظيمية العالمية للخصوصية السريرية، بما يشمل معايير HIPAA واللائحة العامة لحماية البيانات الأوروبية (المادة 9 للبيانات الصحية الخاصة) ومعيار التبادل الصحي (HL7® FHIR® Release 4).",
      },
      dpo: {
        title: "6. التواصل مع مسؤول حماية البيانات",
        prefix:
          "للاستفسارات المتعلقة بالخصوصية أو طلبات التحقق من سجلات الوصول أو طلبات حذف البيانات، يرجى التواصل مع مسؤول حماية البيانات عبر:",
      },
    },
  },
  terms: {
    eyebrow: "اتفاقية المنصة",
    title: "الشروط والأحكام لمنصة PulseID",
    updatedAt: "آخر تحديث: نوفمبر 2026 • سارية فور الإطلاق",
    sections: {
      acceptance: {
        title: "1. قبول الشروط",
        body: "من خلال دخولك إلى {appName} أو إنشاء حساب أو التفاعل مع المنصة، فإنك توافق على الالتزام بهذه الشروط والأحكام. وإذا كنت تمثل مقدم رعاية صحية أو مستشفى أو صيدلية مرخصة، فإنك تقر كذلك بأن اعتماداتك المهنية صادرة بشكل نظامي عن الجهة التنظيمية المختصة أو وزارة الصحة.",
      },
      integrity: {
        title: "2. نزاهة الهوية الطبية والاعتمادات المهنية",
        body: "يجب على المستخدمين تقديم بيانات تعريف صحيحة وموثقة عند تسجيل حساب مريض أو طبيب أو صيدلي. ويؤدي انتحال صفة الممارسين الصحيين المرخصين أو تزوير السجلات الصحية الوطنية إلى الإيقاف التلقائي للحساب والإحالة الإلزامية إلى الجهات الرقابية والقانونية المختصة.",
      },
      clinical: {
        title: "3. المسؤولية السريرية والرعاية الطارئة",
        body: "توفر {appName} بنية تحتية رقمية آمنة للصحة وأدوات توافق تشغيلي ورؤى مدعومة بالذكاء الاصطناعي لدعم الرعاية السريرية. ومع ذلك، لا تُعد {appName} مركزاً لاستقبال بلاغات الطوارئ الطبية؛ وفي الحالات الحادة المهددة للحياة يجب الاتصال فوراً بخدمات الإسعاف والطوارئ المحلية (رقم 123 في مصر).",
      },
      prescriptions: {
        title: "4. بروتوكول الوصفات الإلكترونية وصرف الدواء",
        body: "تتطلب جميع الوصفات الطبية المتداولة عبر شبكة PulseID اعتماداً رقمياً سارياً من طبيب مرخص. وتتعهد الصيدليات الشريكة بصرف الأدوية حصرياً وفق اللوائح الصيدلانية المعتمدة مع الالتزام بتنبيهات موانع الاستعمال النشطة.",
      },
      notices: {
        title: "5. الاستفسارات والإخطارات القانونية",
        prefix:
          "للاستفسارات القانونية أو تسوية المنازعات أو اتفاقيات الشراكة المؤسسية، يرجى التواصل مع المكتب الإداري لـ PulseID عبر:",
      },
    },
  },
  dataProtection: {
    eyebrow: "الامتثال التنظيمي الوطني",
    title: "قانون حماية البيانات الشخصية المصري رقم 151 / 2020",
    subtitle:
      "صُممت PulseID من الأساس للالتزام بالمتطلبات القانونية المنظمة لمعالجة البيانات الصحية الحساسة داخل جمهورية مصر العربية.",
    sections: {
      classification: {
        title: "1. تصنيف البيانات الصحية كبيانات شخصية حساسة",
        beforeStrong:
          "وفقاً للمادتين 1 و12 من القانون رقم 151 لسنة 2020، تُصنف السجلات الصحية الإلكترونية والفحوصات التشخيصية والمؤشرات الحيوية والتاريخ الطبي باعتبارها ",
        strong: "بيانات شخصية حساسة",
        afterStrong:
          ". وتتطلب معالجة هذه المعلومات تفويضاً كتابياً أو رقمياً صريحاً وقابلاً للتحقق من صاحب البيانات.",
      },
      consentProtocol: {
        title: "2. بروتوكول الموافقة الإلزامية للمريض",
        intro:
          "لا يجوز لأي ممارس صحي أو استشاري أو فني معمل أو مستشفى الاطلاع على سجلات المريض دون رمز موافقة حيوي ومحدد المدة يصدره المريض بنفسه:",
        bullets: [
          "تُطلب الموافقة لكل استشارة طبية أو وفق نطاق تخصص سريري محدد.",
          "يحتفظ المريض بالحق القانوني في مراجعة كل سجل وصول لحظياً.",
          "يمكن إلغاء الموافقة فوراً في أي وقت دون أي قيود أو تبعات.",
        ],
      },
      safeguards: {
        title: "3. الضمانات التقنية وبنية انعدام المعرفة",
        body: "التزاماً بالمعايير التنفيذية لأمن المعلومات، تُخزن البيانات باستخدام تشفير AES-256-GCM مع بقاء مفاتيح التشفير بحوزة المستخدم. ولا تغادر البصمات الحيوية الخام جهاز المستخدم المصرح به مطلقاً، مما يمنع أي تسريب مركزي غير مصرح به.",
      },
      dpoContact: {
        title: "4. التواصل مع مسؤول حماية البيانات",
        prefix:
          "للطلبات التنظيمية الرسمية أو طلبات التدقيق أو لممارسة حقوقك القانونية بموجب القانون 151 لسنة 2020 (الحق في الاطلاع والتصحيح والمحو)، تواصل مع مكتب الشؤون القانونية والامتثال عبر:",
      },
    },
    viewPrivacyLink: "عرض سياسة الخصوصية العامة",
  },
  about: {
    eyebrow: "هويتنا ورسالتنا",
    title: "توحيد البيانات الصحية. تمكين كل مريض.",
    subtitle:
      "تأسست PulseID انطلاقاً من قناعة راسخة: يجب أن يرافقك تاريخك الطبي بسلاسة وأمان وتحت سيطرتك الكاملة. نربط المستشفيات والعيادات الخاصة ومختبرات التشخيص والصيدليات في منظومة صحة رقمية موثوقة.",
    pillarsEyebrow: "الركائز الأساسية",
    pillarsTitle: "المبادئ التي تقود PulseID",
    pillars: [
      {
        num: "01",
        title: "سيادة المريض",
        description:
          "أنت تملك سجلاتك الصحية. لا يمكن لأي عيادة أو مستشفى أو جهة تجارية الاطلاع على فحوصاتك أو مشاركتها أو تحليلها دون موافقتك الحيوية الصريحة والمحددة زمنياً.",
      },
      {
        num: "02",
        title: "التوافق التشغيلي الكامل",
        description:
          "مبنية وفق معايير FHIR HL7 v4.0 لكسر الحواجز البرمجية المغلقة بين أنظمة السجلات الصحية في المستشفيات والعيادات الخاصة ومراكز التحاليل والصيدليات.",
      },
      {
        num: "03",
        title: "السلامة السريرية أولاً",
        description:
          "تنبيهات التداخلات الدوائية الآلية لحظياً، والتحقق من الوصفات الطبية المكتوبة عبر التعرف الضوئي الذكي، وسجلات الأطباء الموثقة للحد من الأخطاء الطبية القابلة للتفادي.",
      },
    ],
    ctaTitle: "هل أنت مستعد لتجربة رعاية صحية متصلة؟",
    ctaSubtitle:
      "انضم إلى آلاف المرضى والأطباء والصيادلة الذين يطوّرون منظومة الرعاية الصحية في مصر.",
    ctaPrimary: "إنشاء حساب مجاني",
    ctaSecondary: "تواصل مع فريقنا",
  },
  spark: {
    eyebrow: "قصة النشأة",
    title: "الشرارة التي أشعلت فكرة PulseID",
    subtitle:
      "لم تولد PulseID في قاعات الاجتماعات التقليدية، بل نشأت من تجارب واقعية متكررة مع تشتت السجلات الطبية خلال الاستشارات العائلية الحرجة وزيارات المستشفيات في مصر.",
    chapters: [
      {
        label: "الفصل 01 • نقطة التحول",
        title: "عندما تُحدث الثواني فارقاً، لا ينبغي أن تضيع السجلات",
        paragraphs: [
          "شهد كل عضو في فريقنا المؤسس أحد الأقارب أو المرضى وهو يدخل قسم الطوارئ حاملاً ملفاً ضخماً من الوصفات الورقية المتجعدة وأقراص أشعة الرنين غير المتوافقة ونتائج تحاليل مفقودة، مما يضطر الأطباء للتخمين أو إعادة الفحوصات وإهدار وقت التدخل الحرج.",
        ],
      },
      {
        label: "الفصل 02 • البنية المعمارية",
        title: "جسر بين التكنولوجيا والطب السريري",
        paragraphs: [
          "أدركنا أن الرعاية الصحية لا تعاني من نقص التكنولوجيا بقدر ما تعاني من غياب التوافق التشغيلي؛ فالمستشفيات تستخدم أنظمة مغلقة تحبس البيانات داخل جدرانها، والعيادات تعتمد بطاقات ورقية، والصيدليات تفتقر للتحقق اللحظي من وصفات الأطباء.",
          "ومن خلال توحيد مهندسي البرمجيات ومعماريي البيانات والمتخصصين في التكنولوجيا الحيوية الطبية، صممنا PulseID: جواز سفر صحي قائم على انعدام المعرفة ومرتبط بالتحقق الحيوي، يكون فيه المريض هو المرجع الأساسي لمنح الموافقة.",
        ],
      },
      {
        label: "الفصل 03 • الأفق المستقبلي",
        title: "نتطلع نحو عام 2026 وما بعده",
        paragraphs: [
          "يمثل إطلاقنا المستهدف في 20 نوفمبر 2026 المرحلة الأولى للانتشار على مستوى الجمهورية في مصر، لربط مئات الصيدليات الشريكة والعيادات الخاصة وأنظمة السجلات الطبية في المستشفيات ضمن هوية صحية وطنية موثوقة.",
        ],
      },
    ],
    ctaTeam: "تعرّف على الفريق",
    ctaAwards: "استعرض الجوائز",
  },
  awards: {
    eyebrow: "الإنجازات والتكريم",
    title: "الجوائز والتقدير المؤسسي",
    subtitle:
      "اعتماد وتقدير من لجان التحكيم الطبية ومهندسي التكنولوجيا الحيوية وحاضنات الأعمال تقديراً لالتزام PulseID بتطوير تكنولوجيا الرعاية الصحية.",
    verifiedBadge: "✓ اعتماد رسمي موثق",
    items: [
      {
        year: "2026",
        title: "التأهل للنهائيات في الابتكار الصحي",
        organization: "القمة الوطنية للتكنولوجيا الصحية في مصر",
        category: "التوافق التشغيلي وسيادة البيانات",
        description:
          "تكريم لريادة معمارية الموافقة الحيوية اللامركزية الملتزمة بالكامل بالقانون رقم 151 لسنة 2020 مع إتاحة مشاركة السجلات الطبية لحظياً.",
      },
      {
        year: "2026",
        title: "أفضل رواد الصحة الرقمية",
        organization: "برنامج تسريع التكنولوجيا الصحية في الشرق الأوسط وشمال أفريقيا",
        category: "ابتكار سير العمل السريري",
        description:
          "جائزة عن شبكة التحقق الذكي من الوصفات الإلكترونية بتقنية التعرف الضوئي التي تربط الصيدليات بالعيادات المرخصة.",
      },
      {
        year: "2025",
        title: "أفضل معمارية تقنية",
        organization: "الهاكاثون الإقليمي للتحول الرقمي",
        category: "الأنظمة الطبية الحيوية والأمن",
        description:
          "المركز الأول عن جسر التحقق الحيوي القائم على انعدام المعرفة الذي يثبت هوية المريض دون تخزين الملفات الحيوية الخام على خوادم مركزية.",
      },
    ],
    ctaTitle: "هل تهتم بالتقييم السريري أو الشراكات المؤسسية؟",
    ctaSubtitle:
      "تواصل مع مكتبنا التنفيذي للحصول على الأوراق التقنية وتقارير التحقق.",
    ctaPrimary: "تواصل مع الإدارة التنفيذية",
    ctaSecondary: "عن المنصة",
  },
  contact: {
    eyebrow: "تواصل معنا",
    title: "تواصل مع PulseID",
    subtitle:
      "هل لديك استفسارات حول التكامل التقني للمنصة أو الشراكات السريرية أو بياناتك الصحية؟ نحن هنا لمساعدتك.",
    officialInboxLabel: "البريد المركزي الرسمي",
    officialInboxTitle: "الشؤون العامة والإدارية",
    officialInboxDesc:
      "لجميع الشراكات وتوثيق مقدمي الرعاية الصحية واستفسارات المستخدمين:",
    hqLabel: "المقر الرئيسي",
    hqTitle: "القاهرة، مصر",
    hqLine1: "PulseID Health Technologies S.A.E.",
    hqLine2: "مركز الابتكار بالقاهرة الكبرى، مصر",
    socialLabel: "تابع رحلتنا",
    socialFacebook: "فيسبوك • PulseID",
    socialLinkedIn: "لينكدإن • PulseID Technologies",
    socialInstagram: "إنستغرام • @pulseid.eg",
    formTitle: "أرسل لنا رسالة",
    formSubtitle:
      "أكمل البيانات أدناه وسيتواصل معك فريق العمليات السريرية لدينا في أقرب وقت.",
    successTitle: "تم استلام رسالتك!",
    successBody:
      "شكراً لك، {name}. لقد استلمنا رسالتك وأرسلنا تأكيداً إلى {email}.",
    fallbackName: "عزيزنا المستخدم",
    fallbackEmail: "بريدك الإلكتروني",
    sendAnother: "إرسال استفسار آخر",
    fullNameLabel: "الاسم الكامل *",
    fullNamePlaceholder: "مثال: د. عمر / أحمد حسن",
    emailLabel: "البريد الإلكتروني *",
    emailPlaceholder: "yourname@domain.com",
    roleLabel: "صفتك / دورك",
    roles: {
      patient: "مريض",
      doctor: "طبيب / عيادة",
      pharmacist: "صيدلي",
      hospital: "مستشفى / شريك مختبرات",
      investor: "مستثمر / إعلام",
    },
    subjectLabel: "الموضوع *",
    subjectPlaceholder: "سبب التواصل",
    messageLabel: "الرسالة *",
    messagePlaceholder: "يرجى مشاركة تفاصيل استفسارك...",
    submitButton: "إرسال الرسالة إلى {email}",
  },
};
