# PulseID — Backend Implementation & API Gap Guide (Arabic / English)

**Document ID:** `PID-IMPL-GUIDE-AR-EN-2026-11`  
**Version:** `1.0`  
**Audit Date:** `2026-11-26`  
**Target API:** `Clincs Plus API V1` (`https://pulseid-api-566271518532.europe-west1.run.app`)  
**Swagger / OpenAPI Audited:** `/swagger/v1/swagger.json` (`22` Tags, `127` Operations, `24` Schemas)  
**Frontend Codebase:** `Next.js 16.4.3` / `React 19.3.0` / `TypeScript 5.9.3` (`src/`)  
**Design Source of Truth:** Figma `F-Pulse ID (Copy - Copy)`  
**Primary Runtime Evidence:** `docs/full-audit/00`–`09_TEST_EVIDENCE.json` (`Audit_1795689928`) & `docs/backend-audit/AUTHENTICATION_AND_REGISTRATION_AUDIT.md`

---

## جدول المحتويات | Table of Contents

- [Section 1 — Quick Overview | نظرة عامة](#section-1--quick-overview--نظرة-عامة)
- [Section 2 — Critical Problems | المشاكل الحالية التي يجب إصلاحها](#section-2--critical-problems--المشاكل-الحالية-التي-يجب-إصلاحها)
- [Section 3 — Feature-by-Feature Requirements | متطلبات كل جزء من النظام](#section-3--feature-by-feature-requirements--متطلبات-كل-جزء-من-النظام)
  - [3.1 Authentication and Accounts | المصادقة والحسابات](#31-authentication-and-accounts--المصادقة-والحسابات)
  - [3.2 Patient Medical Information | المعلومات الطبية للمريض](#32-patient-medical-information--المعلومات-الطبية-للمريض)
  - [3.3 Clinical Features | الميزات السريرية](#33-clinical-features--الميزات-السريرية)
  - [3.4 Pharmacy Features | ميزات الصيدلي والصرف الدوائي](#34-pharmacy-features--ميزات-الصيدلي-والصرف-الدوائي)
  - [3.5 Requests and Permissions | طلبات الصلاحيات والموافقات](#35-requests-and-permissions--طلبات-الصلاحيات-والموافقات)
  - [3.6 Dashboards and Directories | لوحات التحكم والأدلة](#36-dashboards-and-directories--لوحات-التحكم-والأدلة)
  - [3.7 Additional Features | ميزات إضافية مطلوبة](#37-additional-features--ميزات-إضافية-مطلوبة)
- [Section 4 — Endpoint Inventory | قائمة الـ APIs الكاملة](#section-4--endpoint-inventory--قائمة-الـ-apis-الكاملة)
- [Section 5 — Database and DTO Requirements | متطلبات قاعدة البيانات والـ DTOs](#section-5--database-and-dto-requirements--متطلبات-قاعدة-البيانات-والـ-dtos)
- [Section 6 — Implementation Priority | ترتيب التنفيذ](#section-6--implementation-priority--ترتيب-التنفيذ)
- [Section 7 — Backend Developer Response Checklist | المطلوب من المطور](#section-7--backend-developer-response-checklist--المطلوب-من-المطور)

---

## Section 1 — Quick Overview | نظرة عامة

**ما هو نظام PulseID؟**  
منصة **PulseID** هي نظام صحي موحّد يربط بين ثلاثة أدوار رئيسية: **المريض (`Patient`, `TypeId = 1`)**، **الطبيب (`Doctor`, `TypeId = 2`)**، و**الصيدلي (`Pharmacist`, `TypeId = 3`)**، مع تحكم كامل للمريض في مشاركة سجلاته الطبية والموافقات (`Consent`) وفق ضوابط حماية البيانات (قانون `151/2020`).

**الهدف من هذا المستند:**  
هذا الدليل موجه مباشرةً إلى **Backend Developer** ليتمكن من فهم الوضع الفعلي لكل Endpoint وDTO في `Clincs Plus API V1` بدون الحاجة لمراجعة الـ Frontend أو شاشات Figma بنفسه: ما يعمل حاليًا، ما هو معطّل، ما يحتاج تعديل حقول، وما هو غير موجود ويحتاج إنشاء من الصفر.

> **تمييز أساسي مهم:**
> - **الميزة الموجودة لكنها معطلة (`BROKEN`):** لها Controller وEndpoint فعلي داخل Swagger، لكنها تفشل عند التشغيل (`400`, `403`, `500`), تسرب بيانات بدون `[Authorize]`, أو تكسر ربط الهوية (`userId: null`). مثال: `Registration/Registration` مع الملفات، `EmergencyContact/Create`, `DashBoard/GetDoctorsDashBoard`.
> - **الميزة غير الموجودة نهائيًا (`MISSING` / `PROPOSED — مقترح`):** لا يوجد لها أي Endpoint أو Table ظاهر في Swagger حاليًا رغم وجودها في تصميمات Figma وكود الـ Frontend. مثال: OTP, `BloodType/GetAll`, رفع الملفات وDICOM, الزيارات الطبية (`Consultations`), الصرف الجزئي للروشتة (`Dispensing`).

### Status Legend — دليل الحالات

- `WORKING` — يعمل بشكل سليم حاليًا على مستوى الوظيفة الأساسية المختبرة.
- `PARTIALLY WORKING` — يعمل لكن بشروط أو بإمكانيات محدودة أو بنقص في الحقول أو الفلاتر.
- `BROKEN` — موجود في الكود/Swagger لكنه لا يعمل بشكل صحيح في الاختبار الفعلي (`500` / `403` / خلل منطقي).
- `MISSING` — غير موجود نهائيًا ويحتاج إلى تطوير جديد.
- `NEEDS IMPROVEMENT` — موجود ويحتاج إلى توسيع حقول DTO أو تحسين أخطاء/فلاتر/صلاحيات.
- `PROPOSED — مقترح` — متطلب أو Route أو جدول مقترح بناءً على التصميمات، ويتطلب اعتمادًا قبل التنفيذ.
- `NEEDS CONFIRMATION — يحتاج تأكيد` — نقطة عمل أو منطق تجاري غير محسوم من الـ Audit ويحتاج قرارًا من مسؤول المنتج.

### Quick Status Table — ملخص الحالة الحالية لكل مجال

| Feature | Current Status | Meaning |
| :--- | :--- | :--- |
| CORS & Browser Connectivity | `BROKEN` | المتصفحات تحظر كل الطلبات لعدم وجود CORS Headers |
| Authentication Security & JWT | `BROKEN` | توجد ثغرة Backdoor (`AuthenticatUser`) وغياب `[Authorize]` وClaims ناقصة في JWT |
| Registration (`Registration/Registration`) | `PARTIALLY WORKING` | التسجيل يعمل فقط إذا لم نرسل `GenderTypeId` أو `BloodTypeId` أو ملفات |
| Login (`Users/Login`) | `PARTIALLY WORKING` | تسجيل الدخول يعمل بقيود Phone/Email غير موحدة لكن توجد مشاكل في JWT وردود الخطأ |
| Patient Profile & Updates | `BROKEN` | `Patient/getById` يعمل، لكن `Patient/Update` يمسح `userId` ليصبح `null` |
| Lookups (`Countries`, `States`, `Citys`, `BloodType`) | `BROKEN` / `MISSING` | جداول فارغة أو بها بيانات اختبار `"string"`، و`BloodType/GetAll` يرجع `404` |
| Patient Medical Information | `PARTIALLY WORKING` / `BROKEN` | 4 كيانات تعمل بدون حماية وبحقول ناقصة، و`PastMedicalHistory` و`EmergencyContact` ترجع `500` |
| Doctor Clinical Workflows (`Lab`, `Rad`, `Diag`, `Rx`) | `BROKEN` | الـ Endpoints موجودة لكن كل عمليات الإنشاء ترجع `403` للأطباء والـ DTOs ناقصة |
| Pharmacist Workflows & Dispensing | `MISSING` / `BROKEN` | `OTC/Create` يرجع `403`؛ ولا توجد لوحة تحكم أو صرف جزئي أو Join Requests |
| Access Requests & Consent | `BROKEN` / `NEEDS IMPROVEMENT` | `Requests/Create` يرجع `403`، والموافقة تتم عبر `GET` بدون View/Edit أو Categories |
| File Upload & DICOM Storage | `BROKEN` / `MISSING` | رفع ملفات التسجيل يرجع `500` ولا يوجد أي نظام لرفع/تحميل التقارير وملفات DICOM |
| OTP, Visits, AI, OCR, Share Links, Contact, Newsletter | `MISSING` | غير موجودة نهائيًا في Swagger وتحتاج إلى تطوير جديد (`PROPOSED — مقترح`) |

---

## Section 2 — Critical Problems | المشاكل الحالية التي يجب إصلاحها

كل مشكلة في هذا القسم مثبتة باختبارات تشغيل فعلية على الـ API المنشور (`Audit_1795689928` و`AUTHENTICATION_AND_REGISTRATION_AUDIT.md`). تم فصل كل مشكلة في صف مستقل لعدم خلط الأسباب ببعضها.

| Item | Endpoint | Current Behavior | Expected Behavior | Required Action | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. غياب إعدادات CORS بالكامل** | All Endpoints (`OPTIONS`, `POST`, `GET`) | عند إرسال طلب `OPTIONS` أو طلب متصفح من `localhost:3000` أو `pulseideg.com` أو Cloud Run يرجع `Access-Control-Allow-Origin` بقيمة `null`، وترد بعض الـ Endpoints بـ `415` أو `400`. | استجابة `200`/`204` لطلبات `OPTIONS` مع إرسال CORS headers (`Origin`, `Methods`, `Headers: Authorization, Content-Type, lang`) لكل الأصول المسموحة. | إعداد `AddCors` بالـ Origins المعتمدة ووضع `app.UseCors(...)` **قبل** `UseRouting` و`UseAuthentication`. | `P0` |
| **2. ثغرة تسجيل دخول بدون كلمة مرور (Auth Bypass)** | `POST /api/Patient/AuthenticatUser` | يرد بـ `HTTP 200` ويصدر Admin JWT صالح (`unique_name: "Admin"`, `Type: "3"`, `iss: "http://www.Dolf.com"`) حتى مع إرسال بيانات خاطئة تمامًا أو بدون أي Authorization. | عدم السماح لأي مستخدم بالحصول على Token بدون تحقق حقيقي، وحذف أي Endpoint تجريبي/خطير. | **حذف** `/api/Patient/AuthenticatUser` فورًا من الكود والـ Swagger. | `P0` |
| **3. إتاحة قراءة كل بيانات المرضى والأطباء بدون توثيق** | All `16` read routes (`Patient/GetAll`, `Doctor/GetAll`, `DashBoard/GetPatients`, `Prescription/GetAll`, `Requests/GetAll`, إلخ) | كل الـ Endpoints المقروءة ترجع `HTTP 200` مع البيانات الكاملة سواء بدون Header `Authorization` أو مع `Bearer INVALID_JWT_TOKEN`. | رفض أي طلب بدون Token صالح بـ `401 Unauthorized`، وقصر القراءة على صاحب البيانات أو المصرح له بـ Consent سارٍ. | تفعيل `[Authorize]` كـ Default Policy وحماية كل Controllers وفحص ملكية البيانات (IDOR/BOLA). | `P0` |
| **4. إتاحة إنشاء سجلات طبية بدون تسجيل دخول** | `POST /api/v1/AllergyMenu/Create`, `ChronicDiseases/Create`, `CurrentMedications/Create`, `PreviousSurgicalProcedures/Create` | تقبل إضافة بيانات لأي `patientId` وترجع `HTTP 200` بدون إرسال أي JWT. | منع أي `POST`/`Update`/`delete` بدون Token صالح (`401`)، والتحقق أن المعدّل هو المريض نفسه أو طبيب يملك صلاحية `Edit` فعّالة. | إضافة `[Authorize]` والتحقق من `patientId` مع الـ Claims وصلاحية الموافقة. | `P0` |
| **5. تسريب كلمة المرور (Password Exposure) في الردود** | `POST /api/v1/Registration/Registration`, `GET /api/v1/Patient/GetAll`, `GET /api/v1/Doctor/GetAll` | يعرض حقل `password` بقيمة غير فارغة (Plaintext في التسجيل، وقيم غير null في `GetAll` على `24` سجلًا). | عدم إرجاع حقل `password` نهائيًا في أي API Response، وتخزينه كـ Hash آمن فقط. | إزالة/تصفير `password` من كل Response DTOs والتأكد من استخدام ASP.NET Identity Hashing (`PBKDF2`/`BCrypt`). | `P0` |
| **6. نقص Claims أساسية داخل JWT الصادر من `Users/Login`** | `POST /api/v1/Users/Login` | الـ JWT يحوي Claims مخصصة (`UserId`, `TypeId`, `Email`, `UserName`, `exp`) ويفتقد `sub` / `NameIdentifier` و`role` / `ClaimTypes.Role` و`iss` و`aud` (بخلاف الـ issuer القديم). | JWT قياسي يحتوي على `sub`, `role` (`Patient`/`Doctor`/`Pharmacist`), `TypeId`, `iss`, `aud`, `exp` لتعمل سياسات `[Authorize]` بشكل موحد. | توحيد توليد الـ JWT في `Users/Login` وإضافة Claims الدور والمعرّف القياسية. | `P0` |
| **7. تناقض حقول `Users/Login` وإرجاع قيم `null` و`400` خاطئة** | `POST /api/v1/Users/Login` | يرفض الطلب بدون `loginType`؛ يقبل Phone فقط عند `loginType=1` وEmail فقط عند `loginType=2/3`؛ يرجع `email: null` و`userName: null` في الرد؛ ويرد بـ `HTTP 400 { code: 404 }` عند خطأ كلمة المرور. | دعم Phone أو Email بوضوح (أو توحيد السياسة وتوثيقها)، إرجاع بيانات المستخدم غير فارغة، وإرجاع `HTTP 401` عند فشل بيانات الدخول. | تحديث منطق البحث في `Login` وتعبئة `email`/`userName`/`verificationStatus` في الرد وإرجاع `401` للاعتماد الخاطئ. | `P0` |
| **8. تعطل التسجيل (`500`) عند إرسال `GenderTypeId` أو `BloodTypeId`** | `POST /api/v1/Registration/Registration` | إرسال `GenderTypeId=1` أو `BloodTypeId=1` يؤدي لـ `HTTP 500 Internal Server Error` بدون رسالة (يرجح كسر FK بسبب جداول Lookup غير مهيأة أو Null Reference). | قبول قيم `GenderTypeId` و`BloodTypeId` الصالحة وحفظها بنجاح، وإرجاع `400 Validation Error` إذا كانت القيمة غير موجودة. | ملء جداول `GenderType` و`BloodType` ببيانات حقيقية ومراجعة ربط الـ Foreign Keys في Registration. | `P0` |
| **9. قبول تكرار التسجيل بنفس البيانات (`200` بدل `409`)** | `POST /api/v1/Registration/Registration` | التسجيل مرة أخرى بنفس البريد الإلكتروني أو الموبايل أو الرقم القومي يرجع `HTTP 200` مع `userId: null` و`birthDate: "0001-01-01"`. | منع التكرار وإرجاع `HTTP 409 Conflict` يوضح الحقل المكرر (`Email`, `Phone`, `NationalId`). | إضافة فحص Uniqueness قبل الحفظ مع إرجاع `409` ورسالة خطأ واضحة. | `P1` |
| **10. فشل التسجيل (`500`) عند رفع ملفات التحقق** | `POST /api/v1/Registration/Registration` | رفع ملفات `MedicalLicense` أو `ProfessionalID` بصيغة PDF ضمن `multipart/form-data` للأطباء/الصيادلة يكسر الخادم ويرجع `HTTP 500`. | حفظ ملفات الترخيص والكارنيه بأمان في Cloud Storage أو مسار آمن، وإرجاع `medicalLicenseNamePath` و`professionalIDNamePath`. | إصلاح معالجة `IFormFile` لتعمل على بيئة Cloud Run بدون الاعتماد على مسار غير قابل للكتابة أو مفقود. | `P0` |
| **11. طلب `Id` يدوي وفصل الهوية في `Patient/Create` و`Doctor/Create`** | `POST /api/v1/Patient/Create`, `POST /api/v1/Doctor/Create` | يرجعان `HTTP 400` (`"The Id field is required"`) إذا لم يولّد الـ Frontend الـ `Id` بنفسه، وعند النجاح لا يتم ربط `userId` بحساب الدخول كما يفعل `Registration`. | توليد `GUID` داخل الـ Backend تلقائيًا أو توحيد التسجيل العام تحت `Registration` وإغلاق هذين المسارين للـ Admin فقط. | توليد الـ `Id` تلقائيًا في الخادم أو قصر `/Create` على Admin وتوجيه التسجيل عبر `Registration`. | `P0` |
| **12. تحديث البروفايل يمسح `userId` ويخرب Schema التحديث** | `POST /api/v1/Patient/Update`, `POST /api/v1/Doctor/Update` | تنفيذ Update يرجع `userId: null` ويفقد ربط الحساب المسجل، كما أن `UserAddUpdateDoctorDTO` يعرف ملفات `binary` داخل `application/json`. | الحفاظ على `userId` وكلمة المرور دون تغيير أثناء التعديل، وفصل رفع الملفات عن طلب الـ JSON أو استخدام `multipart/form-data`. | تعديل AutoMapper / EF Core لعدم الكتابة فوق `userId` وتنظيف `UserAddUpdateDoctorDTO`. | `P0` |
| **13. تعطل `PastMedicalHistory/Create` بـ `HTTP 500`** | `POST /api/v1/PastMedicalHistory/Create` | يرجع `HTTP 500` في كل الحالات (سواء بـ Token أو بدونه)؛ والـ DTO يستخدم `userId` بينما الفلتر يطلب `Filter.PatientId`. | نجاح الإنشاء والربط عبر `patientId` أو دمج الكيان بالكامل داخل `MedicalHistory` المحسّن. | فحص الاستثناء وإصلاح الـ FK وتوحيد `PastMedicalHistory` مع `MedicalHistory`. | `P0` |
| **14. تعطل `EmergencyContact/Create` بـ `HTTP 500`** | `POST /api/v1/EmergencyContact/Create` | يرجع `HTTP 500` عند إرسال payload صحيح بمصادقة المريض؛ والـ DTO به خطأ إملائي `relationShip`. | حفظ جهة الاتصال للمريض بنجاح (`200`) مع التحقق من ملكية الحساب. | إصلاح الخلل في Handler/DB لـ `EmergencyContact/Create` وتصحيح `relationship`. | `P0` |
| **15. تعطل `GetDoctorsDashBoard` بـ `HTTP 500` وعودة `null`** | `GET /api/v1/DashBoard/GetDoctorsDashBoard`, وباقي `DashBoard/*` | `GetDoctorsDashBoard` يرجع `500` للطبيب الجديد؛ وباقي endpoints اللوحة ترجع `{ code: 200, data: null }` حتى مع وجود سجلات مريض. | إرجاع إحصائيات صحيحة (أصفار وقوائم فارغة `[]` عند عدم وجود بيانات) وليس `500` أو `null`. | معالجة القوائم الفارغة وحساب الإحصائيات بأمان لكل من لوحة الطبيب وتفاصيل المريض. | `P0` |
| **16. تعطل الترتيب (`OrderByValue: []`) بـ `HTTP 500`** | `GET /api/v1/*/GetAll` | إرسال مصفوفة فارغة في `OrderByValue` يسبب خطأ `HTTP 500` في EF Core Dynamic LINQ. | تجاهل الترتيب أو تطبيق الترتيب الافتراضي (`Id desc`) عند غياب قيمة صالحة. | فحص `OrderByValue` قبل التنفيذ واستبداله بـ `sortBy` و`sortDir` من whitelist آمنة. | `P0` |
| **17. تجاهل الفلاتر وتسريب بيانات عبر المرضى وتصفير الـ Pagination** | `Filter.PatientId`, `Filter.StateId`, `Filter.CountryId`, `Patient/GetAll`, `Doctor/GetAll` | عند تمرير `Filter.PatientId` يرجع كل المرضى بدون فلترة وتعود قيم `pageNumber: 0, pageSize: 0`؛ و`Patient/GetAll` و`Doctor/GetAll` يرجعان نفس الـ `24` مستخدم بدون عزل `TypeId`. | تطبيق شروط `.Where(...)` قبل العدّ والـ Pagination، عزل `TypeId=1` عن `TypeId=2`، وإرجاع `pageNumber >= 1` و`pageSize >= 1`. | إصلاح فلاتر Repository لكل الكيانات وإلزام الفلترة على مستوى الاستعلام والـ Token. | `P1` |
| **18. حظر الأطباء والصيادلة (`403`) في كل العمليات السريرية** | `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`, `OTC`, `Requests` (`Create`) | حسابات Doctor (`TypeId=2`) وPharmacist (`TypeId=3`) المسجلة والموثقة عبر `Users/Login` تتلقى `403 Forbidden` على كل عمليات `Create`. | السماح للأطباء والصيادلة المعتمدين بإنشاء السجلات والطلبات الخاصة بأدوارهم ضمن نطاق موافقة المريض. | مراجعة تطابق JWT Claims مع `[Authorize(Roles = ...)]` أو آلية تفعيل الحساب بعد التحقق (KYC) وإرجاع سبب واضح عند الحظر. | `P1` |
| **19. نقص وتلف بيانات الـ Lookups الأساسية** | `Countries`, `States`, `Citys`, `RequestsStatusType`, `BloodType/GetAll` (`404`) | `Countries` و`RequestsStatusType` فارغتان (`0`)؛ `States` و`Citys` بهما صف `"string"` و`stateId: 0`؛ `lang` لا يغير اللغة؛ و`BloodType/GetAll` يرجع `404`. | قوائم كاملة ومربوطة: مصر + 27 محافظة + المدن المرتبطة + حالات الطلب (`1..5`) + فصائل الدم (`1..8`) + النوع (`1..2`). | تنظيف الصفوف التجريبية `"string"`، إضافة Endpoint `BloodType` و`GenderType`، وتعبئة البيانات المرجعية وتفعيل `lang`. | `P1` |
| **20. تعديل حالة الطلب عبر `HTTP GET` وردود `404`/Delete غير قياسية** | `GET /DashBoard/PatientsRequetsApprove`, `getById`, `delete` | قبول/رفض الطلب يتم بـ `HTTP GET` وبدون فحص أن المنفذ هو المريض؛ `getById` لعنصر محذوف يرجع `200 { data: null }`؛ و`delete` يرجع `"Sucsess"` خطأ إملائيًا. | تحويل الموافقة/الرفض/الإلغاء لـ `POST` مقتصر على المريض؛ إرجاع `404 Not Found` للعناصر غير الموجودة؛ وتوحيد استجابة الحذف. | استبدال `GET PatientsRequetsApprove` بـ `POST` آمنة، وإرجاع `404` وتعديل نص الحذف إلى JSON موحد. | `P1` |

### الشرح التفصيلي بالعربية لأهم المجموعات في القسم 2

- **أ. الأمان وCORS (`Items 1–5`):**
  1. **ماذا يحدث حاليًا؟** لا يمكن للـ Frontend الاتصال بالخادم من المتصفح بسبب غياب CORS، كما أن أي شخص على الإنترنت يستطيع قراءة بيانات `24` حسابًا طبيًا وكلمات مرورها عبر `GetAll` أو الحصول على Admin Token عبر `AuthenticatUser`.
  2. **لماذا يمثل مشكلة؟** يوقف العمل على الـ Frontend تمامًا ويشكل ثغرة أمنية خطيرة تنتهك سرية البيانات الطبية وقانون `151/2020`.
  3. **ما المطلوب من الـ Backend Developer؟** وضع `UseCors` في أول الـ Pipeline، حذف `AuthenticatUser`، فرض `[Authorize]` على كل المسارات المحمية، ومنع إرجاع `password` نهائيًا.

- **ب. التوثيق، التسجيل وتحديث البروفايل (`Items 6–12`):**
  1. **ماذا يحدث حاليًا؟** `Users/Login` لا يضع Claims الدور القياسية في الـ Token ولا يعيد `email`/`userName` ويرجع `400` بدل `401`. والتسجيل يتعطل `500` مع الملفات و`GenderTypeId`/`BloodTypeId` ويسمح بالتكرار `200`. والتحديث يمسح `userId`.
  2. **لماذا يمثل مشكلة؟** يتعطل دخول الأطباء والصيادلة، لا يمكن تسجيل مستخدم مكتمل البيانات أو رفع رخصته، وأي تعديل على الملف الشخصي يعطل ربط المستخدم بهويته.
  3. **ما المطلوب من الـ Backend Developer؟** إصلاح Claims الـ JWT وحالات `401`/`409`، تجهيز تخزين آمن لملفات التسجيل، ربط FKs الجنس وفصيلة الدم، وحفظ `userId` عند التعديل.

- **ج. الأعطال المباشرة، الفلاتر، و`403` (`Items 13–20`):**
  1. **ماذا يحدث حاليًا؟** إضافات `PastMedicalHistory` و`EmergencyContact` وطلب `GetDoctorsDashBoard` وقائمة فارغة في `OrderByValue` تسبب `500`. فلاتر `PatientId` و`StateId` لا تفلت البيانات، والأطباء/الصيادلة يتلقون `403` على الإضافة.
  2. **لماذا يمثل مشكلة؟** كل شاشات الطبيب والصيدلي ومعلومات الطوارئ والتاريخ المرضي وموافقات المرضى غير قابلة للاستخدام الفعلي.
  3. **ما المطلوب من الـ Backend Developer؟** إصلاح كل أخطاء الـ `500` والـ `403`، تفعيل الفلترة والـ Pagination (`1`-based)، تعبئة الـ Lookups، واستبدال `GET PatientsRequetsApprove` بـ `POST`.

---

## Section 3 — Feature-by-Feature Requirements | متطلبات كل جزء من النظام

تم تقسيم هذا القسم إلى وحدات متكاملة تغطي كل أجزاء التطبيق (الموجودة والناقصة)، مع مقارنة دقيقة بين الـ DTO الحالي في Swagger ومتطلبات التصميم (`Figma` + `Frontend`).

---

### 3.1 Authentication and Accounts | المصادقة والحسابات

#### 3.1.1 Registration | تسجيل حساب جديد (Patient, Doctor, Pharmacist)

**A. Current Status — الحالة الحالية**  
`PARTIALLY WORKING`: المسار `POST /api/v1/Registration/Registration` ينشئ الحسابات للأدوار الثلاثة (`TypeId = 1, 2, 3`) **فقط** عند إغفال الملفات الثنائية وحقلي الجنس وفصيلة الدم. بينما المساران `/api/v1/Patient/Create` و`/api/v1/Doctor/Create` يفشلان بـ `400` دون إرسال `Id` يدويًا ولا يربطان الهوية.

**B. Existing Endpoints — الـ Endpoints الموجودة**

| Method | Endpoint | Current Result | Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/Registration/Registration` | `200` (بدون ملفات/FKs) / `500` (مع ملفات أو `GenderTypeId`/`BloodTypeId`) | يرجع `password` plaintext و`userId: null` وقت التسجيل؛ يسمح بالتكرار `200`. |
| `POST` | `/api/v1/Patient/Create` | `400` بدون `Id` | يفصل الحساب عن ASP.NET Identity (`userId: null`). |
| `POST` | `/api/v1/Doctor/Create` | `400` بدون `Id` / `500` مع الملفات | يُستخدم لـ `TypeId=2` و`3`؛ يفتقد `CountryId` ويطلب `Id` يدويًا. |

**C. Current Fields — الحقول الموجودة حاليًا**

| Field | Current Availability | Explanation |
| :--- | :--- | :--- |
| `NameAr`, `NameEn` | Existing (Required in `Registration`) | الاسم بالعربية والإنجليزية (ملاحظة: نموذج الـ UI حاليًا يجمع Full Name واحدًا فقط). |
| `BirthDate`, `NationalId`, `Address`, `Phone`, `Email`, `UserName`, `Password` | Existing | بيانات الهوية الأساسية؛ الرقم القومي والموبايل يجب فرض تفردهم ومنع التكرار. |
| `TypeId` | Existing (`1`=Patient, `2`=Doctor, `3`=Pharmacist) | يحدد دور الحساب، لكن يجب منع الصيدلي من تلويث جدول الأطباء. |
| `GenderTypeId`, `BloodTypeId` | Existing — **CRASHES `500`** | الجداول المرجعية غير محمّلة أو الـ FK ينكسر. |
| `CountryId`, `CityId`, `StateId` | Existing in `Registration` (`Doctor/Create` يفتقد `CountryId`) | مربوطة بجداول Lookup غير مكتملة. |
| `MedicalLicense`, `ProfessionalID` (`IFormFile`) | Existing — **CRASHES `500`** | تنكسر عند رفع PDF على Cloud Run. |
| `License` | Existing in `Doctor/Create` ONLY | رقم ترخيص النقابة؛ **غير موجود في `Registration/Registration`**. |

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `license` (in `Registration`) | `string` | Yes (Doctor & Pharmacist) | رقم ترخيص مزاولة المهنة / قيد النقابة. |
| `specialty` | `string` | Yes (Doctor) | التخصص الطبي (مثل Cardiology / Endocrinology) الظاهر في التسجيل وبروفايل الطبيب. |
| `hospitalAffiliation` | `string` | Optional (Doctor) | اسم المستشفى أو العيادة الرئيسية للطبيب. |
| `pharmacyName` | `string` | Yes (Pharmacist) | اسم الصيدلية المرتبط بها الصيدلي (من Figma `ProfessionalInfoCard`). |
| `pharmacyType` | `string` | Optional (Pharmacist) | نوع الصيدلية (مستشفى / مجتمعية). |
| `registrationId` / `pharmacyAddress` | `string` | Optional (Pharmacist) | رقم تسجيل المنشأة الصيدلانية وعنوان الصيدلية. |
| `otpVerificationToken` | `string` | Conditional (`PROPOSED — مقترح`) | توكن تأكيد إثبات ملكية الموبايل عبر OTP قبل إتمام التسجيل. |
| `agreedToTerms` | `boolean` | Yes | توثيق موافقة المستخدم على الشروط والخصوصية (قانون `151/2020`). |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] إصلاح `500` عند إرسال `GenderTypeId` و`BloodTypeId` ورفع ملفات `MedicalLicense`/`ProfessionalID`.
- [ ] عدم إرجاع `password` في استجابة التسجيل وإرجاع `userId` الحقيقي فور الإنشاء.
- [ ] رفض التكرار (`Email`, `Phone`, `NationalId`, `UserName`) بـ `HTTP 409 Conflict`.
- [ ] إضافة حقول `license`, `specialty`, `hospitalAffiliation` وحقول الصيدلي (`pharmacyName`, إلخ) لعقد التسجيل، وتخفيف اشتراط `NameAr` الإلزامي إذا كان الحقل الوحيد المدخل من الـ Frontend هو `nameEn` (أو اشتقاقه).
- [ ] توليد الـ `Id` تلقائيًا في السيرفر وتوجيه التسجيل لمسار واحد موحد أو مسارات منفصلة لكل دور.

**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/Auth/CheckAvailability` | التحقق من توفر رقم الموبايل/الإيميل/الرقم القومي قبل الانتقال لخطوة OTP | `PROPOSED — مقترح` |
| `POST` | `/api/v1/Auth/Register/Pharmacist` *(أو دعم `Registration` مكتمل لـ `TypeId=3`)* | فصل تسجيل الصيدلي بحقوله الخاصة عن الطبيب | `PROPOSED — مقترح` |

**G. Questions / Decisions — نقاط تحتاج تأكيد**
- `NEEDS CONFIRMATION — يحتاج تأكيد`: هل يفضل الإبقاء على `POST /api/v1/Registration/Registration` موحدًا لكل الأدوار بعد إضافة الحقول المفقودة، أم تقسيمه إلى 3 مسارات صريحة (`/Register/Patient`, `/Register/Doctor`, `/Register/Pharmacist`)؟
- `NEEDS CONFIRMATION — يحتاج تأكيد`: هل سيتم إضافة حقل الاسم العربي في واجهة التسجيل بالـ Frontend أم يكتفي الباك إند بجعل `NameAr` اختياريًا؟

---

#### 3.1.2 Login | تسجيل الدخول

**A. Current Status — الحالة الحالية**  
`PARTIALLY WORKING`: `POST /api/v1/Users/Login` يتحقق من كلمة المرور ويرجع `HS256 JWT`، لكن به قصور في مطابقة نوع المعرّف، Claims التوكن، وحالات الخطأ.

**B. Existing Endpoints — الـ Endpoints الموجودة**

| Method | Endpoint | Current Result | Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/Users/Login` | `200` (Patient=Phone, Doc/Pharm=Email) / `400` (`user not found`) | يرجع `email: null` و`userName: null`؛ يفتقد `role` و`sub` في JWT. |
| `POST` | `/api/Users`, `/api/v1/Patient/Login`, `/api/Patient` | `200` / `400` | نسخ مكررة لنفس منطق الدخول بدون فائدة. |
| `POST` | `/api/Patient/AuthenticatUser` | `200` (Admin Token بدون تحقق!) | **ثغرة خطيرة يجب حذفها فورًا**. |

**C. Current Fields — الحقول الموجودة حاليًا**

| Field | Current Availability | Explanation |
| :--- | :--- | :--- |
| `loginType` | Existing (`int`: `1`, `2`, `3`) | مطلوب إجباريًا حاليًا؛ `1` يبحث بالموبايل و`2/3` يبحث بالإيميل فقط. |
| `userName` | Existing (`string`) | يمرر فيه الموبايل أو البريد الإلكتروني. |
| `password` | Existing (`string`) | كلمة المرور. |

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (في الـ Request / Response & JWT)**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| Response: `email`, `userName` | `string` | Yes | تعبئتهما في رد الدخول بدل رجوعهما بقيمة `null`. |
| Response: `role` | `string` | Yes | نص الدور الواضح (`"Patient" \| "Doctor" \| "Pharmacist"`) بجانب `typeId`. |
| Response: `pulseId` | `string` | Recommended (`To be confirmed`) | المعرّف المقروء (`PID-...`) الظاهر في الشاشات أو الاعتماد الرسمي على `userId`. |
| Response: `verificationStatus` | `string` | Yes (Doc/Pharm) | حالة اعتماد الطبيب/الصيدلي (`Pending \| Verified \| Rejected`) ليتمكن الـ UI من توجيهه. |
| JWT Claims: `sub`, `role`, `iss`, `aud`, `jti` | Standard JWT Claims | Yes | لتمكين Authorization Policies من قراءة الهوية والدور بشكل صحيح. |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] السماح بتسجيل الدخول عبر الموبايل **أو** الإيميل (أو `userName`) لأي دور بدون تقييد قسري إذا كان المعرّف فريدًا (أو جعل `loginType` اختياريًا/متسقًا).
- [ ] إصدار JWT كامل يحتوي على `sub`, `ClaimTypes.Role`, `TypeId`, `iss`, `aud`, `exp`.
- [ ] إرجاع `HTTP 401 Unauthorized` عند خطأ بيانات الدخول بدل `HTTP 400 { code: 404 }`.
- [ ] تعبئة `email`, `userName`, و`verificationStatus` داخل `data` في الرد، وعدم إرجاع `password`.
- [ ] حذف `AuthenticatUser` وتقاعد النسخ المكررة (`/api/Users`, `/api/Patient`, `/api/v1/Patient/Login`).

**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**  
لا توجد Endpoints دخول جديدة مطلوبة بجانب `POST /api/v1/Users/Login` (عدا تحديث Token/Logout إن تقرر استخدام Refresh Tokens: `NEEDS CONFIRMATION — يحتاج تأكيد`).

**G. Questions / Decisions — نقاط تحتاج تأكيد**
- `NEEDS CONFIRMATION — يحتاج تأكيد`: هل سيُسمح للمريض بالدخول بالإيميل والطبيب بالموبايل، أم سيبقى الموبايل للمريض والإيميل للمهنيين مع تحسين رسالة الخطأ فقط؟ (تصميم Figma يدعم تبويب Phone وEmail).

---

#### 3.1.3 OTP Verification | التحقق عبر رمز الموبايل (OTP)

**A. Current Status — الحالة الحالية**  
`MISSING`: لا يوجد أي Endpoint في Swagger لإرسال أو تأكيد SMS OTP. شاشة `OtpVerification.tsx` في الـ Frontend تقبل أي 4 أرقام محليًا كمحاكاة مؤقتة (`DEMO_OTP`).

**B. Existing Endpoints:** لا يوجد (`None`).  
**C. Current Fields:** لا يوجد (`None`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (`PROPOSED — مقترح`)**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `phone` | `string` | Yes | رقم الهاتف المصري المستهدف للتحقق (`010/011/012/015`). |
| `code` (Verify) | `string` | Yes | رمز مكون من `4` إلى `6` أرقام يُدخله المستخدم (الواجهة مصممة لـ `4` خانات). |
| `purpose` | `string` (`enum`) | Yes | سبب الطلب (`register` أو `reset_password`). |
| `verificationToken` (Response) | `string` | Yes (On Verify Success) | توكن مؤقت مُوقع يثبت إتمام OTP ويُمرر أثناء خطوة التسجيل. |
| `resendCooldownSeconds` (Response) | `integer` | Optional | مدة الانتظار قبل إعادة الإرسال (مطابق لعداد `50s` في Figma). |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] تكامل مزود SMS (أو Sandbox Code محكوم لبيئة Staging).
- [ ] فرض صلاحية مؤقتة للكود (3–5 دقائق) وحد أقصى للمحاولات وإعادة الإرسال (`Rate Limiting`).

**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/Auth/Otp/Send` | إرسال (أو إعادة إرسال) رمز التحقق للموبايل مع Rate Limit `50s` | `PROPOSED — مقترح` |
| `POST` | `/api/v1/Auth/Otp/Verify` | التحقق من الرمز وإصدار `verificationToken` صالح لإكمال التسجيل | `PROPOSED — مقترح` |

**G. Questions / Decisions — نقاط تحتاج تأكيد**
- `NEEDS CONFIRMATION — يحتاج تأكيد`: ما مزود SMS المعتمد للإنتاج وما طول الرمز النهائي (4 أرقام كما في Figma أم 6 أرقام)؟

---

#### 3.1.4 Password Recovery | استعادة كلمة المرور

**A. Current Status — الحالة الحالية**  
`MISSING`: لا توجد أي Endpoints لطلب نسيان كلمة المرور أو إعادة تعيينها في `Clincs Plus API V1`.

**B. Existing Endpoints:** لا يوجد (`None`).  
**C. Current Fields:** لا يوجد (`None`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (`PROPOSED — مقترح`)**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `identifier` (`phone` or `email`) | `string` | Yes | تحديد الحساب المطلوب استعادة كلمة المرور له. |
| `resetToken` / `otpCode` | `string` | Yes | إثبات ملكية الحساب عبر OTP أو رابط البريد. |
| `newPassword` | `string` | Yes | كلمة المرور الجديدة بعد التحقق. |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] إنشاء مسار آمن لإعادة تعيين كلمة المرور مع التحقق عبر OTP أو Token صالح لمرة واحدة.

**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/Auth/Password/Forgot` | بدء استعادة كلمة المرور وإرسال رمز التحقق | `PROPOSED — مقترح` |
| `POST` | `/api/v1/Auth/Password/Reset` | تعيين كلمة المرور الجديدة بعد التحقق | `PROPOSED — مقترح` |

**G. Questions / Decisions — نقاط تحتاج تأكيد**
- `NEEDS CONFIRMATION — يحتاج تأكيد`: هل استعادة كلمة المرور ستتم عبر SMS OTP أم عبر Email أم كليهما؟

---

#### 3.1.5 Patient Profile | الملف الشخصي للمريض

**A. Current Status — الحالة الحالية**  
`BROKEN` / `PARTIALLY WORKING`: القراءة عبر `Patient/getById` تعمل (`200`), لكن التحديث عبر `Patient/Update` يمحو `userId` ليصبح `null`، و`GET /api/v1/BloodType/GetAll` غير موجود (`404`)، مما يعلق شاشة إكمال البروفايل للمرضى الجدد.

**B. Existing Endpoints — الـ Endpoints الموجودة**

| Method | Endpoint | Current Result | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/Patient/getById?id=...` | `200` (بدون Auth حاليًا!) | يرجع الحقول الأساسية ومصفوفات التاريخ الطبي. يرجع `data: null` عند غياب ID. |
| `POST` | `/api/v1/Patient/Update` | `200` (**يمسح `userId: null`!**) | يستقبل `UserAddUpdateDTO`؛ يجب عدم مسح المجموعات الطبية عند إغفالها. |
| `POST` | `/api/v1/Patient/delete` & `DeleteList` | `200` (`"Sucsess"`) | لا يتحقق من صلاحية صاحب الحساب حاليًا. |

**C. Current Fields — الحقول الموجودة حاليًا (`UserAddUpdateDTO`)**

| Field | Current Availability | Explanation |
| :--- | :--- | :--- |
| `id`, `userId`, `nameAr`, `nameEn`, `birthDate`, `nationalId`, `address`, `phone`, `email`, `userName`, `typeId` | Existing (`userId` returned on read only) | بيانات الهوية؛ `Update` يفقد `userId`. |
| `genderTypeId`, `bloodTypeId`, `countryId`, `cityId`, `stateId` | Existing (lookups broken) | ترتبط بجداول ناقصة/فارغة. |
| `password` | Existing — **SECURITY DEFECT** | يجب إزالته من أي Update غير مخصص لتغيير كلمة المرور ومن أي Read. |
| `allergyMenu`, `chronicDiseases`, `currentMedications`, `pastMedicalHistory`, `previousSurgicalProcedures` | Existing (Read hydration) | قوائم فرعية في استجابة `getById`. |

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `bloodType` (`BloodType/GetAll`) | Lookup (`id`, `nameEn`, `nameAr`, `code`) | Yes | لتمكين اختيار فصيلة الدم (A+, O+, إلخ) في البروفايل وQuick Health Modal. |
| `genderType` (`GenderType/GetAll`) | Lookup (`id`, `nameEn`, `nameAr`) | Yes | عرض وتحديث النوع بأمان. |
| `avatarUrl` / `lastSyncAt` | `string` / `date-time` | `To be confirmed` | الصورة الشخصية ووقت آخر مزامنة الظاهر في بانر المريض في Figma. |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] منع `Patient/Update` من تصفير `userId` أو `typeId` أو `passwordHash`.
- [ ] منع `Patient/Update` من حذف المجموعات الفرعية (`allergyMenu` إلخ) إذا لم تُرسل في جسم الطلب.
- [ ] فرض `[Authorize]` وملكية الحساب (`id == jwt.UserId`)، وإرجاع `404` إذا لم يوجد المريض.

**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/BloodType/GetAll` | إرجاع قائمة فصائل الدم الـ 8 (الـ Frontend يطلبه حاليًا ويرجع `404`) | `PROPOSED — مقترح` |
| `GET` | `/api/v1/GenderType/GetAll` | إرجاع قائمة النوع (`Male`/`Female`) | `PROPOSED — مقترح` |

**G. Questions / Decisions — نقاط تحتاج تأكيد**
- `NEEDS CONFIRMATION — يحتاج تأكيد`: هل يتوفر للمريض تعديل الرقم القومي (`NationalId`) بعد التوثيق أم يصبح للقراءة فقط بعد الإنشاء؟

---

#### 3.1.6 Doctor Profile | الملف الشخصي للطبيب

**A. Current Status — الحالة الحالية**  
`BROKEN` / `INCOMPLETE`: `Doctor/getById` يعمل (`200`), لكنه يخلط الصيادلة مع الأطباء، ويفتقد الحقول المهنية الأساسية للطبيب (`Specialty`, `HospitalAffiliation`, `ClinicPhone`)، كما أن `Doctor/Update` يمحو `userId: null` ويطلب ملفات `binary` داخل JSON.

**B. Existing Endpoints — الـ Endpoints الموجودة**

| Method | Endpoint | Current Result | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/Doctor/getById?id=...` | `200` (بدون Auth) | يرجع بيانات الطبيب (والصيدلي أيضًا). |
| `POST` | `/api/v1/Doctor/Update` | `200` (**يمسح `userId: null`**) | يستقبل `UserAddUpdateDoctorDTO` كـ `application/json` رغم وجود `binary`. |
| `POST` | `/api/v1/Doctor/delete` | `200` (`"Sucsess"`) | غير محمي حاليًا بمالك الحساب. |

**C. Current Fields — الحقول الموجودة حاليًا (`UserAddUpdateDoctorDTO`)**

| Field | Current Availability | Explanation |
| :--- | :--- | :--- |
| `id`, `nameAr`, `nameEn`, `birthDate`, `genderTypeId`, `typeId`, `email`, `phone`, `nationalId`, `address`, `bloodTypeId`, `userName` | Existing | الحقول الشخصية والاتصال الأساسية. |
| `stateId`, `cityId` | Existing (`countryId` missing!) | الموقع الجغرافي؛ يفتقد `countryId` الموجود في Patient/Registration. |
| `license` | Existing | رقم ترخيص الطبيب. |
| `medicalLicense`, `professionalID`, `medicalLicenseName`, `professionalIDName`, `...Path` | Existing (Schema Bug) | حقول الملفات الثنائية محشورة داخل JSON `Doctor/Update`. |

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `specialty` | `string` | Yes | التخصص الطبي المعروض في كارت الطبيب ونتائج المريض. |
| `professionalTitle` | `string` | Optional | الدرجة الوظيفية (مثل `Consultant Cardiologist`). |
| `hospitalAffiliation` | `string` | Optional | جهة العمل أو المستشفى التابعة لها العيادة. |
| `clinicAddress` / `clinicPhone` | `string` | Optional | عنوان العيادة ورقم هاتف العيادة الظاهر للمرضى في Figma `583:5512`. |
| `verificationStatus` | `string` | Read-only (Server) | حالة توثيق الطبيب (`Pending \| Verified \| Rejected`). |
| `verificationDocuments[]` | Array of Objects | Read-only (Hydrated) | قائمة وثائق الطبيب المرفوعة (الرخصة، الكارنيه، مستندات الدعم) للعرض في `/doctor/profile`. |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] فصل مسارات الأطباء (`TypeId = 2`) عن الصيادلة (`TypeId = 3`) في `GetAll` و`getById` أو إنشاء مسار مخصص للصيدلي.
- [ ] الحفاظ على `userId` عند `Doctor/Update` وإزالة الحقول الثنائية من JSON `Doctor/Update` ونقلها لخدمة الملفات.
- [ ] حماية التحديث والحذف ليكونا لصاحب الحساب فقط، وتوثيق أثر حذف حساب الطبيب على الروشتات والتشخيصات الموقعة سابقًا.

**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `DELETE` | `/api/v1/Account` *(أو تحسين `Doctor/delete`)* | حذف/تعطيل الحساب مع أرشفة السجلات السريرية الموقعة بدل الحذف المكسور | `PROPOSED — مقترح` |

**G. Questions / Decisions — نقاط تحتاج تأكيد**
- `NEEDS CONFIRMATION — يحتاج تأكيد`: عند طلب الطبيب حذف حسابه (`Delete Account`), هل يتم تعطيل الدخول (`Soft Delete`) مع بقاء السجلات والروشتات التي كتبها للمرضى قانونيًا؟

---

#### 3.1.7 Pharmacist Profile | الملف الشخصي للصيدلي

**A. Current Status — الحالة الحالية**  
`BROKEN` / `INCOMPLETE`: الصيدلي (`TypeId = 3`) مخلوط حاليًا داخل وحدة `DoctorAndPharmacy` ولا يملك أي حقول تخص الصيدلية أو مسارات مخصصة له، وصفحة `/pharmacist/profile` تعمل حاليًا ببيانات ثابتة.

**B. Existing Endpoints — الـ Endpoints الموجودة**

| Method | Endpoint | Current Result | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/Doctor/getById?id=...` | `200` | يعيد الصيدلي من خلال controller الأطباء بدون حقول الصيدلية. |
| `POST` | `/api/v1/Doctor/Update` | `200` (**يمسح `userId: null`**) | لا يدعم حقول الصيدلية. |

**C. Current Fields — الحقول الموجودة حاليًا**  
نفس حقول `UserAddUpdateDoctorDTO` فقط بدون أي حقل خاص بالصيدلية.

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `pharmacyName` | `string` | Yes | اسم الصيدلية الظاهر في الهيدر وروشتات الصرف وOTC. |
| `pharmacyType` | `string` | Optional | تصنيف الصيدلية (مجتمعية / مستشفى). |
| `registrationId` | `string` | Optional | الرقم التسجيلي للصيدلية (مثل `PID-PHARM-...`). |
| `pharmacyAddress` / `pharmacyPhone` | `string` | Optional | عنوان الفرع وهاتف الصيدلية للتوثيق الطبي. |
| `verificationStatus` | `string` | Read-only (Server) | حالة اعتماد الصيدلي من النقابة/الإدارة. |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] دعم حفظ وإرجاع حقول الصيدلية لـ `TypeId = 3`.
- [ ] منع ظهور الصيادلة في `Doctor/GetAll` وإتاحة Endpoint مستقل للصيادلة.

**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/Pharmacist/getById` | قراءة بروفايل الصيدلي كاملًا منفصلًا عن الطبيب | `PROPOSED — مقترح` |
| `POST` / `PUT` | `/api/v1/Pharmacist/Update` | تحديث البيانات الشخصية وبيانات الصيدلية مع الحفاظ على `userId` | `PROPOSED — مقترح` |

**G. Questions / Decisions — نقاط تحتاج تأكيد**
- `NEEDS CONFIRMATION — يحتاج تأكيد`: هل كل صيدلي يمثل حساب صيدلية مستقل ببياناته أم يوجد كيان منفصل اسمه `Pharmacy` ينتسب إليه أكثر من صيدلي؟ (مرتبط بـ `Pharmacist Join Requests`).

---

#### 3.1.8 Practitioner Verification and KYC | التحقق من هوية الأطباء والصيادلة والوثائق

**A. Current Status — الحالة الحالية**  
`BROKEN` / `MISSING`: رفع ملفات `MedicalLicense` و`ProfessionalID` أثناء التسجيل يرجع `500`، ولا توجد أي Endpoints لإعادة رفع وثيقة أو إضافة مستند داعم إضافي (`Board-Fellowship-Bundle.pdf` في Figma) أو متابعة حالة المراجعة.

**B. Existing Endpoints:** فقط حقول `MedicalLicense` و`ProfessionalID` داخل `Registration/Registration` و`Doctor/Create` و`Doctor/Update` وكلها معطلة حاليًا للرفع/التعديل.  
**C. Current Fields:** `license`, `medicalLicenseName`, `professionalIDName`, `medicalLicenseNamePath`, `professionalIDNamePath`.

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (`PROPOSED — مقترح`)**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `documentId` | `string` / `integer` | Auto | المعرّف الفريد لكل وثيقة تحقق. |
| `documentType` | `string` (`enum`) | Yes | نوع المستند (`medical_license \| pharmacy_license \| professional_id \| supporting_document`). |
| `title` / `referenceCode` | `string` | Yes | اسم المستند والرقم المرجعي المعروضين في شاشة الطبيب. |
| `verificationStatus` | `string` | Server-set | حالة كل مستند (`PendingReview \| Verified \| Rejected`). |
| `reviewNotes` | `string` | Optional | سبب الرفض أو ملاحظات المراجع إن وجدت. |
| `fileId` / `downloadUrl` / `fileSizeBytes` | `string` / `integer` | Server-set | بيانات التحميل الآمن للمستند. |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] إصلاح تخزين ملفات KYC عند التسجيل وتوفير إدارة وثائق ما بعد التسجيل عبر خدمة الملفات.
- [ ] توضيح أثر حالة `Pending` على صلاحية الكتابة السريرية (هل هي سبب `403` أم خطأ Claims؟).

**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/Practitioner/Documents` | جلب كل وثائق التحقق وحالاتها للطبيب/الصيدلي | `PROPOSED — مقترح` |
| `POST` | `/api/v1/Practitioner/Documents` (`multipart`) | رفع وثيقة جديدة أو تحديث وثيقة مرفوضة | `PROPOSED — مقترح` |
| `POST` | `/api/v1/Admin/Practitioners/{id}/verify` | اعتماد أو رفض حساب مهني في الـ Admin (خارج البورتال العام) | `PROPOSED — مقترح` |

**G. Questions / Decisions — نقاط تحتاج تأكيد**
- `NEEDS CONFIRMATION — يحتاج تأكيد`: هل يستطيع الطبيب أو الصيدلي ذو الحالة `PendingReview` استعراض المرضى وتنفيذ طلبات مؤقتة في بيئة الـ Staging أم يُمنع حتى الاعتماد؟

---

### 3.2 Patient Medical Information | المعلومات الطبية للمريض

#### 3.2.1 Allergies | الحساسية (`AllergyMenu`)

**A. Current Status — الحالة الحالية**  
`PARTIALLY WORKING`: كل عمليات CRUD الست (`GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList`) تنجح بـ `200 OK`. لكن لا توجد أي حماية `[Authorize]` (تقبل الكتابة والقراءة مجهولًا)، و`Filter.PatientId` معطّل ويرجع حساسيات مرضى آخرين، والـ DTO يفتقد أهم الحقول الطبية.

**B. Existing Endpoints — الـ Endpoints الموجودة**

| Method | Endpoint | Current Result | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/AllergyMenu/GetAll` | `200` (بدون Auth!) | `Filter.PatientId` متجاهَل (`totalCount: 2` بدل `1`، `pageNumber: 0`). |
| `GET` | `/api/v1/AllergyMenu/getById?id=...` | `200` (`data: null` لو محذوف) | يجب أن يرجع `404` لغير الموجود. |
| `POST` | `/api/v1/AllergyMenu/Create` | `200` (بدون Auth!) | يقبل أي `patientId` من أي طرف. |
| `POST` | `/api/v1/AllergyMenu/Update` | `200` | يحدّث `{id, name, patientId, date}`. |
| `POST` | `/api/v1/AllergyMenu/delete` & `DeleteList` | `200` (`"Sucsess"`) | `DeleteList` يقبل `int[]` (`[id]`). |

**C. Current Fields — الحقول الموجودة حاليًا (`AllergyMenuDTO` الفعلي من Swagger)**

| Field | Current Availability | Explanation |
| :--- | :--- | :--- |
| `id` | Existing (`int`) | المعرف الأساسي. |
| `name` | Existing (`string?`) | اسم المادة المسببة للحساسية (مثل `Penicillin`، `Dust Mites`). *(ملحوظة: حقل `description` غير موجود في DTO الحالي).* |
| `patientId` | Existing (`string?`) | معرف المريض؛ يجب ربطه بـ Token المريض أو الموافقة. |
| `date` | Existing (`date-time`) | تاريخ تسجيل الحساسية. |

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `allergyCategory` | `string` | `To be confirmed` | تصنيف الحساسية (`Drug` دوائية / `Food` غذائية / `Environmental` بيئية) كما في Figma `299:2552`. |
| `reactionType` | `string` | Optional (Recommended) | نوع رد الفعل الموجز (`Anaphylaxis`, `Hives`). |
| `reactionDescription` | `string` | Optional | وصف الأعراض المصاحبة (`Breathing difficulty, swelling and hives`). |
| `severity` | `string` | Yes (`Mild` / `Moderate` / `Severe` / `Life-threatening`) | درجة خطورة الحساسية المستخدمة في البطاقات وتنبيهات الصيدلي. |
| `emergencyWarning` | `string` | Optional | رسالة تحذير طوارئ صريحة (`Do not administer penicillin`). |
| `clinicalStatus` | `string` | Optional (`Confirmed` / `Suspected` / `Resolved`) | هل الحساسية مؤكدة سريريًا أم مشتبه بها. |
| `verificationSource` | `string` | Optional | مصدر التوثيق أو الطبيب الذي أكدها (`Dr. ... • Confirmed`). |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] تفعيل `[Authorize]` ومنع وصول مريض لبيانات مريض آخر.
- [ ] إصلاح `Filter.PatientId` والـ Pagination الحقيقية (`1`-based).
- [ ] إضافة حقول `severity`, `reactionType`, `reactionDescription`, `allergyCategory`, `emergencyWarning`, `clinicalStatus`, `verificationSource` مع إبقاء `name` و`date` متوافقين.
- [ ] إرجاع `404` في `getById` عند غياب السجل.

**F. Missing Endpoints:** لا توجد Endpoints جديدة مطلوبة؛ يكفي إصلاح وتوسيع `/api/v1/AllergyMenu/*`.  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل القيم المسموحة لـ `severity` و`allergyCategory` ستكون Enums ثابتة في Swagger أم نصوص حرة؟

---

#### 3.2.2 Chronic Diseases | الأمراض المزمنة (`ChronicDiseases`)

**A. Current Status — الحالة الحالية**  
`PARTIALLY WORKING`: CRUD كامل بـ `200 OK`، لكن بدون `[Authorize]`، بدون فلترة حقيقية بـ `Filter.PatientId`، وبـ 4 حقول فقط بينما Figma (`299:1643`) يعرض بطاقات غنية (حالة المتابعة، الطبيب، العلاج، المحفزات، بروتوكول الطوارئ، وأجهزة القياس).

**B. Existing Endpoints:** `GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList` تحت `/api/v1/ChronicDiseases/*` (نفس سلوك وعيوب `AllergyMenu`).  
**C. Current Fields (`ChronicDiseasesDTO`):** `id` (`int`), `name` (`string?`), `patientId` (`string?`), `date` (`date-time`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `clinicalStatus` | `string` | Yes | الحالة مثل `Active Follow-up` / `Seasonal Trigger` / `Controlled` / `Remission`. |
| `primaryPhysician` | `string` | Optional | اسم الطبيب المتابع للحالة (`Dr. Sherif Mansour`). |
| `assignedTherapy` | `string` | Optional | العلاج المخصص المختصر (`Lisinopril 10mg — 1 tablet daily`). |
| `triggers` | `string[]` | Optional | المحفزات المرتبطة بالحالة مثل (`Cold Weather`, `Dust & Pollen`). |
| `emergencyProtocol` | `string` | Optional | تعليمات الإسعاف/الطوارئ عند النوبات (`Ventolin Inhaler...`). |
| `verificationSource` | `string` | Optional | مصدر التأكيد (`Verified through: Spirometry Test`). |
| `latestReadingValue`, `latestReadingUnit`, `latestReadingStatus`, `connectedDeviceName` | `string` | `To be confirmed` | آخر قراءة (مثل `128/82 mmHg`، حالة القراءة، واسم الجهاز مثل `Omron Evolv BP7000` من Figma `299:1817`). |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] فرض الحماية `[Authorize]` وعزل البيانات بـ `Filter.PatientId` وإصلاح `Pagination`.
- [ ] توسيع `ChronicDiseasesDTO` بالحقول السريرية الموضحة في الجدول (D).

**F. Missing Endpoints:** لا يوجد مسار منفصل مطلوب حاليًا إلا إذا تقرر إنشاء جدول منفصل لقراءات الأجهزة الحيوية (`PROPOSED`: `VitalReadings`).  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل حقول القراءات والجهاز المتصل (`latestReading`, `connectedDeviceName`) مجرد حقول نصية يدخلها المستخدم/الطبيب أم هناك تكامل فعلي مخطط له مع أجهزة IoT؟

---

#### 3.2.3 Current Medications | الأدوية الحالية (`CurrentMedications`)

**A. Current Status — الحالة الحالية**  
`PARTIALLY WORKING`: CRUD بـ `200 OK`، بدون `[Authorize]`، `Filter.PatientId` معطّل، وبيانات الجرعة والتكرار والإرشادات مفقودة تمامًا.

**B. Existing Endpoints:** `/api/v1/CurrentMedications/*` (`GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList`).  
**C. Current Fields (`CurrentMedicationsDTO`):** `id` (`int`), `patientId` (`string?`), `name` (`string?`), `date` (`date-time`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `dosage` | `string` | Yes | التركيز والشكل الدوائي (`10 mg tablet`, `100 mcg per puff`). |
| `dosePerUse` | `string` | Optional | الجرعة في المرة الواحدة (`1 tablet per dose`). |
| `frequency` | `string` | Yes | معدل التناول (`Once daily • Morning`, `PRN • As needed`). |
| `route` / `indication` | `string` | Optional | طريقة الاستخدام (`Oral`/`Inhaled`) والسبب العلاجي (`Mild hypertension`). |
| `therapyType` | `string` | Optional | تصنيف العلاج (`Long-Term Maintenance` / `PRN Relief`). |
| `administrationInstructions` | `string` | Optional | تعليمات التناول اليومية (`Take 1 tablet daily with a meal`). |
| `prescribingDoctor` | `string` | Optional | اسم الطبيب الذي وصف الدواء. |
| `dispensingPharmacy` | `string` | Optional | الصيدلية التي صرفت الدواء (`El-Ezaby Pharmacy`). |
| `prescriptionStatus` | `string` | Optional | حالة استمرار الدواء (`Ongoing`, `Auto-Renewing`, `Stopped`). |
| `linkedPrescriptionId` | `integer?` | Optional | ربط تلقائي بالروشتة (`Prescription.id`) إذا كان مصدره روشتة إلكترونية. |

**E. Required Backend Changes:** تفعيل الحماية، إصلاح `Filter.PatientId` والـ Pagination، وتوسيع الـ DTO بالحقول أعلاه.  
**F. Missing Endpoints:** لا يوجد؛ يكفي تحديث `/api/v1/CurrentMedications/*`.  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل يتم إضافة الدواء تلقائيًا لقائمة `CurrentMedications` بمجرد صرف روشتة عبر الصيدلي؟

---

#### 3.2.4 Previous Surgical Procedures | العمليات الجراحية السابقة (`PreviousSurgicalProcedures`)

**A. Current Status — الحالة الحالية**  
`PARTIALLY WORKING`: CRUD بـ `200 OK`، بدون `[Authorize]`، `Filter.PatientId` معطّل، وتنقصه تفاصيل الجراحة والمستشفى والتعافي.

**B. Existing Endpoints:** `/api/v1/PreviousSurgicalProcedures/*` (`GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList`).  
**C. Current Fields (`PreviousSurgicalProceduresDTO`):** `id` (`int`), `name` (`string?`), `patientId` (`string?`), `date` (`date-time`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `surgicalTechnique` | `string` | Optional | نوع أو أسلوب الجراحة (`Laparoscopic surgery`). |
| `hospitalName` | `string` | Optional | اسم المستشفى (`Cairo University Hospitals`). |
| `hospitalDepartment` | `string` | Optional | المدينة / القسم (`Cairo • General Surgery`). |
| `operatingSurgeon` | `string` | Optional | اسم الجراح (`Dr. Mohamed Adel`). |
| `surgeonTitle` | `string` | Optional | التخصص الدقيق للجراح. |
| `reasonForSurgery` | `string` | Optional | السبب الطبي للعملية (`Acute appendicitis`). |
| `recoveryStatus` | `string` | Optional | حالة التعافي (`Fully recovered`, `Complications`). |
| `recoveryNotes` | `string` | Optional | ملخص المتابعة وما بعد العملية. |

**E. Required Backend Changes:** تفعيل الحماية وعزل `Filter.PatientId` وتوسيع الحقول وإصلاح `404`.  
**F. Missing Endpoints:** لا يوجد.  
**G. Questions / Decisions:** لا يوجد تعارض، الحقول اختيارية مرنة (`string?`).

---

#### 3.2.5 Past Medical History | التاريخ المرضي السابق (`PastMedicalHistory`)

**A. Current Status — الحالة الحالية**  
`BROKEN` + **تضارب مع `MedicalHistory`**:
- مسار `PastMedicalHistory/Create` ينهار دائمًا بـ **`HTTP 500`** (سواء بـ Token أو بدونه).
- الـ DTO يستخدم `userId` بينما Query الـ `GetAll` يطلب `Filter.PatientId`!

**B. Existing Endpoints — الـ Endpoints الموجودة**

| Method | Endpoint | Current Result | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/PastMedicalHistory/GetAll` | `200 (0 rows)` بدون Auth! | الفلتر `Filter.PatientId` لا يطابق حقل `userId`. |
| `POST` | `/api/v1/PastMedicalHistory/Create` | **`HTTP 500`** دائمًا | يفشل سواء مع مصادقة أو بدونها. |
| `GET`/`POST` | `/api/v1/PastMedicalHistory/{getById,Update,delete,DeleteList}` | `BLOCKED` | متوقفة بسبب فشل الإنشاء وعدم التطابق. |

**C. Current Fields (`PastMedicalHistoryDTO`):** `id` (`int`), `name` (`string?`), `userId` (`string?` — **غير متسق مع `patientId`**), `date` (`date-time`).

**D. Missing / Required Fields:** يُوصى بتحويل هذا الكيان أو دمجه داخل `MedicalHistory` الموحد بربط `patientId` (انظر `3.2.6`).

**E. Required Backend Changes:**
- [ ] إصلاح خطأ `HTTP 500` أو توحيد الجدول والـ Endpoints داخل `MedicalHistory` مع الإبقاء على deprecation notice إن لزم.

**F. Missing Endpoints:** لا يوجد مسار جديد؛ الدمج هو الحل الموصى به.  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل سيُدمج `PastMedicalHistory` نهائيًا داخل `MedicalHistory` أم سيبقى مخصصًا فقط لإدخالات المريض الذاتية (`Quick Health Modal`)؟

---

#### 3.2.6 Medical History | السجل المرضي (`MedicalHistory`)

**A. Current Status — الحالة الحالية**  
`BROKEN` + **خطأ تصميم DTO**: يرجع **`403`** للمرضى والأطباء على `Create`، ويحمل **حقول صيدلية منسوخة بالخطأ** (`pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`)، ولا يُستخدم حاليًا من الـ Frontend.

**B. Existing Endpoints — الـ Endpoints الموجودة**

| Method | Endpoint | Current Result | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/MedicalHistory/GetAll` | `200 (0 rows)` بدون Auth! | غير محمي حاليًا. |
| `POST` | `/api/v1/MedicalHistory/Create` | **`403 Forbidden`** للأطباء | يحتاج فتح الصلاحية + إصلاح الـ DTO. |
| `GET`/`POST` | `/api/v1/MedicalHistory/{getById,Update,delete,DeleteList}` | `BLOCKED` / `403` | — |

**C. Current Fields (`MedicalHistoryDTO`):** `id`, `patientId`, `doctorId`, `name`, `description`, `note`, `results`, `statusId`, ~~`pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`~~, `date`.

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (للكيان الموحد `MedicalHistoryDTO`)**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `patientId` | `string` (`guid`) | Yes | ربط الحدث المرضي بالمريض مباشرة. |
| `doctorId` / `authoredByRole` | `guid?` / `string` | `To be confirmed` | السماح للطبيب أو المريض (اختياريًا) بتوثيق الأمراض السابقة (مثل Pneumonia, Concussion في Figma `299:3677`). |
| `clinicianName` / `specialty` | `string?` | Optional | اسم الطبيب وتخصصه في بطاقة التاريخ المرضي. |
| `treatmentSummary` | `string?` | Optional | العلاج الذي أُعطي خلال الحدث المرضي. |
| `recoveryStatus` / `followUpSummary` | `string?` | Optional | حالة الشفاء وملخص المتابعة. |
| `startDate` / `endDate` | `date-time?` | Optional | فترة الإصابة (مثل `Jun 18–25, 2023`). |
| `attachmentFileIds` | `string[]` | Optional | ملفات تقارير PDF مرفوعة (`Upload Report`). |

**E. Required Backend Changes:**
- [ ] **إزالة** `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName` نهائيًا من `MedicalHistoryDTO`.
- [ ] إصلاح `403` للأطباء، فرض `Consent` و`Filter.PatientId`, وإضافة حقول العلاج والتعافي والتواريخ والمرفقات.

**F. Missing Endpoints:** لا يوجد مسار جديد؛ يكفي تحديث `/api/v1/MedicalHistory/*`.  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل يحق للمريض إضافة أمراض تاريخية بنفسه أم للطبيب فقط، أم لكليهما مع التمييز بـ `authoredByRole`؟

---

#### 3.2.7 Emergency Contacts | جهات اتصال الطوارئ (`EmergencyContact`)

**A. Current Status — الحالة الحالية**  
`BROKEN`: `POST /api/v1/EmergencyContact/Create` يرجع **`HTTP 500`** دائمًا سواء بـ Token أو بدونه، و`GetAll` غير محمي.

**B. Existing Endpoints:** `GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList` تحت `/api/v1/EmergencyContact/*`.

**C. Current Fields (`EmergencyContactDTO`):**

| Field | Current Availability | Explanation |
| :--- | :--- | :--- |
| `id`, `patientId`, `name`, `phoneNumber`, `date` | Existing | الحقول الأساسية للاتصال. |
| `relationShip` | Existing (**خطأ إملائي**) | صلة القرابة (حرف `S` كبير بالخطأ). |

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `relationship` | `string` | Yes | تصحيح الاسم (مع إمكانية قبول `relationShip` مؤقتًا للتوافق). |
| `isPrimary` | `boolean` | Optional (Default `false`) | تحديد جهة الاتصال الأساسية للطوارئ. |
| `email` | `string` | Optional (`To be confirmed`) | بريد إلكتروني إضافي عند الحاجة. |

**E. Required Backend Changes:** إصلاح `HTTP 500` في `Create`, فرض `[Authorize]` ومالك الحساب, إصلاح `Filter.PatientId`, تصحيح `relationship`, وإضافة `isPrimary`.  
**F. Missing Endpoints:** لا يوجد.  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل هناك حد أقصى لعدد جهات الطوارئ للمريض الواحد، وهل نحتاج حقل `email`؟

---

### 3.3 Clinical Features | الميزات السريرية

#### 3.3.1 Lab Tests | التحاليل والمؤشرات الحيوية (`LabTests`)

**A. Current Status — الحالة الحالية**  
`BROKEN` + `NEEDS IMPROVEMENT`: القراءة مفتوحة بدون Auth (`GetAll: 200`), وكل محاولات الإنشاء لأطباء موثقين ترجع **`403 Forbidden`**. الـ DTO مسطح ولا يستوعب طلبات الفحص المهيكلة ولا مصفوفة المؤشرات الحيوية (`CBC`, `Lipid Panel`, `HbA1c` مع القيم والوحدات والنطاق المرجعي في Figma `568:3272` و`652:2496`).

**B. Existing Endpoints:** `/api/v1/LabTests/*` (`GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList`).  
**C. Current Fields (`LabTestsDTO`):** `id`, `patientId`, `doctorId`, `name`, `description`, `note`, `results`, `statusId`, `labName`, `labDescription`, `labDoctorName`, `date`.

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `recordCode` | `string` | Auto (Server) | كود مقروء للتقرير أو الطلب (`LAB-2025-...`, `REQ-1028-...`). |
| `priority` | `string` | Yes (في الطلب `652:2496`) | أولوية التحليل (`Routine` \| `Priority` \| `STAT`). |
| `clinicalIndication` (`description`) | `string` | Yes (في الطلب) | السبب الطبي والأعراض المرسلة للمعمل. |
| `dueByDate` / `collectedAt` | `date-time?` | Optional | تاريخ الاستحقاق المطلوب وتاريخ سحب العينة. |
| `biomarkers[]` | Array of Objects | Optional | جدول النتائج التفصيلي داخل التقرير: `{ markerName, resultValue, numericValue?, unit, referenceRange, flag: "Normal" \| "Borderline" \| "Abnormal" }`. |
| `attachments[]` | `AttachmentRefDTO[]` | Optional | ملفات نتائج التحاليل (PDF) المرفوعة عبر خدمة الملفات. |

**E. Required Backend Changes:**
- [ ] إصلاح `403` للأطباء مع فرض Consent فاعل من المريض (`View` للقراءة، `Edit` للطلب/الإضافة).
- [ ] إصلاح `Filter.PatientId`, `Filter.DoctorId`, والتصفية حسب التاريخ والبحث والترتيب.
- [ ] إضافة جدول/مجموعة فرعية `biomarkers[]`, وحقول `priority`, `dueByDate`, `collectedAt`, وربط المرفقات `attachments[]`.

**F. Missing Endpoints:** لا يشترط Controllers جديدة إذا وُسع `/api/v1/LabTests/*` مع خدمة `/api/v1/Files/*`؛ أو إضافة endpoint مخصص لرفع نتيجة PDF وربطها بالـ LabTest (`PROPOSED — مقترح`).  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل يرفع المريض نفسه نتائج تحاليل خارجية (عبر Modal `Upload Report`) فتكون بعلامة `Patient-Uploaded / Unverified` إلى أن يوثقها معمل أو طبيب؟

---

#### 3.3.2 Radiology Tests | الأشعة والتصوير الطبي (`RadiologyTests`)

**A. Current Status — الحالة الحالية**  
`BROKEN` + `NEEDS IMPROVEMENT`: `GetAll` مفتوح بدون Auth و`Create` يرجع **`403`** للأطباء. يفتقد نوع الفحص (`Modality`), المنطقة التشريحية (`Body Area`), الأولوية، التمييز بين `findings` و`impression`, ومرفقات تقارير PDF وملفات DICOM `.dcm`.

**B. Existing Endpoints:** `/api/v1/RadiologyTests/*` (`GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList`).  
**C. Current Fields (`RadiologyTestsDTO`):** `id`, `patientId`, `doctorId`, `name`, `description`, `note`, `results`, `statusId`, `radiologyCenterName`, `radiologyDescription`, `radiologyDoctorName`, `date`.

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `studyCode` | `string` | Auto (Server) | الرقم المرجعي للأشعة (`RAD-2025-...`, `XR-2024-...`). |
| `modality` | `string` | Yes | نوع الجهاز/الأشعة (`X-ray (DR)`, `CT Scan`, `MRI`, `Ultrasound with Doppler`). |
| `bodyArea` | `string` | Yes | المنطقة المطلوب تصويرها (`Chest · PA & Lateral`, `Lumbar Spine`). |
| `priority` | `string` | Yes | أولوية الطلب (`Routine` \| `Urgent` \| `STAT`). |
| `findings` / `impression` | `string?` | Optional | فصل الملاحظات التفصيلية عن الخلاصة الطبية النهائية. |
| `radiologistLicense` / `reportFinalizedAt` | `string` / `date-time?` | Optional | رقم ترخيص استشاري الأشعة ووقت اعتماد التقرير النهائي (`666:3126`). |
| `attachments[]` | `AttachmentRefDTO[]` | Optional | ربط التقرير الموقع (`PDF`) + ملفات الدراسة (`DICOM .dcm` أو صور المعرض). |

**E. Required Backend Changes:** إصلاح `403` والـ Filters وConsent Gate، وإضافة حقول `modality`, `bodyArea`, `priority`, `findings`, `impression`, وربط مرفقات PDF + DICOM (`Section 3.7`).  
**F. Missing Endpoints:** لا يوجد سوى دعم تعليقات/رفع صور إضافية للدراسة (`POST /api/v1/RadiologyTests/{id}/attachments` `PROPOSED — مقترح`).  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل يدعم التخزين حالياً ملفات `.dcm` مفردة أم حزم دراسات متعددة، وما الحد الأقصى لحجم الملف؟

---

#### 3.3.3 Medical Diagnoses | التشخيصات الطبية (`MedicalDiagnoses`)

**A. Current Status — الحالة الحالية**  
`BROKEN` + **خطأ تصميم في الـ DTO**: `Create` يرجع **`403`**. كما يحتوي `MedicalDiagnosesDTO` على الحقول الخاطئة `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`! ولا يوجد `ICD-10` أو حالة نشط/متعافى واضحة.

**B. Existing Endpoints:** `/api/v1/MedicalDiagnoses/*` (`GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList`).  
**C. Current Fields (`MedicalDiagnosesDTO`):** `id`, `patientId`, `doctorId`, `name`, `description`, `note`, `results`, `statusId`, ~~`pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`~~, `date`.

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `diagnosisCode` | `string` | Auto (Server) | الكود المرجعي للتشخيص (مثل `DX-2025-01`). |
| `icd10Code` | `string` | Optional (Recommended) | رمز التصنيف الدولي للأمراض (مثل `E11.9`, `I10` من Figma `544:3152`). |
| `clinicalStatus` | `string` | Yes | حالة التشخيص (`Active` \| `Resolved`). |
| `treatingPhysicianName` (`diagnosingDoctorName`) | `string` | Server-hydrated | اسم الطبيب المعالج والمُشخّص مقروءًا للعرض في القوائم. |
| `facilityName` | `string` | Optional | اسم العيادة أو المستشفى بدل حقل `pharmacyName` الخاطئ. |
| `treatmentSummary` (`note`) / `followUpPlan` / `followUpDate` | `string` / `date-time?` | Optional | ملخص الخطة العلاجية وتوقيت/تاريخ المتابعة القادم. |
| `linkedVisitId` | `integer?` | Optional | ربط التشخيص بزيارة طبيب محددة (`Consultation.id`). |

**E. Required Backend Changes:** إزالة حقول `pharmacy*` الخاطئة، إصلاح `403` و`Filter.PatientId`/`DoctorId`, وإضافة `diagnosisCode`, `icd10Code`, `clinicalStatus`, `facilityName`, `treatmentSummary`, `followUpPlan`, `followUpDate`, `linkedVisitId`.  
**F. Missing Endpoints:** لا يوجد.  
**G. Questions / Decisions:** لا يوجد.

---

#### 3.3.4 Consultations, Visit History & Clinical Follow-up Plans | الاستشارات وتاريخ الزيارات وخطط المتابعة

*(تغطي هذه المجموعة الثلاثية المفقودة شاشات: `New Clinical Consultation` في Figma `550:1659` و`666:3403`، وتاب `Visit History` `583:5639`، وتاب `Clinical Follow-up` `583:6260`)*

**A. Current Status — الحالة الحالية**  
`MISSING`: لا يوجد أي Controller أو Endpoint أو جدول ظاهر في Swagger لتسجيل الزيارات الطبية (`VIS-*`) أو خطط المتابعة الموصى بها. صفحة الطبيب والمريض تعرضان حاليًا بيانات ثابتة بالكامل.

**B. Existing Endpoints:** لا يوجد (`None`).  
**C. Current Fields:** لا يوجد (`None`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (`PROPOSED — مقترح`)**

| Entity Block | Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Consultation & Visit** | `visitCode` | `string` | Auto (`VIS-...`) | المعرف المرجعي للزيارة (مثل `VIS-1028`). |
| **Consultation & Visit** | `patientId`, `doctorId`, `facilityName` | `guid`, `guid`, `string` | Yes | طرفا الزيارة والمستشفى/العيادة. |
| **Consultation & Visit** | `consultationType` | `string` | Yes | نوع الكشف (`In-person follow-up` \| `Initial consultation` \| `Telehealth review`). |
| **Consultation & Visit** | `visitDateTime` | `date-time` | Yes | تاريخ وساعة الزيارة الفعلية. |
| **Consultation & Visit** | `chiefComplaintSymptoms` | `string` | Yes | الشكوى الرئيسية والأعراض المسجلة. |
| **Consultation & Visit** | `diagnosisSummary` / `icd10Code` | `string` | Yes | التشخيص ورمز ICD-10 للزيارة. |
| **Consultation & Visit** | `clinicalNotes` / `recommendations` | `string` | Yes | التقييم الإكلينيكي وخطة التوصيات. |
| **Consultation & Visit** | `nextAppointmentDateTime` | `date-time?` | Optional | موعد الكشف القادم المتفق عليه. |
| **Consultation & Visit** | `linkedPrescriptionIds` / `linkedOrderIds` | `int[]` | Optional | ربط الروشتات والتحاليل الصادرة خلال هذه الزيارة. |
| **Follow-up Plan** | `category`, `title`, `description`, `dueByDate`, `targetRange`, `status` | `string`, `date-time?` | Yes | بطاقات "الخطوات القادمة" و"تعليمات المتابعة السابقة" (`NEXT_CONSULTATION`, `PENDING_LAB`, `MONITORING_INSTRUCTION`, `SURVEILLANCE`). |

**E. Required Backend Changes:** إنشاء الكيانين وتفعيل الربط المرجعي بالروشتات والتحاليل والتشخيصات، مع التوثيق الزمني (توقيع الزيارة وحمايتها بالـ Consent).  
**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/Consultations/GetAll?Filter.PatientId=...&Filter.DoctorId=...` | جلب سجل الزيارات مرتبًا زمنيًا للطبيب والمريض (`Visit History`) | `PROPOSED — مقترح` |
| `POST` | `/api/v1/Consultations/Create` | توثيق زيارة جديدة موقعة من الطبيب | `PROPOSED — مقترح` |
| `GET` / `POST` | `/api/v1/FollowUps/GetAll`, `/api/v1/FollowUps/Create` | إدارة عناصر المتابعة والتوصيات الدورية للمريض | `PROPOSED — مقترح` |

**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل ستعمل خطط المتابعة (`Clinical Follow-up`) ككيان مستقل أم تُشتق/تُنشأ مباشرة كأبناء داخل `Consultation` مع إمكانية متابعة المريض لإنجازها؟

---

### 3.4 Pharmacy Features | ميزات الصيدلي والصرف الدوائي

#### 3.4.1 Prescriptions & Prescription Medication Items | الروشتات وعناصر الأدوية

**A. Current Status — الحالة الحالية**  
`BROKEN` + `INCOMPLETE`: `Prescription/Create` يرجع **`403`** للأطباء. والأخطر أن `PrescriptionDTO` مسطح يقبل حقل `name` نصيًا واحدًا فقط ولا يدعم **Header + قائمة أدوية (`medications[]`)** ولا `status` ولا `expirationDate` ولا `rxNumber`.

**B. Existing Endpoints:** `/api/v1/Prescription/*` (`GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList`).  
**C. Current Fields (`PrescriptionDTO`):** `id`, `patientId`, `doctorId`, `name`, `description`, `note`, `results`, `date`.

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (التفريق بين الـ Header والـ Items)**

| Level | Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Prescription Header** | `rxNumber` | `string` | Auto (Server) | رقم الروشتة المميز (مثل `RX-2026-9042`). |
| **Prescription Header** | `patientId`, `doctorId` | `string` (`guid`) | Yes | المريض والطبيب المُصدر (يستخرج `doctorId` من JWT). |
| **Prescription Header** | `doctorName`, `doctorSpecialty`, `clinicName` | `string` | Server-hydrated | تظهر للصيدلي والمريض دون الحاجة لطلبات إضافية. |
| **Prescription Header** | `visitId` (`linkedVisitId`) | `integer?` | Optional | ربط الروشتة بالزيارة (`VIS-*`). |
| **Prescription Header** | `issueDate` (`createdAt` / `date`), `expirationDate` | `date-time` | Yes | تاريخ إنشاء/إصدار الروشتة وتاريخ الصلاحية (مثل +30 يومًا) لحساب حالة `Expired`. |
| **Prescription Header** | `status` | `string` (`enum`) | Server-managed | الحالة الشاملة للروشتة: `Pending` \| `PartiallyDispensed` \| `Completed` \| `Expired` \| `Cancelled`. |
| **Medication Item** | `lineItemId` | `integer` | Auto | معرّف كل دواء داخل الروشتة (يُستخدم عند الصرف الجزئي). |
| **Medication Item** | `medicationName`, `activeIngredient` | `string`, `string?` | Yes / Optional | الاسم التجاري والمادة الفعالة (لفحص التعارضات والحساسية). |
| **Medication Item** | `dosage` | `string` | Yes | التركيز/الجرعة (مثل `500 mg` / `1 capsule`). |
| **Medication Item** | `quantity`, `quantityUnit` | `number`, `string` | Yes | الكمية الموصوفة ووحدتها (مثل `21` `capsules`) لتتبع المتبقي. |
| **Medication Item** | `frequency`, `duration`, `instructions` | `string` | Yes | التكرار (`3x/day`)، المدة (`7 days`)، وإرشادات الطبيب (`Take after food`). |

**E. Required Backend Changes:** إصلاح `403`, تفعيل الفلاتر (`patientId`, `doctorId`, `status`, `dateFrom/To`, `search` بالاسم/رقم الروشتة)، تحويل نموذج البيانات لعلاقة `1-to-Many` بين Header الروشتة وجدول الأدوية (`PrescriptionItems`)، وتحديث الحالة تلقائيًا.  
**F. Missing Endpoints:** لا يحتاج مسار إنشاء جديد إذا طُوّر `/api/v1/Prescription/*`, وتُضاف مسارات الصرف في الفقرة التالية.  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: ما المدة الافتراضية لصلاحية الروشتة إذا لم يحددها الطبيب (مثل 30 يومًا)، وهل يحق للمريض إضافة روشتات خارجية بنفسه (زر `+ Add Prescription` في Figma `564:1662`) بوضع `Patient-Reported / Unverified`؟

---

#### 3.4.2 Dispensing & Partial Dispensing | صرف الروشتات والصرف الجزئي

**A. Current Status — الحالة الحالية**  
`MISSING`: لا يوجد أي Endpoint في Swagger لتسجيل عمليات الصرف الصيدلاني للروشتات، أو تتبع الكميات المصروفة vs المتبقية، أو توثيق تنبيهات التداخلات الدوائية والحساسية (`dispense/page.tsx` Steps 0–2).

**B. Existing Endpoints:** لا يوجد (`None`).  
**C. Current Fields:** لا يوجد (`None`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (`PROPOSED — مقترح`)**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `prescriptionId` | `integer` | Yes | معرّف الروشتة الجاري صرفها. |
| `dispensedQuantity` (per item) | `number` | Yes | الكمية المصروفة حاليًا من الصنف (`<= remainingQuantity`). |
| `remainingQuantity` (computed) | `number` | Read-only | الكمية المتبقية في الروشتة (`prescribed - totalDispensed`). |
| `action` / `excludedReason` | `string` (`Dispense\|Exclude`), `string?` | Yes / Conditional | في حال استبعاد دواء لعدم توفره أو وجود تحذير طبي (`Exclude`)، يجب تسجيل السبب. |
| `dispensingPharmacistId` / `pharmacyName` | `guid` / `string` | Server-bound | توثيق الصيدلي الفعلي الذي صرف الدواء واسم الصيدلية والفرع. |
| `dispensedAt` / `dispensingRef` | `date-time` / `string` | Server-set | وقت الصرف الدقيق ورقم الإيصال غير القابل للتعديل (`Dispensing Record ID`). |
| `alertsAcknowledged` / `safetyReviewNotes` | `boolean` / `string?` | Yes | إقرار الصيدلي بمراجعة تحذيرات الحساسية والتداخلات الدوائية قبل الصرف (`609:11761`). |

**E. Required Backend Changes:** إنشاء عملية Transaction ذرية تُسجل إيصال الصرف، تخصم الكمية المصروفة، تحدث `status` الروشتة تلقائيًا (`PartiallyDispensed` أو `Completed`)، وتفحص الحساسية والأدوية الحالية.  
**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/Dispensing/Prescriptions` *(أو `POST /api/v1/Prescription/{id}/dispense`)* | تنفيذ الصرف الكلي أو الجزئي وإصدار إيصال الصرف الثابت | `PROPOSED — مقترح` |
| `GET` | `/api/v1/Dispensing/History` | استرجاع سجل إيصالات الصرف للصيدلي أو المريض | `PROPOSED — مقترح` |
| `POST` | `/api/v1/Dispensing/SafetyCheck` | فحص التعارضات الدوائية والحساسية قبل إتمام الصرف | `PROPOSED — مقترح` |

**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل يمكن استكمال صرف ما تبقى من روشتة `PartiallyDispensed` من صيدلية أخرى مختلفة أم يجب قصرها؟ وهل محرك التداخلات الدوائية سيكون قاعدة بيانات/خدمة داخلية أم API خارجي؟

---

#### 3.4.3 OTC Dispensing | صرف الأدوية بدون روشتة (`OTC`)

**A. Current Status — الحالة الحالية**  
`BROKEN` + `NEEDS IMPROVEMENT`: `OTC/Create` يرجع **`403`** للصيادلة، ويستخدم حقل `doctorId` بالخطأ بدل `pharmacistId`، كما يفتقد تفاصيل الدواء المتعددة والإرشادات والأعراض ومرجع العملية.

**B. Existing Endpoints:** `/api/v1/OTC/*` (`GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList`).  
**C. Current Fields (`OTCDTO`):** `id`, `patientId`, `doctorId` *(مسيء الاستخدام)*, `name`, `description`, `note`, `results`, `statusId`, `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`, `date`.

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `pharmacistId` | `string` (`guid`) | Yes (from JWT) | استبدال `doctorId` بمعرّف الصيدلي الحقيقي المسجل. |
| `transactionReference` | `string` | Auto | رقم مرجعي لمعاملة الـ OTC (`OTC-2026-...`). |
| `activeIngredient`, `strengthDosageForm` | `string` | Optional | المادة الفعالة والتركيز والشكل الصيدلاني (مثل `Paracetamol 500 mg tablet`). |
| `dispensedQuantity`, `quantityUnit` | `number`, `string` | Yes | الكمية المصروفة والوحدة (`12 tablets`). |
| `patientSymptoms`, `reasonForDispensing`, `counselingNotes` | `string` | Optional | الأعراض وسبب الصرف وتوصيات الصيدلي للمريض (`526:10081`). |
| `pharmacyAddress`, `pharmacyPhone` | `string` | Optional | عنوان الفرع وهاتفه في سجل المريض. |
| `interactionAlertReviewed` | `boolean` | Yes | إقرار الصيدلي بمراجعة التنبيهات قبل الصرف. |
| `items[]` | Array of Objects | `To be confirmed` | دعم صرف أكثر من دواء OTC في طلب واحد (زر `+ Add Another Medication`). |

**E. Required Backend Changes:** إصلاح `403`, استبدال/تحويل `doctorId` لـ `pharmacistId` مستخرج من الـ Token، إضافة حقول الدواء والإرشادات والمراجعة، ودعم تعدد الأدوية إن لزم.  
**F. Missing Endpoints:** لا يوجد مسار جديد إلزامي.  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل يدعم الـ OTC صرفًا لمريض غير مسجل (`Walk-in`) أم يشترط ربط المعاملة بـ `patientId` مسجل في PulseID؟

---

#### 3.4.4 Pharmacist Dashboard, Pharmacy Patient Overview & Join Requests | لوحة الصيدلي، ملخص المريض للصيدلية، وطلبات الانضمام

**A. Current Status — الحالة الحالية**  
`MISSING`: لا توجد أي Endpoints في Swagger مخصصة للوحة تحكم الصيدلي، ولا لملخص المريض من منظور الصيدلي (`02 • Patient Medical Overview`), ولا لإدارة طلبات انضمام صيادلة لصيدلية (`PharmacistJoinRequestsSection` في `609:12396`).

**B. Existing Endpoints:** لا يوجد (`None` — يقتصر المتاح على `Prescription/GetAll` غير المفلتر).  
**C. Current Fields:** لا يوجد (`None`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (`PROPOSED — مقترح`)**

| Module | Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Pharmacist Dashboard** | `todaysDispensingCount`, `pendingPrescriptionsCount`, `patientsServedCount` | `integer` | Yes | بطاقات الأرقام الرئيسية في صفحة الصيدلي. |
| **Pharmacist Dashboard** | `pendingPrescriptionsPreview[]`, `recentPatients[]` | Array | Yes | جداول الروشتات المعلقة والمرضى مؤخرًا. |
| **Pharmacy Patient Overview** | `patientIdentity` (`maskedNationalId`), `bloodType`, `knownAllergies[]`, `chronicDiseases[]`, `currentMedications[]`, `medicalHistorySummary[]`, `surgeriesSummary[]` | Object / Arrays | Yes | الملخص السريري المصرح به للصيدلي للتحقق من أمان الأدوية قبل الصرف (`609:10593`). |
| **Join Requests** | `requestId`, `applicantPharmacistId`, `applicantName`, `pulseId`, `licenseNumber`, `specialty`, `status`, `submittedAt`, `decidedAt`, `attachments[]` | `string` / `date-time` | `To be confirmed` | طلبات انضمام صيادلة للعمل داخل الصيدلية مع أزرار `Approve`/`Reject`/`View Docs`. |

**E. Required Backend Changes:** إنشاء وحدة مسارات خاصة بلوحة الصيدلي وملخص المريض، وحسم نموذج طلبات الانضمام.  
**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/PharmacistDashboard/Overview` | إحصائيات وقوائم الصفحة الرئيسية للصيدلي | `PROPOSED — مقترح` |
| `GET` | `/api/v1/PharmacistDashboard/Patients/{patientId}/Summary` | ملخص الحالة الطبية المصرح بها للصيدلية | `PROPOSED — مقترح` |
| `GET` / `POST` | `/api/v1/Pharmacy/JoinRequests`, `.../approve`, `.../reject` | إدارة طلبات انضمام الصيادلة | `PROPOSED — مقترح` |

**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: من المقصود بإدارة `Pharmacist Join Requests`؟ هل يوجد كيان "مدير صيدلية" يوافق على انضمام صيادلة لفرعه، أم هي موافقة إدارية ضمن لوحة الإدارة فقط؟

---

### 3.5 Requests and Permissions | طلبات الصلاحيات والموافقات

*(تغطي: Access Requests, Approve/Reject/Revoke, View vs Edit, Categories, Expiration, Record Sharing)*

**A. Current Status — الحالة الحالية**  
`BROKEN` + `NEEDS IMPROVEMENT`:
- `Requests/Create` يرجع **`403`** للأطباء.
- نموذج `RequestsDTO` الحالي لا يحتوي سوى `{ id, patientId, doctorId, statusId, note, date }` — لا يدعم `View` vs `Edit`, ولا اختيار الفئات الطبية المطلوبة، ولا فئات الموافقة الجزئية من المريض، ولا تاريخ انتهاء الصلاحية، ولا سبب الرفض.
- الموافقة تُنفذ عبر `GET /api/v1/DashBoard/PatientsRequetsApprove` غير الآمن.
- الـ Backend لا يفرض فحص الموافقة (`Consent Gate`) قبل إرجاع تحاليل أو روشتات مريض لطبيب!
- مشاركة السجل (`Share Record` مع `24 hours / 7 days / 30 days` في `patient/[id]`) غير موجودة نهائيًا (`MISSING`).

**B. Existing Endpoints — الـ Endpoints الموجودة**

| Method | Endpoint | Current Result | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/Requests/GetAll` | `200` (بدون Auth!) | فلاتر `PatientId`/`StatusId` تحتاج تدقيقًا مع فرض هوية Caller. |
| `POST` | `/api/v1/Requests/Create` | **`403`** للطبيب | يجب إجبار `statusId = 1 (Pending)` دائمًا في الخادم. |
| `POST` | `/api/v1/Requests/Update`, `delete` | `BLOCKED` | لا تصلح لإدارة التحولات الحساسة (`Approve`/`Revoke`). |
| `GET` | `/api/v1/DashBoard/PatientsRequetsApprove` | غير آمن (`HTTP GET`) | **يجب حذفه واستبداله بـ `POST` للمريض فقط**. |
| `GET` | `/api/v1/RequestsStatusType/GetAll` | `200` (فارغ `0` صفوف!) | يجب تعبئته بالقيم (`1..5`). |

**C. Current Fields (`RequestsDTO`):** `id`, `patientId`, `doctorId`, `statusId`, `note`, `date`.

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `requestReference` | `string` | Auto | رقم مرجعي للطلب (مثل `REQ-2026-1042`). |
| `requesterId` / `requesterRole` | `string` (`guid`), `string` | Yes (from JWT) | دعم طلبات الطبيب والصيدلي (`Doctor \| Pharmacist`). |
| `permissionLevel` | `string` | Yes | مستوى الصلاحية المطلوب: `View` (قراءة فقط) \| `Edit` (قراءة + إضافة/تعديل في الفئات المصرح بها). |
| `requestedCategories[]` | `string[]` | Yes (`>= 1`) | الفئات المطلوبة: `conditions`, `allergies`, `medications`, `surgeries`, `lab_tests`, `radiology`, `prescriptions`, `diagnoses`, `medical_reports`, `otc_dispensing`, `consultations`. |
| `approvedCategories[]` | `string[]` | On Approve | الفئات التي وافق المريض عليها فعليًا (يمكن أن تكون مجموعة جزئية مما طلبه الطبيب كما في `ReviewApproveModal`). |
| `approvedPermissionLevel` | `string` | On Approve | يتيح للمريض تخفيض `Edit` إلى `View` عند القبول. |
| `reason` (`note`) | `string` | Yes | المبرر الطبي الموضح للمريض سبب الطلب. |
| `rejectionReason` / `decisionNote` | `string?` | Optional | سبب الرفض في `RejectRequestModal` أو ملاحظة القرار. |
| `expiresAt` | `date-time?` | Optional | تاريخ انتهاء صلاحية الموافقة تلقائيًا (`Expired` بعدها). |
| `createdAt` (`requestedAt`), `updatedAt` (`respondedAt` / `revokedAt`) | `date-time` | Server-set | توقيت إنشاء الطلب وآخر تحديث (القبول/الرفض/السحب). |
| **ShareLink (`PROPOSED`)** | `shareToken`, `expiresAt`, `includedCategories[]`, `ttlHours` (`24\|168\|720`) | Yes | لروابط المشاركة المؤقتة (`Share Record`) بدل الروابط المفتوحة بدون توكن. |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] استبدال `GET PatientsRequetsApprove` بـ `POST` صريحة للـ Approve, Reject, Revoke, وCancel مع فرض هوية المريض (`patientId == jwt.UserId`) للقرارات، والطبيب فقط للإلغاء (`Pending`).
- [ ] منع مقدم الطلب من اعتماد طلبه أو إنشاء طلب بحالة `Approved` مباشرة (`statusId = 1` إجباريًا عند `Create`).
- [ ] بناء **Middleware / Authorization Filter** يفحص الموافقة النشطة (`status == Approved` وغير منتهية وغير مسحوبة) ومستوى الصلاحية (`View` vs `Edit`) والفئة الطبية في **كل** عمليات قراءة أو تعديل السجلات الطبية والملفات والتحليلات!
- [ ] إنشاء نظام روابط المشاركة المؤقتة (`ShareLinks`) بتوكن عشوائي مشفر وصلاحية محددة (`24h`/`7d`/`30d`) وإمكانية الإلغاء الفوري.

**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/Requests/{id}/approve` | موافقة المريض مع اختيار الفئات، الصلاحية، والمدة | `PROPOSED — مقترح` |
| `POST` | `/api/v1/Requests/{id}/reject` | رفض المريض للطلب مع ذكر سبب اختياري | `PROPOSED — مقترح` |
| `POST` | `/api/v1/Requests/{id}/revoke` | سحب المريض لموافقة سارية فورًا | `PROPOSED — مقترح` |
| `POST` | `/api/v1/Requests/{id}/cancel` | إلغاء الطبيب لطلب `Pending` أرسله مسبقًا | `PROPOSED — مقترح` |
| `POST`/`GET` | `/api/v1/ShareLinks/Create`, `GET /api/v1/ShareLinks/{token}`, `POST .../revoke` | إنشاء، فتح، وإلغاء روابط المشاركة المؤقتة | `PROPOSED — مقترح` |

**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل يستطيع الطبيب المصرح له فقط (`View`/`Edit`) توليد `ShareLink` لمريض أم تقتصر ميزة توليد الروابط على المريض نفسه أو بإذن خاص؟

---

### 3.6 Dashboards and Directories | لوحات التحكم والأدلة

#### 3.6.1 Patient Dashboard, Doctor Dashboard & Directories | لوحات المريض والطبيب والأدلة والبحث

**A. Current Status — الحالة الحالية**  
`BROKEN` + `MISSING`:
- **Doctor Dashboard (`GetDoctorsDashBoard`):** ينهار بـ **`HTTP 500`**. وباقي نقاط `DashBoard` تعود بـ `{ code: 200, data: null }`.
- **Patient Directory & Search (`DashBoard/GetPatients`, `Patient/GetAll`):** `Patient/GetAll` مفتوح بدون Auth ويسرب بيانات `24` مستخدمًا مع كلمات المرور، و`DashBoard/GetPatients` يرجع `200` بدون Auth و`data: null` عند البحث عن مرضى جدد.
- **Doctor Directory (`Doctor/GetAll`):** يعرض نفس الـ `24` مستخدمًا (المرضى والأطباء والصيادلة مختلطين بدون فلترة `TypeId = 2`).
- **Patient Home Dashboard (`/patient`):** لا يوجد Endpoint يجمع `Recent Medical Activity`؛ وبطاقة `5,000 Steps` استاتيكية.
- **Pharmacist Dashboard:** غير موجود نهائيًا (`Section 3.4.4`).

**B. Existing Endpoints — الـ Endpoints الموجودة**

| Method | Endpoint | Current Result | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/DashBoard/GetDoctorsDashBoard` | **`500`** | ينكسر إذا كان للطبيب 0 مرضى/طلبات. |
| `GET` | `/api/v1/DashBoard/DoctorsRequestsStatusTypeCount` | `200 { data: null }` | يجب إرجاع أعداد حقيقية (`{pending: 0, approved: 0, rejected: 0}`). |
| `GET` | `/api/v1/DashBoard/GetDoctorsPatientsRequets` | `200 { data: null }` | يجب إرجاع مصفوفة `[]` مع فحص `Id` و`StatusId`. |
| `GET` | `/api/v1/DashBoard/GetDoctorsPatients` | `200 { data: null }` | قائمة مرضى الطبيب المصرح بهم فقط مع البحث والصفحات. |
| `GET` | `/api/v1/DashBoard/GetPatients?SearchWord=...` | `200` (**بدون Auth!**) / `{ data: null }` | للبحث بالرقم القومي (`14` رقمًا) أو `PulseId` أو الاسم. |
| `GET` | `/api/v1/DashBoard/GetPatientDetailsById?Id=...` | `200 { data: null }` | يجب أن يلتزم بالـ Consent ويحضر الفئات المصرح بها فقط. |
| `GET` | `/api/v1/Patient/GetAll`, `Doctor/GetAll` | `200` (بدون Auth + تسريب كلمات مرور + خلط أدوار) | يجب حمايتها وعزل `TypeId=1` عن `TypeId=2`. |

**C. Current Fields — الحقول الموجودة حاليًا:**  
لا توجد Response Schemas موثقة في Swagger (`resp200 = []` فارغة في الـ `127` عملية!).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة**

| Area | Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Doctor Home KPIs** | `totalAuthorizedPatients`, `newPatientsThisMonth`, `pendingRequestsCount`, `recentlyAccessedCount24h` | `integer` | Yes | أرقام الكروت الثلاثة في شاشة الطبيب الرئيسية (`423:4193`). |
| **Safe Patient Lookup (`GetPatients`)** | `patientId`, `pulseId`, `fullNameEn`, `fullNameAr`, `age`, `gender`, `maskedNationalId`, `consentStatus`, `activeRequestId` | `string` / `integer` | Yes | إظهار هوية كافية للتأكد من المريض **قبل الموافقة** بدون تسريب رقم هاتفه أو عنوانه أو أمراضه! |
| **Doctor Patient Details** | `patientHeader`, `visitsSummary` (`totalVisits`, `firstVisitDate`, `lastVisitDate`, `totalPrescriptions`, `totalDiagnoses`), `sharedCategories[]`, + البيانات المصرح بها فقط | Object | Yes | تغذية `/doctor/patient/[id]` بأمان ووفقًا لصلاحيات المريض. |
| **Search & Pagination** | `search`, `pageNumber`, `pageSize`, `sortBy`, `sortDir` | Query Params | Yes | دعم البحث بـ National ID (تطابق تام 14 رقم) أو Pulse ID أو الاسم (Contains). |

**E. Required Backend Changes — المطلوب من الباك إند**
- [ ] إصلاح `HTTP 500` في `GetDoctorsDashBoard` وإرجاع أصفار ومصفوفات فارغة `[]` بدل `data: null`.
- [ ] تأمين `GetPatients` بـ `[Authorize(Roles = "Doctor,Pharmacist")]` وإخفاء البيانات الطبية والتفاصيل الحساسة قبل وجود موافقة مريض.
- [ ] عزل `Patient/GetAll` (`TypeId == 1`، وقصره على Admin) عن `Doctor/GetAll` (`TypeId == 2` للمرضى والأدلة).
- [ ] دعم بحث دقيق بالرقم القومي و`PulseId` والاسم في الأطباء والصيادلة.

**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/Patient/RecentActivity` | تجميع أحدث الروشتات والتحاليل والأشعة والتشخيصات للشاشة الرئيسية للمريض | `PROPOSED — مقترح` |

**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل بطاقة `Walk 5,000 Steps` على شاشة المريض الرئيسية ستبقى ميزة تحفيزية استاتيكية في هذا الإصدار أم مطلوب Endpoint لتتبع الخطوات الصحية؟

---

### 3.7 Additional Features | ميزات إضافية مطلوبة

كل الميزات التالية مطلوبة في Figma وكود الـ Frontend، ووضعها الحالي **`MISSING` بالكامل في Swagger**.

#### 3.7.1 Secure File Storage & DICOM Support | تخزين الملفات الآمن ودعم DICOM

**A. Current Status — الحالة الحالية**  
`MISSING` (بجانب تعطل رفع ملفات KYC في `Registration` بـ `500`، ولا توجد أي خدمة ملفات لتقارير التحاليل والأشعة والتاريخ المرضي وملفات DICOM `.dcm`).

**B. Existing Endpoints:** لا يوجد (`None`).  
**C. Current Fields:** لا يوجد (`None` — عدا اسم/مسار فارغين داخل `UserAddUpdateDTO`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (`PROPOSED — مقترح`)**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `file` | Binary (`multipart/form-data`) | Yes | الملف المرفوع (`PDF`, `PNG`, `JPG`, أو دراسة `.dcm`). |
| `category` | `string` (`enum`) | Yes | نوع المرفق (`kyc_license`, `kyc_id`, `lab_report`, `radiology_pdf`, `radiology_dicom`, `medical_history`). |
| `patientId` / `entityId` | `guid?` / `string?` | Conditional | ربط الملف بالمريض والسجل السريري المرتبط لتطبيق فحص الموافقات. |
| `fileId`, `fileName`, `contentType`, `sizeBytes`, `sha256Checksum` | `string` / `integer` | Server-set | البيانات الوصفية للملف والتحقق من عدم تعديله (`8f4a...92b1` في Figma). |
| `downloadUrl` / `uploadedAt` | `string` / `date-time` | Server-set | رابط تحميل مؤقت محمي أو مسار Stream وتاريخ الرفع. |

**E. Required Backend Changes:**
- [ ] تخزين الملفات خارج نظام ملفات الحاوية المؤقت (مثل Cloud Storage / S3) لتعمل بثبات على Cloud Run.
- [ ] فرض فحص الـ MIME Type والحجم (حتى `10 MB` للمستندات، ودعم أحجام أكبر لـ DICOM مثل `50–100 MB`) والتحقق من صلاحية المريض (`Consent Gate`) قبل التحميل.

**F. Missing Endpoints — الـ Endpoints المطلوب إضافتها**

| Suggested Method | Suggested Endpoint | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/Files/Upload` | رفع ملف جديد (`multipart/form-data`) والحصول على `fileId` | `PROPOSED — مقترح` |
| `GET` | `/api/v1/Files/{fileId}`, `/api/v1/Files/{fileId}/download` | قراءة بيانات الملف وتحميله بعد التحقق من الصلاحية | `PROPOSED — مقترح` |
| `DELETE` | `/api/v1/Files/{fileId}` | حذف مرفق حسب الصلاحيات | `PROPOSED — مقترح` |

**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: ما الحد الأقصى المعتمد لملفات `.dcm`، وهل تتطلب ملفات DICOM معالجة من السيرفر أم تحميل الملف الثنائي مباشرة للـ Viewer في المتصفح؟

---

#### 3.7.2 Activity & Audit Logs | سجل النشاط والتدقيق الطبي

**A. Current Status — الحالة الحالية**  
`MISSING` — تعرض شاشات الطبيب والمريض (`Figma 423:6585` و`patient/[id]`) سجل تدقيق زمنيًا غير قابل للتعديل لكل قراءة أو تعديل أو إضافة.

**B. Existing Endpoints / C. Current Fields:** لا يوجد (`None`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (`PROPOSED — مقترح`)**

| Field Name | Data Type (if known) | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `auditId`, `patientId` | `string`, `guid` | Server-set | المعرّف والربط بالمريض. |
| `actorUserId`, `actorName`, `actorRole` | `guid`, `string` | Server-set | من نفذ العملية ودوره (`Doctor` / `Patient` / `Pharmacist`). |
| `actionType`, `entityType`, `entityId` | `string` | Server-set | نوع الحدث (`ConsultationSigned`, `RecordAdded`, `RecordUpdated`, `AccessApproved`, `AccessRevoked`). |
| `reasonForChange` | `string?` | Conditional | سبب التعديل المدون في واجهة الطبيب (`Figma 423:6579`). |
| `previousValueJson`, `newValueJson`, `timestampUtc` | `string`, `date-time` | Server-set | لقطة القيمة السابقة والجديدة وتاريخ العملية بدقة التوقيت الزمني. |

**E. Required Backend Changes:** تسجيل تلقائي غير قابل للحذف أو التعديل (`Immutable Audit Trail`) عند كل عملية كتابة أو تغيير صلاحية.  
**F. Missing Endpoints:** `GET /api/v1/AuditLogs?patientId=...` (`PROPOSED — مقترح`).  
**G. Questions / Decisions:** لا يوجد.

---

#### 3.7.3 AI Medical Assistant & Prescription OCR | المساعد الطبي الذكي ومسح الروشتات OCR

**A. Current Status — الحالة الحالية**  
`MISSING` — جميع الشاشات الأربع للـ AI وOCR في واجهة المريض والطبيب والصيدلي تعمل بردود تجريبية داخل الـ Frontend (`setTimeout` و`if/else`).

**B. Existing Endpoints / C. Current Fields:** لا يوجد (`None`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (`PROPOSED — مقترح`)**

| Capability | Field Name | Data Type | Required? | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **AI Query** | `patientId`, `conversationId?`, `question` | `guid`, `string` | Yes | سؤال الطبيب أو الصيدلي أو المريض عن الملف الطبي. |
| **AI Response** | `answerMarkdown`, `citations[]`, `missingInformationFlags[]`, `restrictedCategoriesNotice?`, `disclaimer` | `string` / Array | Yes | الإجابة موثقة بمصادر (`sourceType, recordId, label, date`) مع تنبيه واضح عند غياب موافقة فئات معينة. |
| **OCR Request** | `file`, `documentType` (`prescription \| lab_report \| other`) | Binary, `string` | Yes | صورة أو PDF للروشتة أو التحليل. |
| **OCR Response** | `extractedMedications[]` / `extractedMarkers[]`, `confidenceScore`, `rawText` | Array / `number` | Yes | مسودة مهيكلة يراجعها المستخدم قبل الحفظ الفعلي في قاعدة البيانات. |

**E. Required Backend Changes:**
- [ ] **شرط أمني حرج للـ AI:** استرجاع السياق الطبي (RAG) يجب أن يقتصر **فقط** على السجلات المصرح بها عبر الموافقة النشطة للمتصل، ولا يُستنتج أي تشخيص جديد.

**F. Missing Endpoints:** `POST /api/v1/AiAssistant/Query`, `GET /api/v1/AiAssistant/History`, `POST /api/v1/Ocr/Extract` (`PROPOSED — مقترح`).  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: هل سيُبنى محرك الـ AI والـ OCR داخل نفس خادم ASP.NET Core أم كـ Microservice منفصل؟

---

#### 3.7.4 Contact Us & Newsletter | نموذج تواصل معنا والنشرة البريدية

**A. Current Status — الحالة الحالية**  
`MISSING` — كل من نموذج `/contact` ونموذج الاشتراك في الـ Footer يعملان محليًا بدون أي طلب HTTP.

**B. Existing Endpoints / C. Current Fields:** لا يوجد (`None`).

**D. Missing / Required Fields — الحقول الناقصة والمطلوبة (`PROPOSED — مقترح`)**

| Feature | Field Name | Data Type | Required? | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Contact Us** | `name`, `email`, `role`, `subject`, `message` | `string` | Yes | بيانات رسالة الدعم أو الشراكة من صفحة `/contact`. |
| **Newsletter** | `email` | `string` | Yes | البريد المشترك في التحديثات والنشرات الأمنية بالـ Footer. |

**E. Required Backend Changes:** حفظ الطلبات والاشتراكات مع منع التكرار والـ Rate Limiting، وإرسال إشعار لبريد الدعم (`Admin@pulseideg.com`).  
**F. Missing Endpoints:** `POST /api/v1/Public/Contact`, `POST /api/v1/Public/Newsletter/Subscribe` (`PROPOSED — مقترح`).  
**G. Questions / Decisions:** `NEEDS CONFIRMATION — يحتاج تأكيد`: يرجى توحيد البريد الرسمي المعتمد (`Admin@pulseideg.com` في الكود مقابل `admin@pulseidegypt.com` في Figma).

---

## Section 4 — Endpoint Inventory | قائمة الـ APIs الكاملة

تم فصل الـ Endpoints بدقة إلى 5 قوائم منفصلة حتى لا تختلط المسارات الفعلية في `Swagger` بالمسارات المقترحة.

### 4.1 Existing and Working (With Documented Caveats) | مسارات موجودة وتعمل بشروط

| Method | Endpoint | Purpose (Arabic) | Current Status | Authentication | Required Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/Registration/Registration` | تسجيل مريض/طبيب/صيدلي | `PARTIALLY WORKING` (بدون ملفات/FKs) | Public (`AllowAnonymous`) | إصلاح `500` للملفات وFKs، حذف `password` من الرد، منع التكرار `409`، تعبئة `userId`. |
| `POST` | `/api/v1/Users/Login` | تسجيل الدخول الموحد | `PARTIALLY WORKING` | Public (`AllowAnonymous`) | إضافة `sub`/`role`/`iss`/`aud` في JWT، تعبئة `email`/`userName`, إرجاع `401` للخطأ. |
| `GET` | `/api/v1/Patient/getById` | جلب بيانات مريض بالمعرّف | `WORKING` (أمنيًا غير محمي) | Must require `[Authorize]` | تفعيل الحماية + إرجاع `404` لغير الموجود. |
| `GET` | `/api/v1/Doctor/getById` | جلب بيانات طبيب/صيدلي | `WORKING` (يخلط الصيدلي) | Must require `[Authorize]` | تفعيل الحماية، عزل الصيادلة، إضافة الحقول المهنية و`404`. |
| `GET` | `/api/v1/AllergyMenu/GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList` | إدارة الحساسيات | `PARTIALLY WORKING` (بلا حماية) | Must require `[Authorize]` | تفعيل الحماية، إصلاح `Filter.PatientId` والـ Pagination، توسيع DTO. |
| `GET` | `/api/v1/ChronicDiseases/*` (6 ops) | إدارة الأمراض المزمنة | `PARTIALLY WORKING` (بلا حماية) | Must require `[Authorize]` | تفعيل الحماية، إصلاح `Filter.PatientId` والـ Pagination، توسيع DTO. |
| `GET` | `/api/v1/CurrentMedications/*` (6 ops) | إدارة الأدوية الحالية | `PARTIALLY WORKING` (بلا حماية) | Must require `[Authorize]` | تفعيل الحماية، إصلاح `Filter.PatientId` والـ Pagination، توسيع DTO. |
| `GET` | `/api/v1/PreviousSurgicalProcedures/*` (6 ops) | إدارة العمليات الجراحية | `PARTIALLY WORKING` (بلا حماية) | Must require `[Authorize]` | تفعيل الحماية، إصلاح `Filter.PatientId` والـ Pagination، توسيع DTO. |

### 4.2 Existing but Broken | مسارات موجودة لكنها معطلة حاليًا

| Method | Endpoint | Purpose (Arabic) | Current Status | Authentication | Required Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/Patient/AuthenticatUser` | ثغرة دخول بدون تحقق | `BROKEN` (ثغرة حرجة) | None (`200` دائمًا!) | **حذف نهائي فوري**. |
| `POST` | `/api/v1/Patient/Create` | إنشاء سجل مريض | `BROKEN` (`400` بلا `Id`, `userId: null`) | Open / Unlinked | إغلاقه للـ Admin فقط أو توحيده مع `Registration`. |
| `POST` | `/api/v1/Doctor/Create` | إنشاء طبيب/صيدلي | `BROKEN` (`400` بلا `Id`, `500` ملفات) | Open / Unlinked | نفس المعالجة؛ توحيد التسجيل عبر `Registration`. |
| `POST` | `/api/v1/Patient/Update`, `/api/v1/Doctor/Update` | تعديل الملف الشخصي | `BROKEN` (`200` لكن يمسح `userId: null`) | Unverified write | الحفاظ على `userId` وتنظيف `Doctor/Update` من الحقول الثنائية داخل JSON. |
| `POST` | `/api/v1/PastMedicalHistory/Create` | إضافة تاريخ مرضي | `BROKEN` (`500`) | None (`500`) | إصلاح الـ `500` وتوحيده مع `MedicalHistory` بـ `patientId`. |
| `POST` | `/api/v1/EmergencyContact/Create` | إضافة جهة طوارئ | `BROKEN` (`500`) | None (`500`) | إصلاح `500`، فرض الحماية، تصحيح `relationship`. |
| `GET` | `/api/v1/DashBoard/GetDoctorsDashBoard` | لوحة تحكم الطبيب | `BROKEN` (`500`) | Must require `Doctor` | إصلاح الكسر وإرجاع إحصائيات بأصفار عند خلو الحساب. |
| `GET` | `/api/v1/DashBoard/PatientsRequetsApprove` | قبول/رفض الطلب بـ `GET` | `BROKEN` (تصميم غير آمن) | Missing Patient gate | استبداله بـ `POST .../approve` و`/reject` للمريض فقط. |
| `POST` | `/api/v1/LabTests/Create`, `RadiologyTests/Create`, `MedicalDiagnoses/Create`, `MedicalHistory/Create`, `Prescription/Create`, `OTC/Create`, `Requests/Create` | إنشاء السجلات السريرية والطلبات | `BROKEN` (**`403`** للمهنيين الموثقين!) | Required (`Doctor` / `Pharmacist`) | إصلاح أذونات الـ Claims/KYC للسماح للطبيب/الصيدلي بالكتابة ضمن الـ Consent. |

### 4.3 Existing but Incomplete | مسارات موجودة وتحتاج إكمال وتنظيف

| Method | Endpoint | Purpose (Arabic) | Current Status | Authentication | Required Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/Patient/GetAll`, `/api/v1/Doctor/GetAll` | قوائم المرضى والأطباء | `NEEDS IMPROVEMENT` (بلا Auth + تسريب Password + خلط أدوار) | Admin / Scoped Directory | إغلاق `Patient/GetAll` للـ Admin، إزالة `password`، وفلترة `TypeId`. |
| `GET` | `/api/v1/Countries/GetAll`, `States/GetAll`, `Citys/GetAll`, `RequestsStatusType/GetAll` | القوائم الجغرافية والحالات | `NEEDS IMPROVEMENT` (فارغة أو بها `"string"` وفلاتر مكسورة) | Public (Geo) / Auth (Status) | تعبئة البيانات الحقيقية، حذف `"string"`، إصلاح `Filter.StateId/CountryId`. |
| `POST` | `/api/v1/{Countries,States,Citys,RequestsStatusType}/{Create,Update,delete,DeleteList}` | تعديل القوائم المرجعية | `NEEDS IMPROVEMENT` (مكشوفة بدون Admin Gate) | Must be `Admin` ONLY | تقييدها بدور `Admin` فقط. |
| `GET` | `/api/v1/DashBoard/GetPatients`, `GetDoctorsPatients`, `GetDoctorsPatientsRequets`, `DoctorsRequestsStatusTypeCount`, `GetPatientDetailsById` | البحث ولوحات وبيانات المريض | `NEEDS IMPROVEMENT` (`GetPatients` بلا Auth؛ ترجع `data: null`) | Required (`Doctor`/`Pharmacist`) | تأمين البحث، إرجاع كائنات بدل `null`، وتطبيق Consent Filter على `GetPatientDetailsById`. |
| `GET`/`POST` | `/api/v1/LabTests/*`, `RadiologyTests/*`, `MedicalDiagnoses/*`, `MedicalHistory/*`, `Prescription/*`, `OTC/*`, `Requests/*` | باقي عمليات القراءة والتحديث والحذف | `NEEDS IMPROVEMENT` (حقول ناقصة و`pharmacy*` خاطئة) | Required + Consent | تحديث DTOs، إزالة `pharmacy*` من غير الصيدلية، وتفعيل الفلترة والـ Consent. |

### 4.4 Proposed New Endpoints | المسارات الجديدة المقترحة (`PROPOSED — مقترح`)

> **ملاحظة مهمة:** جميع المسارات التالية مقترحة بناءً على فجوات Figma والـ Frontend وليست موجودة حاليًا في Swagger؛ يُرجى من مطور الـ Backend اعتماد التسميات النهائية قبل التنفيذ.

| Method | Suggested Endpoint | Purpose (Arabic) | Proposed Status | Suggested Auth | Required Scope |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/BloodType/GetAll` | قائمة فصائل الدم الثمانية | `PROPOSED — مقترح` | Public | تعبئة فصائل الدم (`O+` إلخ). |
| `GET` | `/api/v1/GenderType/GetAll` | قائمة النوع (ذكر / أنثى) | `PROPOSED — مقترح` | Public | دعم نماذج التسجيل والبروفايل. |
| `POST` | `/api/v1/Auth/Otp/Send`, `.../Verify` | إرسال والتحقق من رمز OTP | `PROPOSED — مقترح` | Public | التحقق من رقم الموبايل وإرجاع Token تحقق. |
| `POST` | `/api/v1/Auth/Password/Forgot`, `.../Reset` | استعادة كلمة المرور | `PROPOSED — مقترح` | Public | عبر OTP/Token مؤقت. |
| `GET`/`POST` | `/api/v1/Pharmacist/getById`, `.../Update`, `.../GetAll` | إدارة حسابات الصيادلة منفصلة | `PROPOSED — مقترح` | `Pharmacist` / `Admin` | فصل `TypeId = 3` بحقول الصيدلية. |
| `POST`/`GET`/`DEL` | `/api/v1/Files/Upload`, `/Files/{id}/download`, `/Files/{id}` | رفع وتحميل الوثائق وDICOM | `PROPOSED — مقترح` | Authorized + Consent | ربط الرخص والتحاليل والأشعة والتاريخ المرضي. |
| `GET`/`POST` | `/api/v1/Practitioner/Documents` | إدارة مستندات توثيق الطبيب/الصيدلي | `PROPOSED — مقترح` | `Doctor` / `Pharmacist` | إضافة/تحديث/عرض وثائق KYC. |
| `POST` | `/api/v1/Requests/{id}/approve`, `/reject`, `/revoke`, `/cancel` | دورة موافقات المريض الآمنة | `PROPOSED — مقترح` | `Patient` (أو `Doctor` للـ cancel) | استبدال `GET PatientsRequetsApprove`. |
| `GET`/`POST` | `/api/v1/Consultations/*`, `/api/v1/FollowUps/*` | الزيارات الطبية وخطط المتابعة | `PROPOSED — مقترح` | `Doctor` (Edit) / `Patient` (Read) | تغذية `VisitHistory` و`Follow-up`. |
| `POST`/`GET` | `/api/v1/Dispensing/Prescriptions`, `/Dispensing/History`, `/SafetyCheck` | الصرف الدوائي والجزئي وفحص الأمان | `PROPOSED — مقترح` | `Pharmacist` / `Patient` (Read) | إصدار إيصالات الصرف وتتبع الكميات المتبقية. |
| `GET` | `/api/v1/PharmacistDashboard/Overview`, `.../Patients/{id}/Summary` | لوحة الصيدلي وملخص المريض | `PROPOSED — مقترح` | `Pharmacist` | KPIs وملخص الحساسية والأمراض للصرف الآمن. |
| `GET`/`POST` | `/api/v1/Pharmacy/JoinRequests/*` | طلبات انضمام الصيادلة | `PROPOSED — مقترح` + `NEEDS CONFIRMATION` | `PharmacyManager` / `Admin` | اعتماد/رفض طلبات الانضمام. |
| `POST`/`GET` | `/api/v1/ShareLinks/Create`, `GET .../ShareLinks/{token}`, `POST .../revoke` | روابط مشاركة السجلات المؤقتة | `PROPOSED — مقترح` | Auth (إنشاء) / Token (فتح) | مشاركة محدودة بوقت (`24h`/`7d`/`30d`). |
| `GET` | `/api/v1/AuditLogs`, `/api/v1/Patient/RecentActivity` | سجل التدقيق الطبي والنشاط الحديث | `PROPOSED — مقترح` | `Patient` / Authorized `Doctor` | تتبع القراءات والتعديلات والأحداث. |
| `POST` | `/api/v1/AiAssistant/Query`, `/api/v1/Ocr/Extract` | المساعد الطبي RAG واستخراج OCR | `PROPOSED — مقترح` | Authorized + Consent | قصر نتائج الذكاء الاصطناعي على البيانات المصرح بها. |
| `POST` | `/api/v1/Public/Contact`, `/api/v1/Public/Newsletter/Subscribe` | تواصل معنا والنشرة البريدية | `PROPOSED — مقترح` | Public | استبدال الحالات الوهمية في الموقع العام. |

### 4.5 Redundant / Deprecated Endpoints | مسارات مكررة يُوصى بتوحيدها أو إزالتها

| Method | Endpoint | Purpose (Arabic) | Current Issue | Action Recommended |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/Patient/AuthenticatUser` | مسار دخول بدون تحقق | ثغرة أمنية خطيرة | **حذف فوري (`Delete Immediately`)**. |
| `POST` | `/api/Users`, `/api/Patient`, `/api/v1/Patient/Login` | مسارات دخول مكررة | تكرار مطابق لـ `/api/v1/Users/Login` | إيقاف وتوحيد الدخول في `Users/Login`. |
| `POST` | `/api/v1/Patient/Create`, `/api/v1/Doctor/Create` | مسارات إنشاء حساب بديلة | تطلب `Id` يدويًا ولا تربط Identity بسلاسة | قصرها على Admin أو إلغاؤها لصالح `Registration`. |
| `ALL` | `/api/v1/PastMedicalHistory/*` | مسار التاريخ المرضي المكرر | يعطل `500` ويستخدم `userId` وتكرار لـ `MedicalHistory` | دمجه في `MedicalHistory` وتعطيل المكرر (`Deprecated`). |
| `GET` | `/api/v1/DashBoard/PatientsRequetsApprove` | موافقة عبر `GET` | خطر CSRF وخلط بالـ Verbs | استبداله بـ `POST /Requests/{id}/approve` و`/reject`. |

---

## Section 5 — Database and DTO Requirements | متطلبات قاعدة البيانات والـ DTOs

### 5.1 Entity & DTO Changes Summary — التغييرات المطلوبة على الكيانات

| Entity | Current Problem | Required Fields / Changes | Notes |
| :--- | :--- | :--- | :--- |
| **`Users` / `Patient` / `Doctor` / `Pharmacist`** | خلط الأطباء بالصيادلة، فقد `userId` عند التعديل، تسريب `password`، غياب الحقول المهنية والصيدلانية، وحقول `binary` داخل JSON. | إضافة `specialty`, `professionalTitle`, `hospitalAffiliation`, `clinicPhone`, `verificationStatus`, `pharmacyName`, `pharmacyType`, `registrationId`, `pharmacyAddress`, `agreedToTermsAt`. | استبعاد `password` من أي DTO قراءة؛ الحفاظ على `userId` في Update. |
| **Reference Tables (`Countries`, `States`, `Citys`, `BloodTypes`, `GenderTypes`, `RequestsStatusTypes`)** | فارغة أو تحتوي صفوف `"string"`، وبعضها مفقود من API (`BloodType`, `GenderType`). | إضافة جدول/API لـ `BloodTypes` (`1..8`) و`GenderTypes` (`1..2`)، تعبئة مصر + `27` محافظة + المدن بـ `stateId` صحيح + حالات الطلب (`1..5`). | تنظيف بيانات الاختبار وضبط ترجمة `NameEn`/`NameAr`. |
| **`AllergyMenu`** | 4 حقول فقط بدون تفاصيل طبية، والفلترة معطلة. | إضافة `allergyCategory`, `reactionType`, `reactionDescription`, `severity`, `emergencyWarning`, `clinicalStatus`, `verificationSource`. | فرض `Filter.PatientId` والأمان. |
| **`ChronicDiseases`** | 4 حقول فقط بدون طبيب أو علاج أو قراءات. | إضافة `clinicalStatus`, `primaryPhysician`, `assignedTherapy`, `triggers` (JSON/Table), `emergencyProtocol`, `verificationSource` + حقول القراءة والجهاز (`To be confirmed`). | — |
| **`CurrentMedications`** | 4 حقول فقط بدون جرعة أو تكرار. | إضافة `dosage`, `dosePerUse`, `frequency`, `route`, `indication`, `therapyType`, `administrationInstructions`, `prescribingDoctor`, `dispensingPharmacy`, `prescriptionStatus`, `linkedPrescriptionId`. | — |
| **`PreviousSurgicalProcedures`** | 4 حقول فقط. | إضافة `surgicalTechnique`, `hospitalName`, `hospitalDepartment`, `operatingSurgeon`, `surgeonTitle`, `reasonForSurgery`, `recoveryStatus`, `recoveryNotes`. | — |
| **`MedicalHistory` & `PastMedicalHistory`** | ازدواجية كيانين؛ `PastMedicalHistory` يرجع `500` ويستخدم `userId`؛ و`MedicalHistory` به `pharmacy*`. | توحيدهم في `MedicalHistory` بـ `patientId` وإزالة `pharmacy*`، إضافة `authoredByRole`, `clinicianName`, `specialty`, `treatmentSummary`, `recoveryStatus`, `startDate`, `endDate`, `attachmentFileIds`. | — |
| **`EmergencyContact`** | يرجع `500` عند الإضافة والـ DTO به خطأ `relationShip`. | تصحيح `relationship`, إضافة `isPrimary`, `email` (اختياري)، وإصلاح حفظ الـ EF Core. | — |
| **`LabTests` + `LabBiomarkers` (`PROPOSED`)** | DTO مسطح بدون مؤشرات فرعية أو أولوية. | إضافة `recordCode`, `priority`, `clinicalIndication`, `dueByDate`, `collectedAt` + جدول تابع `LabBiomarkers` (`markerName, resultValue, numericValue, unit, referenceRange, flag`) + ربط `Attachments`. | علاقة `1 LabTest -> N LabBiomarkers`. |
| **`RadiologyTests`** | ينقصه نوع الأشعة والمنطقة والتمييز بين findings/impression ومرفقات DICOM. | إضافة `studyCode`, `modality`, `bodyArea`, `priority`, `findings`, `impression`, `radiologistLicense`, `reportFinalizedAt`, + ربط `Attachments` (`.pdf` و`.dcm`). | — |
| **`MedicalDiagnoses`** | يحتوي حقول `pharmacy*` الخاطئة وينقصه `ICD-10`. | حذف `pharmacy*`، إضافة `diagnosisCode`, `icd10Code`, `clinicalStatus` (`Active`/`Resolved`), `facilityName`, `followUpPlan`, `linkedVisitId`. | — |
| **`Consultations` & `FollowUps` (`PROPOSED`)** | غير موجودتين نهائيًا في قاعدة البيانات/Swagger. | إنشاء `Consultations` (`visitCode, patientId, doctorId, facilityName, consultationType, visitDateTime, chiefComplaintSymptoms, diagnosisSummary, icd10Code, clinicalNotes, recommendations, nextAppointmentDateTime`) و`FollowUps`. | ترتبط بهما الروشتات والطلبات السريرية. |
| **`Prescription` + `PrescriptionItems` + `DispensingTransactions` (`PROPOSED`)** | حقل دواء نصي واحد فقط بلا عناصر متعددة ولا تتبع كميات الصرف. | تقسيم إلى `Prescription` (Header: `rxNumber, patientId, doctorId, visitId, issueDate, expirationDate, status`) + `PrescriptionItems` (`medicationName, activeIngredient, dosage, quantity, frequency, duration, instructions, dispensedQuantity`) + `DispensingTransactions`. | يدعم الصرف الجزئي وتوثيق الصيدلي ومراجعة الحساسية. |
| **`OTC`** | يستخدم `doctorId` للصيدلي ويفتقد تفاصيل الدواء والتوعية. | تحويل `doctorId` -> `pharmacistId`، إضافة `transactionReference`, `activeIngredient`, `strengthDosageForm`, `dispensedQuantity`, `patientSymptoms`, `reasonForDispensing`, `counselingNotes`, `interactionAlertReviewed`, وعناصر متعددة اختياريًا. | — |
| **`Requests` (`Consent`)** | 6 حقول لا تحدد الفئات أو الصلاحيات أو المدة. | إضافة `requestReference`, `requesterId`, `requesterRole`, `permissionLevel` (`View\|Edit`), `requestedCategories[]`, `approvedCategories[]`, `approvedPermissionLevel`, `rejectionReason`, `expiresAt`, `respondedAt`, `revokedAt`. | يمثل مصدر الحقيقة في Middleware الصلاحيات. |
| **`Files` / `ShareLinks` / `AuditLogs` / `JoinRequests` (`PROPOSED`)** | غير موجودة في قاعدة البيانات حاليًا. | جداول مخصصة لبيانات الملفات الثنائية وروابط المشاركة المؤقتة وسجل التدقيق وطلبات انضمام الصيادلة. | — |

### 5.2 Core Entity Relationships — العلاقات المقترحة والمطلوبة بين الكيانات

> هذه العلاقات توضح الارتباطات المنطقية المطلوبة لدعم شاشات النظام (بعضها قائم جزئيًا عبر `patientId` وبعضها **مقترح `PROPOSED — مقترح`** لاستكمال النقص):

- `Patient (1) ──> (N)` **Medical Information** (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`, `MedicalHistory`, `EmergencyContact`).
- `Patient (1) ──> (N)` **Medical Records** (`LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `Prescription`, `OTC`, `Files`).
- `Doctor (1) ──> (N)` **Consultations** (مع المريض، لتكوين الخط الزمني `Visit History`).
- `Consultation (1) ──> (N)` **Clinical Outputs** (`MedicalDiagnoses`, `LabTests`, `RadiologyTests`, `Prescription`, `FollowUps`).
- `Prescription (1) ──> (N)` **PrescriptionMedicationItems** (لكل دواء في الروشتة كميته وجرعته وتعليماته المستقلة).
- `Prescription (1) ──> (N)` **DispensingTransactions** (توثيق كل عملية صرف كلي أو جزئي لكميات الأدوية + تنبيهات السلامة).
- `Patient (1) ──> (N)` **Access Requests & Consent** (من الطبيب أو الصيدلي، مع تحديد الفئات ومستوى `View`/`Edit` وتاريخ الانتهاء).
- `Pharmacist (1) ──> (1)` **Pharmacy Profile** `──> (N)` **DispensingTransactions & OTC Records** (مع نموذج الانضمام قيد التأكيد).

---

## Section 6 — Implementation Priority | ترتيب التنفيذ

| Priority | Meaning (Arabic) | Scope Overview |
| :--- | :--- | :--- |
| **`P0`** | أمان النظام والمشاكل التي تمنع استخدامه | إصلاح CORS، غلق الثغرات الأمنية، إيقاف تسريب كلمات المرور، إصلاح JWT وحالات الـ `500` الحرجة. |
| **`P1`** | الوظائف الأساسية اللازمة لربط الـ Frontend | التسجيل، الدخول، إدارة البروفايل، تعبئة الـ Lookups، إصلاح الفلاتر و`403`، وتفعيل موافقات المريض. |
| **`P2`** | الوظائف الطبية والصيدلية | توسيع DTOs الطبية، التحاليل/الأشعة/التشخيص، الاستشارات، الروشتات متعددة الأدوية، الصرف الجزئي، ولوحات التحكم. |
| **`P3`** | الوظائف الإضافية | الذكاء الاصطناعي، OCR، روابط المشاركة، التدقيق، تواصل معنا، النشرة البريدية، وتنظيف Swagger. |

### `P0` — Security and Immediate Blockers | أمان النظام والمشاكل الحرجة
- [ ] إعداد **CORS** للسماح لأصول الـ Frontend قبل Middleware المصادقة.
- [ ] حذف ثغرة **`POST /api/Patient/AuthenticatUser`** نهائيًا.
- [ ] تفعيل **`[Authorize]` وIDOR Ownership/Consent** على كل نقاط القراءة والكتابة المحمية (إرجاع `401` و`403`).
- [ ] إزالة حقل **`password`** من كل استجابات `Registration`, `GetAll`, و`getById` والتأكد من تشفيره.
- [ ] إصلاح **JWT Claims** (`sub`, `role`, `iss`, `aud`) وإرجاع `email`/`userName`/`401` في `Users/Login`.
- [ ] إصلاح **`500` في التسجيل** عند رفع ملفات KYC أو تمرير `GenderTypeId`/`BloodTypeId`.
- [ ] إصلاح مسح **`userId: null`** في `Patient/Update` و`Doctor/Update` وإزالة الملفات من JSON `Doctor/Update`.
- [ ] إصلاح أخطاء **`HTTP 500`** في `PastMedicalHistory/Create`, `EmergencyContact/Create`, `DashBoard/GetDoctorsDashBoard`, و`OrderByValue: []`.

### `P1` — Core Application Functionality | الوظائف الأساسية لربط الـ Frontend
- [ ] منع تكرار التسجيل بـ **`409 Conflict`**، إضافة حقول الطبيب/الصيدلي المفقودة في التسجيل، وتوليد الـ `Id` تلقائيًا في الخادم.
- [ ] تعبئة جداول **Lookups** (مصر + 27 محافظة + المدن + حالات الطلب `1..5` + `BloodType` `1..8` + `GenderType` `1..2`) وحذف صفوف `"string"`.
- [ ] إضافة **`GET /api/v1/BloodType/GetAll`** و**`/GenderType/GetAll`** (`PROPOSED`).
- [ ] إصلاح **الفلاتر والـ Pagination** (`Filter.PatientId`, `DoctorId`, `StateId`, `CountryId`, وعزل `TypeId` بين المريض والطبيب والصيدلي).
- [ ] حل مشكلة **`403 Forbidden`** للطبيب والصيدلي عند إنشاء السجلات وطلبات الموافقة.
- [ ] تنفيذ خدمة **تخزين الملفات (`/api/v1/Files/*`)** لحفظ مستندات KYC ومرفقات التقارير (`PROPOSED`).
- [ ] تنفيذ خدمة **SMS OTP (`/api/v1/Auth/Otp/*`)** واستعادة كلمة المرور (`PROPOSED`).
- [ ] تطوير نظام **الموافقات (`Requests`)** (`permissionLevel`, `requestedCategories`, `approvedCategories`, `expiresAt`, `rejectionReason`), استبدال `GET PatientsRequetsApprove` بـ `POST`, وتفعيل **Consent Middleware**.
- [ ] توحيد ردود الأخطاء وإرجاع `404` للسجلات غير الموجودة وتصحيح `"Sucsess"`.

### `P2` — Medical and Pharmacy Workflows | الوظائف الطبية والصيدلية
- [ ] توسيع DTOs معلومات المريض (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`, `EmergencyContact`).
- [ ] توحيد `MedicalHistory` مع `PastMedicalHistory` وإزالة `pharmacy*` الخاطئة من `MedicalHistory` و`MedicalDiagnoses`.
- [ ] تطوير **`LabTests`** (مصفوفة المؤشرات الحيوية والأولوية والمرفقات) و**`RadiologyTests`** (`modality`, `bodyArea`, `findings/impression`, دعم PDF + `.dcm` DICOM) و**`MedicalDiagnoses`** (`ICD-10`).
- [ ] بناء وحدة **الاستشارات والزيارات (`Consultations` / `FollowUps`)** وسجل التدقيق **`AuditLogs`** (`PROPOSED`).
- [ ] تطوير **الروشتات متعددة الأدوية (`Prescription` Header + Items)** وبناء وحدة **صرف الأدوية والجزئي وفحص الأمان (`Dispensing`)** (`PROPOSED`).
- [ ] إصلاح وتوسيع **`OTC`** (`pharmacistId` وتفاصيل الصرف والأعراض) وتفعيل لوحات **Doctor** و**Pharmacist** ودليل البحث الآمن بـ National ID / Pulse ID / Name.
- [ ] بناء إدارة **وثائق التحقق بعد التسجيل** وتحديد نموذج **Pharmacist Join Requests** بعد الاعتماد (`PROPOSED`).

### `P3` — Additional Product Capabilities | الوظائف الإضافية وتنظيف الـ API
- [ ] بناء خدمة **روابط المشاركة المؤقتة (`ShareLinks` `24h`/`7d`/`30d`)** (`PROPOSED`).
- [ ] بناء **المساعد الطبي الذكي (`AiAssistant/Query` المقيد بالـ Consent)** و**قراءة المستندات `OCR/Extract`** (`PROPOSED`).
- [ ] إضافة Endpoint تجميعي **`Patient/RecentActivity`** (`PROPOSED`).
- [ ] إضافة مسارات **`Public/Contact`** و**`Public/Newsletter/Subscribe`** (`PROPOSED`).
- [ ] إزالة المسارات المكررة المتقادمة، تقييد كتابة الـ Lookups بالـ Admin، وتحديث Swagger بـ Response Schemas كاملة.

---

## Section 7 — Backend Developer Response Checklist | المطلوب من المطور

يُرجى من مطور الـ Backend مراجعة كل بند وتحديد حالته بوضوح باستخدام العلامات التالية:
- `[ ] Already Fixed — تم الإصلاح`
- `[ ] In Progress — جاري العمل`
- `[ ] Pending — لم يتم البدء`
- `[ ] Needs Discussion — يحتاج مناقشة`

### 7.1 جدول المتابعة السريع للـ Backend Developer

| # | Area / Issue | Priority | Developer Status (`Fixed / In Progress / Pending / Discuss`) | Target Date / Notes |
| :---: | :--- | :---: | :--- | :--- |
| 1 | CORS Preflight & Headers + إزالة `AuthenticatUser` + `[Authorize]` العام + منع `password` | `P0` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |
| 2 | إصلاح JWT Claims (`sub`/`role`/`iss`/`aud`) + Login `401` + توحيد Phone/Email | `P0` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |
| 3 | إصلاح `500` التسجيل (ملفات + Gender/Blood FK) + `409` للتكرار + حفظ `userId` في `Update` | `P0` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |
| 4 | إصلاح `500` في `PastMedicalHistory`, `EmergencyContact`, `GetDoctorsDashBoard`, `OrderByValue` | `P0` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |
| 5 | تعبئة Lookups (`Countries`, `States`, `Citys`, `Status`, `BloodType`, `GenderType`) + حذف `"string"` | `P1` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |
| 6 | إصلاح الفلاتر والـ Pagination + عزل `Patient`/`Doctor`/`Pharmacist` + حل `403` السريري | `P1` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |
| 7 | تطوير `Requests` (View/Edit، فئات، مدة، `POST approve/reject/revoke`) + Consent Gate | `P1` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |
| 8 | خدمة تخزين الملفات (`/Files/*` + DICOM) + خدمة SMS OTP واستعادة كلمة المرور | `P1` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |
| 9 | توسيع DTOs: الحساسيات، المزمنة، الأدوية، الجراحات، الطوارئ، التاريخ المرضي، التشخيصات | `P2` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |
| 10 | توسيع `LabTests` (Biomarkers)، `RadiologyTests`، بناء `Consultations` & `FollowUps` & `AuditLogs` | `P2` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |
| 11 | تطوير `Prescription` متعددة الأدوية + `Dispensing` الجزئي + `OTC` + لوحات الصيدلي والطبيب | `P2` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |
| 12 | الميزات الإضافية: `ShareLinks`, `AiAssistant`, `OCR`, `Public Contact/Newsletter` | `P3` | `[ ] Fixed  [ ] In Progress  [ ] Pending  [ ] Discuss` | — |

### 7.2 التأكيدات ومخرجات التسليم المطلوبة قبل بدء ربط الـ Frontend

- [ ] **قائمة الـ Endpoints المُصلحة والحقول المضافة:** تأكيد أسماء الحقول والأنواع النهائية لكل DTO تم توسيعه.
- [ ] **اعتماد المسارات المقترحة (`PROPOSED`):** تزويدنا بأسماء الـ Routes والـ Contracts النهائية للميزات الجديدة (OTP، الملفات، الزيارات، الصرف، لوحة الصيدلي، روابط المشاركة، AI/OCR، التواصل).
- [ ] **حسم النقاط المعلقة (`NEEDS CONFIRMATION`):** توضيح قرار العمل بخصوص: `Pharmacist Join Requests`، سياسة دخول Phone/Email، قراءات أجهزة الأمراض المزمنة، حذف حساب الطبيب، وبريد الدعم الرسمي (`Admin@pulseideg.com`).
- [ ] **تحديث Swagger (`/swagger/v1/swagger.json`):** نشر ملف Swagger محدث يشمل `200/4xx` Response Schemas واضحة وموثقة.
- [ ] **بيئة Staging جاهزة للربط:** رابط HTTPS يعمل مع تفعيل CORS، وبيانات Lookups غير وهمية، وتحديد موعد جاهزية الـ Staging.
- [ ] **حسابات اختبار موثقة (`Test Accounts`):** توفير بيانات دخول صالحة وحالة تفعيل كاملة للأدوار الثلاثة (`Patient`, `Doctor`, `Pharmacist`) مع كود اختبار OTP على الـ Staging.
