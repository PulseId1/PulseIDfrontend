export const patientProfileDeleteEn = {
  "Account Settings": "Account Settings",
  "Delete Account": "Delete Account",
  "Deleting your account is permanent and will remove your profile, verification history, and access to PulseID.":
    "Deleting your account is permanent and will remove your profile, verification history, and access to PulseID.",
  "Permanently delete your patient account?":
    "Permanently delete your patient account?",
  "Deleting your account will remove your profile, verification history, and access to PulseID.":
    "Deleting your account will remove your profile, verification history, and access to PulseID.",
  "This action is permanent and cannot be undone.":
    "This action is permanent and cannot be undone.",
  "Confirm Delete": "Confirm Delete",
  "Deleting...": "Deleting...",
  "Authenticated patient ID is required to delete your account.":
    "Authenticated patient ID is required to delete your account.",
  "Unable to delete your patient account right now. Please try again.":
    "Unable to delete your patient account right now. Please try again.",
} as const;

export const patientProfileDeleteAr: {
  [K in keyof typeof patientProfileDeleteEn]: string;
} = {
  "Account Settings": "إعدادات الحساب",
  "Delete Account": "حذف الحساب",
  "Deleting your account is permanent and will remove your profile, verification history, and access to PulseID.":
    "حذف الحساب نهائي وسيؤدي إلى إزالة ملفك وسجل التحقق وإمكانية الوصول إلى PulseID.",
  "Permanently delete your patient account?":
    "هل تريد حذف حساب المريض نهائيًا؟",
  "Deleting your account will remove your profile, verification history, and access to PulseID.":
    "سيؤدي حذف حسابك إلى إزالة ملفك وسجل التحقق وإمكانية الوصول إلى PulseID.",
  "This action is permanent and cannot be undone.":
    "هذا الإجراء نهائي ولا يمكن التراجع عنه.",
  "Confirm Delete": "تأكيد الحذف",
  "Deleting...": "جارٍ الحذف...",
  "Authenticated patient ID is required to delete your account.":
    "معرّف المريض الموثّق مطلوب لحذف حسابك.",
  "Unable to delete your patient account right now. Please try again.":
    "تعذّر حذف حساب المريض حاليًا. يُرجى المحاولة مرة أخرى.",
};
