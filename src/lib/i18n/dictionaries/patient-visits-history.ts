export const patientVisitsHistoryEn = {
  vh_prescription_date: "PRESCRIPTION DATE",
  vh_recorded_by_doctor: "Recorded by {doctor}",
  vh_view_medication_details: "View medication record",
  vh_continued: "continued",
  vh_prescribed: "prescribed",
  vh_500mg_tablet: "500 mg tablet",
  vh_50000iu_capsule: "50,000 IU capsule",
  vh_100mcg_inhaler: "100 mcg inhaler",
  vh_metformin_instructions:
    "Take one 500 mg tablet by mouth with breakfast and one with dinner. Continue as recorded by your doctor; bring your glucose log to the next review.",
  vh_cholecalciferol_instructions:
    "Take one 50,000 IU capsule by mouth once weekly with a main meal for 8 weeks through 16 Dec 2026. Repeat vitamin D assessment at follow-up as advised.",
  vh_ventolin_instructions:
    "Inhale 2 puffs by mouth as needed for wheezing or shortness of breath, or prior to heavy exertion. Seek medical care if breathing symptoms persist.",
  vh_no_consultations_yet: "No recorded consultations with this doctor yet.",
  vh_permission_details_title: "Permission Details",
  vh_permission_details_subtitle:
    "Review the exact access level, record scope, and timeline for this request.",
  vh_permission_level_label: "PERMISSION LEVEL",
  vh_request_id_label: "REQUEST ID",
  vh_decision_date_label: "DECISION DATE",
  vh_requested_date_label: "REQUESTED DATE",
  vh_expiry_date_label: "ACCESS EXPIRATION",
  vh_view_only_capability:
    "Read-only — clinician can view approved categories without modifying records.",
  vh_edit_capability:
    "View & Edit — clinician requested permission to view and update approved categories.",
  vh_included_categories_approved: "Approved Record Categories",
  vh_included_categories_requested: "Requested Record Categories",
  vh_records_count_unit: "{count} records",
  vh_record_count_single: "{count} record",
  vh_reason_for_visit_title: "Reason for Visit",
  vh_reason_for_visit_subtitle:
    "Clinical context and request note submitted by {doctor}.",
  vh_doctors_request_note: "DOCTOR'S REQUEST NOTE",
  vh_reason_for_visit_card_hint: "View reason",
  vh_view_visit_history: "View visit history",
  vh_request_decision_summary: "DECISION SUMMARY",
  vh_loading_live_details: "Checking latest request details...",
} as const;

export const patientVisitsHistoryAr: {
  [K in keyof typeof patientVisitsHistoryEn]: string;
} = {
  vh_prescription_date: "تاريخ الوصفة",
  vh_recorded_by_doctor: "سُجّل بواسطة {doctor}",
  vh_view_medication_details: "عرض سجل الدواء",
  vh_continued: "مستمر",
  vh_prescribed: "موصوف",
  vh_500mg_tablet: "قرص 500 ملغ",
  vh_50000iu_capsule: "كبسولة 50,000 وحدة دولية",
  vh_100mcg_inhaler: "بخاخ 100 ميكروغرام",
  vh_metformin_instructions:
    "تناول قرصًا واحدًا بتركيز 500 ملغ عن طريق الفم مع وجبة الإفطار وقرصًا واحدًا مع وجبة العشاء. استمر حسب توجيهات طبيبك المسجلة، وأحضر سجل قياسات السكر في المراجعة القادمة.",
  vh_cholecalciferol_instructions:
    "تناول كبسولة واحدة بتركيز 50,000 وحدة دولية عن طريق الفم مرة واحدة أسبوعيًا مع الوجبة الرئيسية لمدة 8 أسابيع حتى 16 ديسمبر 2026. أعد فحص فيتامين د عند المتابعة حسب التوجيهات.",
  vh_ventolin_instructions:
    "استنشق بخّتين عن طريق الفم عند الحاجة في حال الصفير أو ضيق التنفس أو قبل المجهود البدني الشديد. راجع الطبيب إذا استمرت أعراض التنفس.",
  vh_no_consultations_yet: "لا توجد استشارات طبية مسجلة مع هذا الطبيب حتى الآن.",
  vh_permission_details_title: "تفاصيل صلاحية الوصول",
  vh_permission_details_subtitle:
    "راجع مستوى الصلاحية ونطاق السجلات والجدول الزمني لهذا الطلب.",
  vh_permission_level_label: "مستوى الصلاحية",
  vh_request_id_label: "رقم الطلب",
  vh_decision_date_label: "تاريخ القرار",
  vh_requested_date_label: "تاريخ الطلب",
  vh_expiry_date_label: "انتهاء الصلاحية",
  vh_view_only_capability:
    "قراءة فقط — يمكن للطبيب عرض الفئات المعتمدة دون تعديل السجلات.",
  vh_edit_capability:
    "عرض وتعديل — طلب الطبيب صلاحية عرض وتحديث الفئات المعتمدة.",
  vh_included_categories_approved: "فئات السجلات المعتمدة",
  vh_included_categories_requested: "فئات السجلات المطلوبة",
  vh_records_count_unit: "{count} سجلات",
  vh_record_count_single: "سجل واحد ({count})",
  vh_reason_for_visit_title: "سبب الزيارة",
  vh_reason_for_visit_subtitle:
    "السياق السريري وملاحظة طلب الوصول المقدمة من {doctor}.",
  vh_doctors_request_note: "ملاحظة طلب الطبيب",
  vh_reason_for_visit_card_hint: "عرض السبب",
  vh_view_visit_history: "عرض سجل الزيارات",
  vh_request_decision_summary: "ملخص القرار",
  vh_loading_live_details: "جارٍ التحقق من أحدث تفاصيل الطلب...",
};
