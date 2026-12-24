import type { WidenStrings } from "../types";
import {
  patientProfileDeleteAr,
  patientProfileDeleteEn,
} from "./patient-profile-delete";
import {
  patientVisitsHistoryAr,
  patientVisitsHistoryEn,
} from "./patient-visits-history";
import {
  patientOtcRecordsAr,
  patientOtcRecordsEn,
} from "./patient-otc-records";
import {
  patientMedicalInfoAr,
  patientMedicalInfoEn,
} from "./patient-medical-info";

const patientMessagesEn = {
  "Patient Information": "Patient Information",
  "Manage your personal details and emergency contact information securely.":
    "Manage your personal details and emergency contact information securely.",
  "Medical Records": "Medical Records",
  "Review and manage your authenticated personal health data and diagnostic reports securely anchored with PulseID biometric telemetry.":
    "Review and manage your authenticated personal health data and diagnostic reports securely anchored with PulseID biometric telemetry.",
  "Share Record": "Share Record",
  "Export PDF": "Export PDF",
  "Encrypted QR link copied to clipboard for authorized doctor consultation!":
    "Encrypted QR link copied to clipboard for authorized doctor consultation!",
  "Encrypted clinical summary copied to clipboard!":
    "Encrypted clinical summary copied to clipboard!",
  "Failed to save health information.": "Failed to save health information.",
  "Unable to load recent medical activity.":
    "Unable to load recent medical activity.",
  "Your health information has been updated and synchronized successfully!":
    "Your health information has been updated and synchronized successfully!",
  "Date of Birth": "Date of Birth",
  "Blood Type": "Blood Type",
  "Blood types unavailable from server": "Blood types unavailable from server",
  "Chronic Conditions": "Chronic Conditions",
  "Enter a condition": "Enter a condition",
  Allergies: "Allergies",
  "Enter an allergy": "Enter an allergy",
  "Current Medications": "Current Medications",
  "Enter a medication": "Enter a medication",
  "Previous Medical History": "Previous Medical History",
  "Enter previous medical conditions or relevant history.":
    "Enter previous medical conditions or relevant history.",
  "Active Follow-up": "Active Follow-up",
  Recent: "Recent",
  Recorded: "Recorded",
  Active: "Active",
  "PulseID Patient Portal — Your Health Journey. All in One Place.":
    "PulseID Patient Portal — Your Health Journey. All in One Place.",
  "Failed to load doctor profile.": "Failed to load doctor profile.",
  "Doctor Overview": "Doctor Overview",
  "Medical Records tab": "Medical Records",
  "Follow-up": "Follow-up",
  Close: "Close",
  Send: "Send",
  "Ask a question about your medical history, labs, or prescriptions...":
    "Ask a question about your medical history, labs, or prescriptions...",
  "PA STANDING": "PA STANDING",
  "LATERAL LEFT": "LATERAL LEFT",
  "Pulse ID Clinical Telemetry": "Pulse ID Clinical Telemetry",
  "Close Radiology Examination Details": "Close Radiology Examination Details",
  "Examination Type": "Examination Type",
  "Chest X-ray · PA & lateral": "Chest X-ray · PA & lateral",
  "Digital Radiography (DR)": "Digital Radiography (DR)",
  "Requesting Doctor": "Requesting Doctor",
  "Cardiothoracic Outpatient Clinic": "Cardiothoracic Outpatient Clinic",
  "Performing Facility": "Performing Facility",
  "Reporting Radiologist": "Reporting Radiologist",
  "Consultant Radiologist (Lic. #RAD-7821)":
    "Consultant Radiologist (Lic. #RAD-7821)",
  "Examination Timestamp": "Examination Timestamp",
  "Network Cryptographic Verification": "Network Cryptographic Verification",
  Findings: "Findings",
  Impression: "Impression",
  "Official Attachments:": "Official Attachments:",
  "Enter radiologic region observation (e.g., Right costophrenic angle clear)...":
    "Enter radiologic region observation (e.g., Right costophrenic angle clear)...",
  "Document clinician synthesis and follow-up correlation...":
    "Document clinician synthesis and follow-up correlation...",
  "Exit inspection mode": "Exit inspection mode",
  "Walk 5,000 Steps a Day": "Walk 5,000 Steps a Day",
  "and Earn EGP 10 Daily!": "and Earn EGP 10 Daily!",
  "Athletic man walking": "Athletic man walking",
  "Medical Information": "Medical Information",
  "View my profile": "View my profile",
  Facebook: "Facebook",
  LinkedIn: "LinkedIn",
  Instagram: "Instagram",
  TikTok: "TikTok",
  "Pulse ID:": "Pulse ID:",
  "Sync:": "Sync:",
  "Medical Records action": "Medical Records",
  "Upload Prescription": "Upload Prescription",
  "Access Requests": "Access Requests",
  Prescription: "Prescription",
  "Lab Results": "Lab Results",
  Diagnosis: "Diagnosis",
  Radiology: "Radiology",
  "See All Activity": "See All Activity",
  "Physician:": "Physician:",
  "Date:": "Date:",
  Requested: "Requested",
  "Access expires": "Access expires",
  Approved: "Approved",
  Access: "Access",
  "Permission can be ended at any time":
    "Permission can be ended at any time",
  "Close dialog": "Close dialog",
  "Reject Request": "Reject Request",
  "Approve Access": "Approve Access",
  "Revoke Access": "Revoke Access",
  "Clinical Follow-up Unavailable": "Clinical Follow-up Unavailable",
  "Back to my doctors": "Back to my doctors",
  "Total Visits": "Total Visits",
  "First Visit": "First Visit",
  "Last Visit": "Last Visit",
  "Total Prescriptions": "Total Prescriptions",
  "Total Diagnoses": "Total Diagnoses",
  Pending: "Pending",
  Completed: "Completed",
  "Failed to load prescriptions and tests.":
    "Failed to load prescriptions and tests.",
  "Close modal": "Close modal",
  "Patient:": "Patient:",
  Name: "Name",
  "e.g. Asthma, Lisinopril...": "e.g. Asthma, Lisinopril...",
  "Details / Notes": "Details / Notes",
  "Dosage, reaction, facility notes...": "Dosage, reaction, facility notes...",
  "Diagnosed:": "Diagnosed:",
  "Verified through:": "Verified through:",
  "Edit Condition": "Edit Condition",
  "View History": "View History",
  "Edit Allergy": "Edit Allergy",
  "Assigned therapy:": "Assigned therapy:",
  "Verified through respiratory care record":
    "Verified through respiratory care record",
  "Dispensed:": "Dispensed:",
  "Edit Prescription": "Edit Prescription",
  "Edit Surgery": "Edit Surgery",
  "Chronic Conditions category": "Chronic Conditions",
  "Previous Surgeries": "Previous Surgeries",
  Edit: "Edit",
  "Add Emergency Contact": "Add Emergency Contact",
  Delete: "Delete",
  "Add Emergency Contact title": "Add Emergency Contact",
  "Edit Emergency Contact": "Edit Emergency Contact",
  "Full Name": "Full Name",
  "e.g. Mahmoud Hassan": "e.g. Mahmoud Hassan",
  "Phone Number": "Phone Number",
  "Save Contact": "Save Contact",
  "Update Contact": "Update Contact",
  "e.g. +20 122 345 6789": "e.g. +20 122 345 6789",
  Relationship: "Relationship",
  Father: "Father",
  Mother: "Mother",
  Spouse: "Spouse",
  Brother: "Brother",
  Sister: "Sister",
  Other: "Other",
  "PulseID Diagnostic Imaging": "PulseID Diagnostic Imaging",
  "Close DICOM Viewer": "Close DICOM Viewer",
  "High-Fidelity PACS Radiographic Viewer":
    "High-Fidelity PACS Radiographic Viewer",
  "Multi-planar DICOM reconstructed slice: Axial / Coronal / Sagittal":
    "Multi-planar DICOM reconstructed slice: Axial / Coronal / Sagittal",
  "Patient consent verified • Audit logging active":
    "Patient consent verified • Audit logging active",
  "Medical History": "Medical History",
  "Lab Tests & Biomarkers": "Lab Tests & Biomarkers",
  "Radiology & X-rays": "Radiology & X-rays",
  "Medical Diagnoses": "Medical Diagnoses",
  Prescriptions: "Prescriptions",
  "OTC Dispensing History": "OTC Dispensing History",
  "OTC Dispensing": "OTC Dispensing",
  "Search medications or pharmacy": "Search medications or pharmacy",
  "From:": "From:",
  "To:": "To:",
  "Requested by:": "Requested by:",
  "Ordered:": "Ordered:",
  "Radiologist Impression:": "Radiologist Impression:",
  "DICOM Ready": "DICOM Ready",
  "Open DICOM Viewer": "Open DICOM Viewer",
  "Download Scan (42 MB)": "Download Scan (42 MB)",
  PDF: "PDF",
  Diagnostics: "Diagnostics",
  "Upload Diagnostic Report": "Upload Diagnostic Report",
  "Click or drag & drop diagnostic file":
    "Click or drag & drop diagnostic file",
  "PDF, DICOM (.dcm), JPG, PNG up to 50MB":
    "PDF, DICOM (.dcm), JPG, PNG up to 50MB",
  "Patient Information heading": "Patient Information",
  "View, monitor, and synchronize your authenticated clinical records securely anchored with PulseID biometric telemetry.":
    "View, monitor, and synchronize your authenticated clinical records securely anchored with PulseID biometric telemetry.",
  "Review who can access your health records. Approve only what you're comfortable sharing, and revoke access at any time.":
    "Review who can access your health records. Approve only what you're comfortable sharing, and revoke access at any time.",
  "Your records. Your permission.": "Your records. Your permission.",
  "Nothing is shared while a request is pending. Review the exact records and permission level before you approve.":
    "Nothing is shared while a request is pending. Review the exact records and permission level before you approve.",
  "Pending Requests": "Pending Requests",
  "Review the requested information before making a decision. No access has been granted.":
    "Review the requested information before making a decision. No access has been granted.",
  "No pending access requests. You have reviewed all active clinical requests.":
    "No pending access requests. You have reviewed all active clinical requests.",
  "Active Access": "Active Access",
  "Authorized healthcare professionals who can currently view your records.":
    "Authorized healthcare professionals who can currently view your records.",
  "Request History": "Request History",
  "A transparent record of your past decisions. These doctors have no current access.":
    "A transparent record of your past decisions. These doctors have no current access.",
  "Your medical journey, securely recorded.": "Your medical journey, securely recorded.",
  "Read-only records from your authorized clinical system. Only your care team can change clinical information.":
    "Read-only records from your authorized clinical system. Only your care team can change clinical information.",
  "Recent Medical Activity": "Recent Medical Activity",
  "Seamlessly synchronizing diagnostic evaluations, digital lab releases, and clinical consults.":
    "Seamlessly synchronizing diagnostic evaluations, digital lab releases, and clinical consults.",
  "No recent medical activity recorded yet for your account.":
    "No recent medical activity recorded yet for your account.",
  "Prescription Refill & Dosage Details":
    "Prescription Refill & Dosage Details",
  "Comprehensive Metabolic Panel & CBC":
    "Comprehensive Metabolic Panel & CBC",
  "Routine Cardiology & Vitals Consultation":
    "Routine Cardiology & Vitals Consultation",
  "Chest X-Ray & Digital Radiology Scan":
    "Chest X-Ray & Digital Radiology Scan",
  "Today, 10:30 AM": "Today, 10:30 AM",
  "Yesterday, 04:15 PM": "Yesterday, 04:15 PM",
  "Oct 24, 2026": "Oct 24, 2026",
  "Oct 20, 2026": "Oct 20, 2026",
  "Verified by Dr. Hassan": "Verified by Dr. Hassan",
  "Cairo Clinical Labs": "Cairo Clinical Labs",
  "Cardiology Dept.": "Cardiology Dept.",
  "Al Borg Scan Center": "Al Borg Scan Center",
  "Authenticated Patient": "Authenticated Patient",
  "Pending Requests section": "Pending Requests",
  "3 Nov 2026": "3 Nov 2026",
  "Rejected": "Rejected",
  "Revoked": "Revoked",
  "Request from {doctor} marked as {status}.":
    "Request from {doctor} marked as {status}.",
  "Failed to load patient access requests.":
    "Failed to load patient access requests.",
  "Invalid request identifier; cannot update backend consent status.":
    "Invalid request identifier; cannot update backend consent status.",
  "Backend rejected the consent status update.":
    "Backend rejected the consent status update.",
  "Failed to submit consent decision to backend.":
    "Failed to submit consent decision to backend.",
  "Failed to load medical information from PulseID backend.":
    "Failed to load medical information from PulseID backend.",
  "Authenticated patient ID is required to add medical records.":
    "Authenticated patient ID is required to add medical records.",
  "Failed to save medical item to backend.":
    "Failed to save medical item to backend.",
  "Authenticated patient ID is required to save emergency contacts.":
    "Authenticated patient ID is required to save emergency contacts.",
  "Failed to add emergency contact on backend.":
    "Failed to add emergency contact on backend.",
  "Valid contact record ID is required to update on backend.":
    "Valid contact record ID is required to update on backend.",
  "Failed to update emergency contact on backend.":
    "Failed to update emergency contact on backend.",
  "Invalid backend emergency contact ID.":
    "Invalid backend emergency contact ID.",
  "Failed to delete emergency contact on backend.":
    "Failed to delete emergency contact on backend.",
  "Clinical Record": "Clinical Record",
  "Recent health update": "Recent health update",
  "Patient Health Information": "Patient Health Information",
  "Update and manage your medical details easily.":
    "Update and manage your medical details easily.",
  "Backend reference unseeded": "Backend reference unseeded",
  "+Add": "+Add",
  Remove: "Remove",
  Cancel: "Cancel",
  "Saving...": "Saving...",
  "Save Information": "Save Information",
  "Your Health Journey.": "Your Health Journey.",
  "All in One Place.": "All in One Place.",
  "Access your medical records and health information securely, all in one place. Stay informed and in control of your healthcare journey.":
    "Access your medical records and health information securely, all in one place. Stay informed and in control of your healthcare journey.",
  "FOLLOW THE SUMMIT:": "FOLLOW THE SUMMIT:",
  "Quick Actions": "Quick Actions",
  "Direct access to essential healthcare workflows, identity verification, and patient intelligence tools.":
    "Direct access to essential healthcare workflows, identity verification, and patient intelligence tools.",
  "View medical history, diagnoses, prescriptions, lab results, and medical imaging.":
    "View medical history, diagnoses, prescriptions, lab results, and medical imaging.",
  "Scan and upload a prescription image to automatically extract and verify clinical details using OCR.":
    "Scan and upload a prescription image to automatically extract and verify clinical details using OCR.",
  "Review, approve, or revoke medical professionals' and hospital access permissions anytime.":
    "Review, approve, or revoke medical professionals' and hospital access permissions anytime.",
  "Ask questions and receive instant, personalized clinical guidance based on your verified medical records.":
    "Ask questions and receive instant, personalized clinical guidance based on your verified medical records.",
  "Synchronize latest data": "Synchronize latest data",
  "Syncing...": "Syncing...",
  "Sync failed. Showing previously loaded data.":
    "Sync failed. Showing previously loaded data.",
  "Loading blood types...": "Loading blood types...",
  "Complete your health information to finish setting up your PulseID profile.":
    "Complete your health information to finish setting up your PulseID profile.",
  "Unable to verify profile status. Please retry.":
    "Unable to verify profile status. Please retry.",
  "Prescription scanned and saved to your verified medical records.":
    "Prescription scanned and saved to your verified medical records.",
  "Get started Now": "Get started Now",
  "Visit History Unavailable": "Visit History Unavailable",
  "Unable to load": "Unable to load",
  "Personal Information": "Personal Information",
  "Contact Information": "Contact Information",
  Gender: "Gender",
  "Email Address": "Email Address",
  Male: "Male",
  Female: "Female",
  "National ID": "National ID",
  Address: "Address",
  "Not recorded": "Not recorded",
  "Your contact details are kept private and secure.":
    "Your contact details are kept private and secure.",
  "Emergency Contact": "Emergency Contact",
  "Add someone we can contact on your behalf in case of an emergency.":
    "Add someone we can contact on your behalf in case of an emergency.",
  "No emergency contacts saved yet. Add a trusted contact so care teams can reach them in an emergency.":
    "No emergency contacts saved yet. Add a trusted contact so care teams can reach them in an emergency.",
  "Contact Full Name": "Contact Full Name",
  "Relationship options when adding a contact: Father · Mother · Brother · Sister · Spouse · Other":
    "Relationship options when adding a contact: Father · Mother · Brother · Sister · Spouse · Other",
  "PRIMARY GROUP": "PRIMARY GROUP",
  Verified: "Verified",
  "Patient Account": "Patient Account",
  Unassigned: "Unassigned",
  "Adult • {age} Yrs": "Adult • {age} Yrs",
  "Minor • {age} Yrs": "Minor • {age} Yrs",
  "Today, 10:45 AM": "Today, 10:45 AM",
  "Doctor Profile": "Doctor Profile",
  "View your doctor's information, previous visits, and medical recommendations.":
    "View your doctor's information, previous visits, and medical recommendations.",
  "Currently associated": "Currently associated",
  "VERIFIED MEDICAL LICENSE": "VERIFIED MEDICAL LICENSE",
  "CLINIC ADDRESS": "CLINIC ADDRESS",
  "CLINIC CONTACT": "CLINIC CONTACT",
  "FIRST RECORDED VISIT": "FIRST RECORDED VISIT",
  "Recorded consultations": "Recorded consultations",
  "Care journey began": "Care journey began",
  "Most recent consultation": "Most recent consultation",
  "Across all visits": "Across all visits",
  "Unique diagnoses": "Unique diagnoses",
  "Registered Physician": "Registered Physician",
  "Clinical Care": "Clinical Care",
  "Pending verification": "Pending verification",
  "Not listed": "Not listed",
  "No consultation visit timeline endpoint is exposed in Swagger v1 yet. Check Prescriptions & Tests for live clinical records.":
    "No consultation visit timeline endpoint is exposed in Swagger v1 yet. Check Prescriptions & Tests for live clinical records.",
  "Structured follow-up scheduling endpoints are not yet exposed in the backend API.":
    "Structured follow-up scheduling endpoints are not yet exposed in the backend API.",
  "Visit History": "Visit History",
  "Your complete consultation timeline with Dr. Laila Mostafa. Newest visits first.":
    "Your complete consultation timeline with Dr. Laila Mostafa. Newest visits first.",
  "RECORDED SYMPTOMS": "RECORDED SYMPTOMS",
  "DIAGNOSIS": "DIAGNOSIS",
  "CLINICAL NOTES": "CLINICAL NOTES",
  "FOLLOW-UP RECOMMENDATIONS": "FOLLOW-UP RECOMMENDATIONS",
  "NEXT APPOINTMENT": "NEXT APPOINTMENT",
  "In-person follow-up": "In-person follow-up",
  "Initial consultation": "Initial consultation",
  "Clinical Follow-up": "Clinical Follow-up",
  "Review upcoming steps, lifestyle recommendations, and historical care guidance.":
    "Review upcoming steps, lifestyle recommendations, and historical care guidance.",
  "Recommended Next Steps": "Recommended Next Steps",
  "NEXT CLINIC CONSULTATION": "NEXT CLINIC CONSULTATION",
  "PENDING LABORATORY TEST": "PENDING LABORATORY TEST",
  "Complete HbA1c Blood Panel": "Complete HbA1c Blood Panel",
  "Previous Follow-up Instructions": "Previous Follow-up Instructions",
  "DAILY GLUCOSE MONITORING": "DAILY GLUCOSE MONITORING",
  "Log fasting glucose 3 mornings per week":
    "Log fasting glucose 3 mornings per week",
  "ANNUAL THYROID OBSERVATION": "ANNUAL THYROID OBSERVATION",
  "Ultrasound surveillance in Jul 2027": "Ultrasound surveillance in Jul 2027",
  "Recorded by Dr. Laila Mostafa": "Recorded by Dr. Laila Mostafa",
  "Author:": "Author:",
  "Consultant Endocrinologist": "Consultant Endocrinologist",
  "Endocrinology & Diabetes": "Endocrinology & Diabetes",
  "Sample clinical data • Patient: {patient} • Records through {date}":
    "Sample clinical data • Patient: {patient} • Records through {date}",
  "Live session • Patient: {patient}": "Live session • Patient: {patient}",
  "Attending Doctor": "Attending Doctor",
  "Medication records prescribed by this doctor. Open a record to review the full instructions.":
    "Medication records prescribed by this doctor. Open a record to review the full instructions.",
  "No prescriptions recorded yet for this account.":
    "No prescriptions recorded yet for this account.",
  "DOSAGE & FREQUENCY": "DOSAGE & FREQUENCY",
  PRESCRIBED: "PRESCRIBED",
  DURATION: "DURATION",
  "Related visit:": "Related visit:",
  "View prescription": "View prescription",
  "Medical Tests & Requests": "Medical Tests & Requests",
  "Laboratory, imaging, and referral records associated with your visits.":
    "Laboratory, imaging, and referral records associated with your visits.",
  "No medical tests or diagnostic requests recorded yet.":
    "No medical tests or diagnostic requests recorded yet.",
  "LABORATORY TEST": "LABORATORY TEST",
  "REQUEST DATE": "REQUEST DATE",
  "RELATED VISIT": "RELATED VISIT",
  "FOLLOW-UP DATE": "FOLLOW-UP DATE",
  "View request": "View request",
  Final: "Final",
  Resolved: "Resolved",
  "As prescribed": "As prescribed",
  "Course of therapy": "Course of therapy",
  "Follow clinical directions.": "Follow clinical directions.",
  "Diagnostic Lab Test": "Diagnostic Lab Test",
  "Laboratory Diagnostic Panel": "Laboratory Diagnostic Panel",
  "Routine follow-up": "Routine follow-up",
  "Standard diagnostic protocol.": "Standard diagnostic protocol.",
  "Upload & Digitize Prescription": "Upload & Digitize Prescription",
  "Scan or upload a prescription to automatically extract clinical details using OCR.":
    "Scan or upload a prescription to automatically extract clinical details using OCR.",
  "Click to select or drop prescription scan":
    "Click to select or drop prescription scan",
  "Supports JPEG, PNG, or PDF images up to 10MB":
    "Supports JPEG, PNG, or PDF images up to 10MB",
  "Simulate Egyptian Doctor Prescription Scan":
    "Simulate Egyptian Doctor Prescription Scan",
  "Extracting Prescription Telemetry...": "Extracting Prescription Telemetry...",
  "Applying OCR neural model calibrated on handwritten clinical scripts.":
    "Applying OCR neural model calibrated on handwritten clinical scripts.",
  "OCR Extraction Completed: 2 standardized medications recognized.":
    "OCR Extraction Completed: 2 standardized medications recognized.",
  "File attached: {file} (OCR backend parser not connected yet)":
    "File attached: {file} (OCR backend parser not connected yet)",
  "Clinic:": "Clinic:",
  "Standardized Medications": "Standardized Medications",
  "Save to Medical Records": "Save to Medical Records",
  "Select Sample Scan": "Select Sample Scan",
  "No document selected.": "No document selected.",
  "Pending OCR verification": "Pending OCR verification",
  "Uploaded Patient Document": "Uploaded Patient Document",
  Document: "Document",
  "Waiting for your decision": "Waiting for your decision",
  "Approved by you": "Approved by you",
  "Rejected or revoked": "Rejected or revoked",
  "record categories": "record categories",
  "REASON FOR ACCESS": "REASON FOR ACCESS",
  "APPROVED SCOPE": "APPROVED SCOPE",
  "Edit permission": "Edit permission",
  "View permission": "View permission",
  "Review & Approve": "Review & Approve",
  Reject: "Reject",
  "Not granted": "Not granted",
  "No access was granted": "No access was granted",
  "Access has been revoked": "Access has been revoked",
  "Reject this request?": "Reject this request?",
  "{doctor} will not receive access to your records.":
    "{doctor} will not receive access to your records.",
  "Requested information": "Requested information",
  "{doctor} asked for view and edit permission on:":
    "{doctor} asked for view and edit permission on:",
  "Diagnoses & Conditions": "Diagnoses & Conditions",
  "Reason:": "Reason:",
  "Patient requested consultation review for current medications.":
    "Patient requested consultation review for current medications.",
  "No records will be shared": "No records will be shared",
  "The request will be marked Rejected in your history. {doctor} can submit a new request if needed.":
    "The request will be marked Rejected in your history. {doctor} can submit a new request if needed.",
  "You can change your mind later only if {doctor} submits a new request. Rejecting will not affect your care.":
    "You can change your mind later only if {doctor} submits a new request. Rejecting will not affect your care.",
  "Revoke {doctor}'s access?": "Revoke {doctor}'s access?",
  "End this doctor's permission to view your shared health information.":
    "End this doctor's permission to view your shared health information.",
  "Active sharing scope": "Active sharing scope",
  "Access will end for all {count} currently shared categories:":
    "Access will end for all {count} currently shared categories:",
  "Lab Tests": "Lab Tests",
  Diagnoses: "Diagnoses",
  "Access stops immediately": "Access stops immediately",
  "{doctor} will no longer be able to open these records through Pulse ID. The request will be marked Revoked in your history, and the doctor will be notified.":
    "{doctor} will no longer be able to open these records through Pulse ID. The request will be marked Revoked in your history, and the doctor will be notified.",
  "Revoking access does not remove copies already downloaded or information already used in your care. New access will require a new request and your approval.":
    "Revoking access does not remove copies already downloaded or information already used in your care. New access will require a new request and your approval.",
  "Review & Approve Access": "Review & Approve Access",
  "Check exactly what you'll share with {doctor} before giving permission.":
    "Check exactly what you'll share with {doctor} before giving permission.",
  "ACCESS REASON": "ACCESS REASON",
  "Review cardiac risk factors before your cardiology consultation.":
    "Review cardiac risk factors before your cardiology consultation.",
  "Information you will share": "Information you will share",
  "Only the 5 records listed below. Other records and future uploads are not included.":
    "Only the 5 records listed below. Other records and future uploads are not included.",
  "2 records": "2 records",
  "2 results": "2 results",
  "Not shared: Prescriptions, radiology, other medical records, or your Pulse ID biometric data.":
    "Not shared: Prescriptions, radiology, other medical records, or your Pulse ID biometric data.",
  "View only · Ends {date} (Cairo)": "View only · Ends {date} (Cairo)",
  "{doctorShortName} can read these records, but cannot edit them. Access begins when you approve. You can revoke it earlier from Active Access.":
    "{doctorShortName} can read these records, but cannot edit them. Access begins when you approve. You can revoke it earlier from Active Access.",
  "By approving, you allow {doctor} to view only the information listed above until the stated expiration.":
    "By approving, you allow {doctor} to view only the information listed above until the stated expiration.",
  Patient: "Patient",
  "View only · Ends {date}, 11:59 PM (Cairo)":
    "View only · Ends {date}, 11:59 PM (Cairo)",
  "No records shared": "No records shared",
  "No active access": "No active access",
  "Access revoked on": "Access revoked on",
  "Rejected {date} · No records shared": "Rejected {date} · No records shared",
  "Access revoked on {date} · No active access":
    "Access revoked on {date} · No active access",
  "Long-term diagnosed conditions undergoing active monitoring and regular medical management.":
    "Long-term diagnosed conditions undergoing active monitoring and regular medical management.",
  "2 Active Conditions": "2 Active Conditions",
  "{count} Active Conditions": "{count} Active Conditions",
  "{count} Logged": "{count} Logged",
  Documented: "Documented",
  Physician: "Physician",
  Past: "Past",
  "Add Condition": "Add Condition",
  "Primary Physician:": "Primary Physician:",
  "LATEST READING": "LATEST READING",
  "Normal Controlled": "Normal Controlled",
  "CONNECTED DEVICE": "CONNECTED DEVICE",
  "Auto-sync active": "Auto-sync active",
  "ASSIGNED THERAPY": "ASSIGNED THERAPY",
  "Monitored via Connected Omron Device Ecosystem":
    "Monitored via Connected Omron Device Ecosystem",
  "Last reading recorded:": "Last reading recorded:",
  "IDENTIFIED TRIGGERS": "IDENTIFIED TRIGGERS",
  "EMERGENCY PROTOCOL & RELIEF": "EMERGENCY PROTOCOL & RELIEF",
  "Verified with Ministry of Health National Respiratory Registry":
    "Verified with Ministry of Health National Respiratory Registry",
  "Last consultation:": "Last consultation:",
  "HYPERTENSION FOLLOW-UP": "HYPERTENSION FOLLOW-UP",
  "ASTHMA FOLLOW-UP": "ASTHMA FOLLOW-UP",
  "No chronic conditions documented yet. Click “Add Condition” to add a chronic disease record.":
    "No chronic conditions documented yet. Click “Add Condition” to add a chronic disease record.",
  "Documented allergens, reaction history, and emergency precautions.":
    "Documented allergens, reaction history, and emergency precautions.",
  "2 Logged": "2 Logged",
  "Add Allergy": "Add Allergy",
  "Drug allergy • Confirmed in clinical record":
    "Drug allergy • Confirmed in clinical record",
  "REACTION TYPE": "REACTION TYPE",
  SEVERITY: "SEVERITY",
  "EMERGENCY WARNING — Do not administer penicillin":
    "EMERGENCY WARNING — Do not administer penicillin",
  "Tell every treating clinician about this allergy. For breathing difficulty or throat swelling, seek emergency medical care immediately.":
    "Tell every treating clinician about this allergy. For breathing difficulty or throat swelling, seek emergency medical care immediately.",
  "Allergy documented in patient record":
    "Allergy documented in patient record",
  "Status: Active": "Status: Active",
  "PRECAUTIONS": "PRECAUTIONS",
  "No allergies logged yet in your backend medical profile. Click “Add Allergy” to document an allergy.":
    "No allergies logged yet in your backend medical profile. Click “Add Allergy” to document an allergy.",
  "Clinical allergy record • {date}": "Clinical allergy record • {date}",
  "Current prescriptions, dosage schedules, automated dispensing telemetry, and administration instructions.":
    "Current prescriptions, dosage schedules, automated dispensing telemetry, and administration instructions.",
  "Add Medication": "Add Medication",
  "PRESCRIBED DOSAGE": "PRESCRIBED DOSAGE",
  FREQUENCY: "FREQUENCY",
  "Daily maintenance therapy": "Daily maintenance therapy",
  "ADMINISTRATION INSTRUCTIONS": "ADMINISTRATION INSTRUCTIONS",
  "Prescription: Ongoing • Auto-Renewing":
    "Prescription: Ongoing • Auto-Renewing",
  "Prescription: Ongoing (Active through Dec 2026)":
    "Prescription: Ongoing (Active through Dec 2026)",
  "No current medications recorded yet. Click “Add Medication” to add an active medication.":
    "No current medications recorded yet. Click “Add Medication” to add an active medication.",
  "Assigned by: {physician} • Date: {date}":
    "Assigned by: {physician} • Date: {date}",
  "Verified through patient prescription registry":
    "Verified through patient prescription registry",
  "Prescription: Active": "Prescription: Active",
  "Surgical history, treating facilities, and documented recovery information.":
    "Surgical history, treating facilities, and documented recovery information.",
  "Add Surgery": "Add Surgery",
  "Procedure date:": "Procedure date:",
  HOSPITAL: "HOSPITAL",
  "OPERATING SURGEON": "OPERATING SURGEON",
  "REASON FOR SURGERY": "REASON FOR SURGERY",
  "RECOVERY STATUS": "RECOVERY STATUS",
  "FOLLOW-UP INFORMATION": "FOLLOW-UP INFORMATION",
  "Post-operative review completed": "Post-operative review completed",
  "Surgical history recorded in patient record":
    "Surgical history recorded in patient record",
  "Recovery: Complete": "Recovery: Complete",
  "No previous surgical procedures recorded yet. Click “Add Surgery” to document a procedure.":
    "No previous surgical procedures recorded yet. Click “Add Surgery” to document a procedure.",
  "Procedure date: {date} • Hospital: {hospital}":
    "Procedure date: {date} • Hospital: {hospital}",
  "SURGEON / TEAM": "SURGEON / TEAM",
  "FOLLOW-UP STATUS": "FOLLOW-UP STATUS",
  "Recovery: {status}": "Recovery: {status}",
  "Laboratory Test": "Laboratory Test",
  "Clinical Diagnosis": "Clinical Diagnosis",
  "OTC Dispensation": "OTC Dispensation",
  "Active prescription": "Active prescription",
  "Radiology Imaging": "Radiology Imaging",
  "Add Chronic Condition": "Add Chronic Condition",
  "Add Surgical Record": "Add Surgical Record",
  "Save Entry": "Save Entry",
  "PERSONAL HEALTH SUBCATEGORIES": "PERSONAL HEALTH SUBCATEGORIES",
  "DIAGNOSTICS SUBCATEGORIES": "DIAGNOSTICS SUBCATEGORIES",
  "DICOM READY": "DICOM READY",
  "Close Viewer": "Close Viewer",
  "Select File": "Select File",
  "Any date": "Any date",
  "Reset dates": "Reset dates",
  "Showing OTC preview filtered for {from} to {to}. No live OTC transaction feed connected.":
    "Showing OTC preview filtered for {from} to {to}. No live OTC transaction feed connected.",
  "No OTC transaction data supplied. The card below is a layout preview, not a patient record.":
    "No OTC transaction data supplied. The card below is a layout preview, not a patient record.",
  "Over-the-counter pharmacy dispensations recorded for your account appear below.":
    "Over-the-counter pharmacy dispensations recorded for your account appear below.",
  "earliest": "earliest",
  "latest": "latest",
  "No OTC records match your search.": "No OTC records match your search.",
  "No records found.": "No records found.",
  "No records are available in this category yet.": "No records are available in this category yet.",
  "Unable to load records.": "Unable to load records.",
  "Records are loading...": "Records are loading...",
  "Failed to load live medical records ({categories}).":
    "Failed to load live medical records ({categories}).",
  "Laboratory:": "Laboratory:",
  "Assigned Laboratory:": "Assigned Laboratory:",
  "Imaging Center:": "Imaging Center:",
  "Study ID:": "Study ID:",
  "Radiologist:": "Radiologist:",
  "Download Scan ({size} MB)": "Download Scan ({size} MB)",
  "Fasting Baseline: {value} mg/dL": "Fasting Baseline: {value} mg/dL",
  "Upper Normal: {value} mg/dL": "Upper Normal: {value} mg/dL",
  "Patient: {value} mg/dL": "Patient: {value} mg/dL",
  "Optimal Clinical Range": "Optimal Clinical Range",
  "Within safe physiological threshold": "Within safe physiological threshold",
  "HDL (GOOD)": "HDL (GOOD)",
  "LDL (CALCULATED)": "LDL (CALCULATED)",
  "TRIGLYCERIDES": "TRIGLYCERIDES",
  "NON-HDL": "NON-HDL",
  "Within range": "Within range",
  "AI Clinical Validation: Pending (Backend AI Validation Service Contract Required)":
    "AI Clinical Validation: Pending (Backend AI Validation Service Contract Required)",
  "Standard demographic and clinical fields are validated locally before profile synchronization. Automated AI contraindication extraction and verification are classified as BACKEND_UNSUPPORTED in API v1 and await a backend service contract.":
    "Standard demographic and clinical fields are validated locally before profile synchronization. Automated AI contraindication extraction and verification are classified as BACKEND_UNSUPPORTED in API v1 and await a backend service contract.",
  "Date of birth is required.": "Date of birth is required.",
  "Please select a valid date of birth in the past.":
    "Please select a valid date of birth in the past.",
  "Please select your blood type.": "Please select your blood type.",
  "Submitted": "Submitted",
  "Pending Submission": "Pending Submission",
  "Add": "Add",
  "Remove {item}": "Remove {item}",
  "Save Health Information": "Save Health Information",
  "AI Health Assistant": "AI Health Assistant",
  "Verified EHR Sync": "Verified EHR Sync",
  "Clinical guidance grounded strictly in your personal health passport.":
    "Clinical guidance grounded strictly in your personal health passport.",
  "Are there any drug interactions between my medications?":
    "Are there any drug interactions between my medications?",
  "Explain my latest Fasting Glucose reading":
    "Explain my latest Fasting Glucose reading",
  "What precautions should I take with my Penicillin allergy?":
    "What precautions should I take with my Penicillin allergy?",
  "Hello {name}! I am your PulseID AI Health Assistant. I have indexed your verified medical records, including your latest Fasting Blood Glucose (94 mg/dL), Lisinopril 10mg prescription, and allergy history (Penicillin). How can I assist your health journey today?":
    "Hello {name}! I am your PulseID AI Health Assistant. I have indexed your verified medical records, including your latest Fasting Blood Glucose (94 mg/dL), Lisinopril 10mg prescription, and allergy history (Penicillin). How can I assist your health journey today?",
  "Hello {name}! Live AI clinical synthesis is not connected to a backend LLM service yet, so I cannot inspect your live backend records or generate clinical advice.":
    "Hello {name}! Live AI clinical synthesis is not connected to a backend LLM service yet, so I cannot inspect your live backend records or generate clinical advice.",
  there: "there",
  "Just now": "Just now",
  "Based on your clinical records, your health telemetry is well-controlled.":
    "Based on your clinical records, your health telemetry is well-controlled.",
  "AI clinical synthesis is disabled in live backend mode until an authenticated backend AI endpoint is available.":
    "AI clinical synthesis is disabled in live backend mode until an authenticated backend AI endpoint is available.",
  "Zero contraindications detected! Lisinopril (ACE inhibitor) and Ventolin Inhaler (albuterol) have no significant pharmacokinetic conflict. Continue taking Lisinopril in the morning as prescribed.":
    "Zero contraindications detected! Lisinopril (ACE inhibitor) and Ventolin Inhaler (albuterol) have no significant pharmacokinetic conflict. Continue taking Lisinopril in the morning as prescribed.",
  "Your Fasting Blood Glucose of 94 mg/dL recorded on Aug 14 at Al Borg Diagnostics is within the optimal reference interval (70–99 mg/dL). No pre-diabetic elevation noted.":
    "Your Fasting Blood Glucose of 94 mg/dL recorded on Aug 14 at Al Borg Diagnostics is within the optimal reference interval (70–99 mg/dL). No pre-diabetic elevation noted.",
  "You have a documented Moderate allergy to Penicillin. Always alert physicians prior to receiving beta-lactam antibiotics (e.g. Amoxicillin, Ampicillin). Cephalosporins should also be evaluated with caution.":
    "You have a documented Moderate allergy to Penicillin. Always alert physicians prior to receiving beta-lactam antibiotics (e.g. Amoxicillin, Ampicillin). Cephalosporins should also be evaluated with caution.",
  "I have cross-checked your question with your PulseID EHR passport (PID-8924-EGY). Your vitals, prescriptions, and lab panels remain safely coordinated with your primary care team.":
    "I have cross-checked your question with your PulseID EHR passport (PID-8924-EGY). Your vitals, prescriptions, and lab panels remain safely coordinated with your primary care team.",
  "{count} Sample Records": "{count} Sample Records",
  "{count} Records": "{count} Records",
  "{count} Results": "{count} Results",
  "4 Authenticated Results": "4 Authenticated Results",
  "3 saved prescriptions": "3 saved prescriptions",
  "{count} prescriptions": "{count} prescriptions",
  "OTC Dispensing Logs": "OTC Dispensing Logs",
  "{count} OTC Logs": "{count} OTC Logs",
  "Sample records • Previous illnesses, treatment and recovery.":
    "Sample records • Previous illnesses, treatment and recovery.",
  "Previous illnesses, treatment and recovery from your PulseID record.":
    "Previous illnesses, treatment and recovery from your PulseID record.",
  "Diagnostic laboratory work, lipid panels, pathology analysis, and automated biometrics.":
    "Diagnostic laboratory work, lipid panels, pathology analysis, and automated biometrics.",
  "Sample records • Imaging findings and study documents.":
    "Sample records • Imaging findings and study documents.",
  "Imaging findings and study documents from your PulseID record.":
    "Imaging findings and study documents from your PulseID record.",
  "Sample records • Physician assessments and clinical status.":
    "Sample records • Physician assessments and clinical status.",
  "Physician assessments and clinical diagnoses from your PulseID record.":
    "Physician assessments and clinical diagnoses from your PulseID record.",
  "Past prescriptions with the prescribing doctor and dispensing pharmacist.":
    "Past prescriptions with the prescribing doctor and dispensing pharmacist.",
  "Your OTC records only • Separate from prescribed medications":
    "Your OTC records only • Separate from prescribed medications",
  "Upload Report": "Upload Report",
  "Add Prescription": "Add Prescription",
  "From: {date}": "From: {date}",
  "To: {date}": "To: {date}",
  "Medication name & brand: Not provided": "Medication name & brand: Not provided",
  "Record layout preview • No dispensing data supplied":
    "Record layout preview • No dispensing data supplied",
  "OTC · Read-only": "OTC · Read-only",
  "Medication Information": "Medication Information",
  "Active ingredient: Not provided": "Active ingredient: Not provided",
  "Strength & dosage form: Not provided":
    "Strength & dosage form: Not provided",
  "Dispensed quantity: Not provided": "Dispensed quantity: Not provided",
  "Dosage instructions: Not provided": "Dosage instructions: Not provided",
  "Pharmacy Information": "Pharmacy Information",
  "Pharmacy name: Not provided": "Pharmacy name: Not provided",
  "Address / location: Not provided": "Address / location: Not provided",
  "Dispensing date: Not provided": "Dispensing date: Not provided",
  "Dispensing time: Not provided": "Dispensing time: Not provided",
  "Staff Information": "Staff Information",
  "Dispensed by: Not provided": "Dispensed by: Not provided",
  "Staff role: Not provided": "Staff role: Not provided",
  "Verification status: Not provided": "Verification status: Not provided",
  "Additional Details": "Additional Details",
  "Reason for dispensing: Not provided": "Reason for dispensing: Not provided",
  "Patient symptoms: Not provided": "Patient symptoms: Not provided",
  "Counseling & usage instructions: Not provided":
    "Counseling & usage instructions: Not provided",
  "Transaction reference number: Not provided":
    "Transaction reference number: Not provided",
  "Hide Details": "Hide Details",
  "Show Details": "Show Details",
  "No records found matching your search.":
    "No records found matching your search.",
  "No records match the selected category.":
    "No records match the selected category.",
  "Interpretation:": "Interpretation:",
  "Normal ({value} mg/dL)": "Normal ({value} mg/dL)",
  "Loading medical records from PulseID backend...":
    "Loading medical records from PulseID backend...",
  "No medical records recorded yet in this category.":
    "No medical records recorded yet in this category.",
  "Normal (<{value})": "Normal (<{value})",
  "Inspect": "Inspect",
  "Invert": "Invert",
  "Ongoing": "Ongoing",
  "PRESCRIBED DATE": "PRESCRIBED DATE",
  "REQUEST TYPE": "REQUEST TYPE",
  "Doctor's instructions": "Doctor's instructions",
  "Today, 08:30 AM": "Today, 08:30 AM",
  "Source and correction guidance": "Source and correction guidance",
  "Normal": "Normal",
  "Flagged": "Flagged",
  "By": "By",
  "Reviewed": "Reviewed",
  "Through": "Through",
  "Lab:": "Lab:",
  "Diagnostic Center": "Diagnostic Center",
  "Normal Baseline Correlation": "Normal Baseline Correlation",
  "No Acute Infiltration": "No Acute Infiltration",
  "Follow-up in 6 Months": "Follow-up in 6 Months",
  "Patient Advised on Regimen": "Patient Advised on Regimen",
  "Correlate with ECG": "Correlate with ECG",
  "Uploaded Scan": "Uploaded Scan",
  "Dismiss": "Dismiss",
  "ZOOM": "ZOOM",
  "ROT": "ROT",
  "BRIGHTNESS": "BRIGHTNESS",
  "INVERT": "INVERT",
  "Complete Your Profile to Unlock Your Account":
    "Complete Your Profile to Unlock Your Account",
  "Welcome to PulseID! Before viewing or sharing your health records and accessing the full portal features, please review and save your clinical information below.":
    "Welcome to PulseID! Before viewing or sharing your health records and accessing the full portal features, please review and save your clinical information below.",
  "CLINICAL RECORD • READ ONLY": "CLINICAL RECORD • READ ONLY",
  "Authorized clinical system": "Authorized clinical system",
  "Authorized Clinical Network": "Authorized Clinical Network",
  "This record cannot be edited or deleted in the Patient App. Contact your care team if information appears incorrect.":
    "This record cannot be edited or deleted in the Patient App. Contact your care team if information appears incorrect.",
  "Close record": "Close record",
  "Radiology Examination Details": "Radiology Examination Details",
  "Status:": "Status:",
  "Record ID:": "Record ID:",
  "Official Imaging Facility Record": "Official Imaging Facility Record",
  "Imaging Study Viewer": "Imaging Study Viewer",
  "Read-Only Facility Chart": "Read-Only Facility Chart",
  "Patient: {name} ({id})": "Patient: {name} ({id})",
  "Report finalized:": "Report finalized:",
  "Immutable Hash:": "Immutable Hash:",
  "Radiologist Findings & Impression": "Radiologist Findings & Impression",
  "Findings:": "Findings:",
  "Impression:": "Impression:",
  "Added one supplemental imaging scan to study gallery.":
    "Added one supplemental imaging scan to study gallery.",
  "Added {count} supplemental imaging scans to study gallery.":
    "Added {count} supplemental imaging scans to study gallery.",
  "Radiology image annotation appended to clinical observations.":
    "Radiology image annotation appended to clinical observations.",
  "Downloaded signed radiology report.": "Downloaded signed radiology report.",
  "Exported DICOM study archive ({studyId}.dcm)":
    "Exported DICOM study archive ({studyId}.dcm)",
  "Viewing imaging study {studyId} for {name}. Attach or upload DICOM/imaging scans below to inspect or annotate them in this session.":
    "Viewing imaging study {studyId} for {name}. Attach or upload DICOM/imaging scans below to inspect or annotate them in this session.",
  "Radiology Images Gallery": "Radiology Images Gallery",
  "{count} Studies": "{count} Studies",
  "Click any diagnostic scan to open high-resolution light inspection view with inversion & zoom.":
    "Click any diagnostic scan to open high-resolution light inspection view with inversion & zoom.",
  "Add a comment": "Add a comment",
  "Upload Additional Images": "Upload Additional Images",
  "Save Comment": "Save Comment",
  "Doctor's Clinical Observations & Notes": "Doctor's Clinical Observations & Notes",
  "Document clinical synthesis, patient correlation, and treatment decisions anchored to this imaging study.":
    "Document clinical synthesis, patient correlation, and treatment decisions anchored to this imaging study.",
  "Attending:": "Attending:",
  "Quick Clinical Presets": "Quick Clinical Presets",
  "Anchored to PulseID immutable audit trail ({studyId})":
    "Anchored to PulseID immutable audit trail ({studyId})",
  "Doctor's clinical observation signed & saved to study record.":
    "Doctor's clinical observation signed & saved to study record.",
  "Save Clinical Notes": "Save Clinical Notes",
  "High-Resolution Inspection Mode": "High-Resolution Inspection Mode",
  "Zoom In": "Zoom In",
  "Zoom Out": "Zoom Out",
  "Rotate 90°": "Rotate 90°",
  "Back to Report": "Back to Report",
  // Profile image upload & personal info edit
  "Update profile photo": "Update profile photo",
  "Profile photo updated successfully.": "Profile photo updated successfully.",
  "Please choose a PNG, JPG, or WebP image under 5 MB.":
    "Please choose a PNG, JPG, or WebP image under 5 MB.",
  "Live profile photo upload is blocked: backend Patient/Update does not accept multipart image files yet (only Registration/Registration accepts ProfileImage).":
    "Live profile photo upload is blocked: backend Patient/Update does not accept multipart image files yet (only Registration/Registration accepts ProfileImage).",
  "Personal & Contact Information": "Personal & Contact Information",
  "Full Name (English)": "Full Name (English)",
  "Full Name (Arabic)": "Full Name (Arabic)",
  "Health Information": "Health Information",
  // Request History & My Doctors
  "Back to Access Requests": "Back to Access Requests",
  "Review each doctor's access decision and see whether access is still active.":
    "Review each doctor's access decision and see whether access is still active.",
  "Decided requests": "Decided requests",
  "Approved, rejected, or revoked after access began.":
    "Approved, rejected, or revoked after access began.",
  "View Full Request History": "View Full Request History",
  "Access is active": "Access is active",
  "Original expiration": "Original expiration",
  All: "All",
  "Search by doctor, hospital, or request ID...":
    "Search by doctor, hospital, or request ID...",
  "My Doctors": "My Doctors",
  "Physicians who have consulted on or requested access to your clinical profile.":
    "Physicians who have consulted on or requested access to your clinical profile.",
  "Search doctors by name, specialty, or hospital...":
    "Search doctors by name, specialty, or hospital...",
  "View Doctor Profile": "View Doctor Profile",
  "No doctors found matching your criteria.":
    "No doctors found matching your criteria.",
  // Doctor Profile, Visit History & Follow-up
  "Your complete consultation timeline. Newest visits first.":
    "Your complete consultation timeline. Newest visits first.",
  "View Details": "View Details",
  "Visit Details": "Visit Details",
  "PRESCRIBED MEDICATIONS": "PRESCRIBED MEDICATIONS",
  "DOCTOR'S NOTES": "DOCTOR'S NOTES",
  "TREATMENT PLAN": "TREATMENT PLAN",
  RECOMMENDATIONS: "RECOMMENDATIONS",
  "Your doctor's previous instructions and recommended next steps.":
    "Your doctor's previous instructions and recommended next steps.",
  "Recommended next steps": "Recommended next steps",
  "Previous follow-up instructions": "Previous follow-up instructions",
  "Next doctor visit": "Next doctor visit",
  "Pending medical requests": "Pending medical requests",
  "Read-only information from your authorized clinical system":
    "Read-only information from your authorized clinical system",
  "No follow-up instructions recorded yet.":
    "No follow-up instructions recorded yet.",
  // Lab, Radiology, Diagnosis Modals & Cards
  "Add New Lab Test": "Add New Lab Test",
  "Record lab test results and attach the lab report.":
    "Record lab test results and attach the lab report.",
  "Test Name": "Test Name",
  "Enter test name": "Enter test name",
  "Performed By (Lab Technician)": "Performed By (Lab Technician)",
  "Enter doctor's name": "Enter doctor's name",
  "Enter technician's name": "Enter technician's name",
  "Test Date": "Test Date",
  "Additional Notes": "Additional Notes",
  "Enter additional notes": "Enter additional notes",
  "Upload Lab Report (PDF / Image)": "Upload Lab Report (PDF / Image)",
  "Choose files or drag and drop": "Choose files or drag and drop",
  "PDF or image": "PDF or image",
  "Save Record": "Save Record",
  "Add New Radiology Record": "Add New Radiology Record",
  "Record an imaging examination and attach its images and report.":
    "Record an imaging examination and attach its images and report.",
  "Examination Name": "Examination Name",
  "Enter examination name": "Enter examination name",
  "Body Part": "Body Part",
  "e.g. Chest": "e.g. Chest",
  "Performed By (Radiologist / Technician)":
    "Performed By (Radiologist / Technician)",
  "Enter radiologist or technician": "Enter radiologist or technician",
  "Examination Date": "Examination Date",
  "Upload Radiology Images / Report": "Upload Radiology Images / Report",
  "Multiple images and one PDF report": "Multiple images and one PDF report",
  "Add Medical Diagnosis": "Add Medical Diagnosis",
  "Document a diagnosis, treatment recommendations, and follow-up.":
    "Document a diagnosis, treatment recommendations, and follow-up.",
  "Diagnosis Name": "Diagnosis Name",
  "Enter diagnosis name": "Enter diagnosis name",
  "Diagnosing Doctor": "Diagnosing Doctor",
  "Diagnosis Date": "Diagnosis Date",
  Severity: "Severity",
  "Select severity": "Select severity",
  Description: "Description",
  "Describe the diagnosis": "Describe the diagnosis",
  "Follow-up Date (Optional)": "Follow-up Date (Optional)",
  "Upload Diagnosis Report": "Upload Diagnosis Report",
  "Open PDF": "Open PDF",
  "Download Study": "Download Study",
  "Search medical records by title, doctor, or facility...":
    "Search medical records by title, doctor, or facility...",
  // Prescriptions & Pharmacist History
  "Prescriptions from your care team and records you've added.":
    "Prescriptions from your care team and records you've added.",
  "saved prescriptions": "saved prescriptions",
  "Prescribed by": "Prescribed by",
  "Dispensed by": "Dispensed by",
  Instructions: "Instructions",
  "Prescription details": "Prescription details",
  "Prescription information": "Prescription information",
  "Prescription ID": "Prescription ID",
  "Added date": "Added date",
  "Dispensed date": "Dispensed date",
  "Medication details": "Medication details",
  Quantity: "Quantity",
  Dosage: "Dosage",
  Frequency: "Frequency",
  Duration: "Duration",
  "Medical professionals": "Medical professionals",
  "Prescribing doctor": "Prescribing doctor",
  "Dispensing pharmacist and pharmacy": "Dispensing pharmacist and pharmacy",
  "ADDED BY PATIENT": "ADDED BY PATIENT",
  "PATIENT ADDED": "PATIENT ADDED",
  DISPENSED: "DISPENSED",
  "Create new prescription": "Create new prescription",
  "Record new clinical prescription, specify medications, and authorize pharmacy fulfillment.":
    "Record new clinical prescription, specify medications, and authorize pharmacy fulfillment.",
  "Prescription date": "Prescription date",
  "Medication name": "Medication name",
  "Unit Type": "Unit Type",
  "Select unit": "Select unit",
  "Usage / administration instructions": "Usage / administration instructions",
  "Add Another Medication": "Add Another Medication",
  "Save prescription": "Save prescription",
  "Clear form": "Clear form",
  "Pharmacist History": "Pharmacist History",
  "Back to Medical Records": "Back to Medical Records",
  "Dispensing transactions": "Dispensing transactions",
  "Dispensing History": "Dispensing History",
  "Most recent first": "Most recent first",
  "Doctor Prescriptions": "Doctor Prescriptions",
  "Pharmacist OTC": "Pharmacist OTC",
  "Doctor Prescribed": "Doctor Prescribed",
  ...patientProfileDeleteEn,
  ...patientVisitsHistoryEn,
  ...patientOtcRecordsEn,
  ...patientMedicalInfoEn,
} as const;

const patientMessagesAr: { [K in keyof typeof patientMessagesEn]: string } = {
  "Patient Information": "معلومات المريض",
  "Manage your personal details and emergency contact information securely.":
    "أدر بياناتك الشخصية ومعلومات جهة الاتصال في حالات الطوارئ بأمان.",
  "Medical Records": "السجلات الطبية",
  "Review and manage your authenticated personal health data and diagnostic reports securely anchored with PulseID biometric telemetry.":
    "راجع بياناتك الصحية الشخصية المعتمدة وتقاريرك التشخيصية وأدرها بأمان مع توثيقها عبر PulseID.",
  "Share Record": "مشاركة السجل",
  "Export PDF": "تصدير PDF",
  "Encrypted QR link copied to clipboard for authorized doctor consultation!":
    "تم نسخ رابط QR مشفّر إلى الحافظة لاستشارة طبيب مخوّل!",
  "Encrypted clinical summary copied to clipboard!":
    "تم نسخ الملخص السريري المشفّر إلى الحافظة!",
  "Failed to save health information.": "تعذّر حفظ المعلومات الصحية.",
  "Unable to load recent medical activity.": "تعذّر تحميل أحدث الأنشطة الطبية.",
  "Your health information has been updated and synchronized successfully!":
    "تم تحديث معلوماتك الصحية ومزامنتها بنجاح!",
  "Date of Birth": "تاريخ الميلاد",
  "Blood Type": "فصيلة الدم",
  "Blood types unavailable from server": "فصائل الدم غير متاحة من الخادم",
  "Chronic Conditions": "الأمراض المزمنة",
  "Enter a condition": "أدخل حالة مرضية",
  Allergies: "الحساسية",
  "Enter an allergy": "أدخل نوع حساسية",
  "Current Medications": "الأدوية الحالية",
  "Enter a medication": "أدخل دواءً",
  "Previous Medical History": "التاريخ الطبي السابق",
  "Enter previous medical conditions or relevant history.":
    "أدخل الحالات الطبية السابقة أو المعلومات ذات الصلة.",
  "Active Follow-up": "متابعة نشطة",
  Recent: "حديث",
  Recorded: "مسجل",
  Active: "نشط",
  "PulseID Patient Portal — Your Health Journey. All in One Place.":
    "بوابة PulseID للمرضى — رحلتك الصحية في مكان واحد.",
  "Failed to load doctor profile.": "تعذّر تحميل الملف الشخصي للطبيب.",
  "Doctor Overview": "نظرة عامة على الطبيب",
  "Medical Records tab": "السجلات الطبية",
  "Follow-up": "المتابعة",
  Close: "إغلاق",
  Send: "إرسال",
  "Ask a question about your medical history, labs, or prescriptions...":
    "اطرح سؤالًا حول تاريخك الطبي أو تحاليلك أو وصفاتك الطبية...",
  "PA STANDING": "أمامي خلفي بوضع الوقوف",
  "LATERAL LEFT": "جانبي أيسر",
  "Pulse ID Clinical Telemetry": "القياسات السريرية لـ Pulse ID",
  "Close Radiology Examination Details": "إغلاق تفاصيل الفحص الإشعاعي",
  "Examination Type": "نوع الفحص",
  "Chest X-ray · PA & lateral": "أشعة سينية للصدر · أمامية وجانبية",
  "Digital Radiography (DR)": "التصوير الشعاعي الرقمي (DR)",
  "Requesting Doctor": "الطبيب طالب الفحص",
  "Cardiothoracic Outpatient Clinic": "عيادة القلب والصدر الخارجية",
  "Performing Facility": "المنشأة المنفذة",
  "Reporting Radiologist": "اختصاصي الأشعة مُعدّ التقرير",
  "Consultant Radiologist (Lic. #RAD-7821)":
    "استشاري أشعة (رقم الترخيص #RAD-7821)",
  "Examination Timestamp": "وقت الفحص",
  "Network Cryptographic Verification": "التحقق التشفيري عبر الشبكة",
  Findings: "النتائج",
  Impression: "الانطباع",
  "Official Attachments:": "المرفقات الرسمية:",
  "Enter radiologic region observation (e.g., Right costophrenic angle clear)...":
    "أدخل ملاحظة عن المنطقة الشعاعية (مثال: الزاوية الضلعية الحجابية اليمنى صافية)...",
  "Document clinician synthesis and follow-up correlation...":
    "وثّق خلاصة الطبيب والارتباط بالمتابعة...",
  "Exit inspection mode": "الخروج من وضع الفحص",
  "Walk 5,000 Steps a Day": "امشِ 5,000 خطوة يوميًا",
  "and Earn EGP 10 Daily!": "واربح 10 جنيهات يوميًا!",
  "Athletic man walking": "رجل رياضي يمشي",
  "Medical Information": "المعلومات الطبية",
  "View my profile": "عرض ملفي الشخصي",
  Facebook: "فيسبوك",
  LinkedIn: "لينكدإن",
  Instagram: "إنستغرام",
  TikTok: "تيك توك",
  "Pulse ID:": "معرّف Pulse ID:",
  "Sync:": "المزامنة:",
  "Medical Records action": "السجلات الطبية",
  "Upload Prescription": "تحميل وصفة طبية",
  "Access Requests": "طلبات الوصول",
  Prescription: "وصفة طبية",
  "Lab Results": "نتائج المختبر",
  Diagnosis: "التشخيص",
  Radiology: "الأشعة",
  "See All Activity": "عرض كل الأنشطة",
  "Physician:": "الطبيب:",
  "Date:": "التاريخ:",
  Requested: "تاريخ الطلب",
  "Access expires": "انتهاء صلاحية الوصول",
  Approved: "تمت الموافقة",
  Access: "الوصول",
  "Permission can be ended at any time":
    "يمكن إنهاء الإذن في أي وقت",
  "Close dialog": "إغلاق مربع الحوار",
  "Reject Request": "رفض الطلب",
  "Approve Access": "الموافقة على الوصول",
  "Revoke Access": "إلغاء الوصول",
  "Clinical Follow-up Unavailable": "المتابعة السريرية غير متاحة",
  "Back to my doctors": "العودة إلى أطبائي",
  "Total Visits": "إجمالي الزيارات",
  "First Visit": "الزيارة الأولى",
  "Last Visit": "آخر زيارة",
  "Total Prescriptions": "إجمالي الوصفات الطبية",
  "Total Diagnoses": "إجمالي التشخيصات",
  Pending: "قيد الانتظار",
  Completed: "مكتمل",
  "Failed to load prescriptions and tests.":
    "تعذّر تحميل الوصفات الطبية والفحوصات.",
  "Close modal": "إغلاق النافذة",
  "Patient:": "المريض:",
  Name: "الاسم",
  "e.g. Asthma, Lisinopril...": "مثال: الربو، ليسينوبريل...",
  "Details / Notes": "التفاصيل / الملاحظات",
  "Dosage, reaction, facility notes...": "الجرعة أو التفاعل أو ملاحظات المنشأة...",
  "Diagnosed:": "تاريخ التشخيص:",
  "Verified through:": "تم التحقق عبر:",
  "Edit Condition": "تعديل الحالة",
  "View History": "عرض السجل",
  "Edit Allergy": "تعديل الحساسية",
  "Assigned therapy:": "العلاج الموصوف:",
  "Verified through respiratory care record":
    "تم التحقق عبر سجل رعاية الجهاز التنفسي",
  "Dispensed:": "تم الصرف من:",
  "Edit Prescription": "تعديل الوصفة الطبية",
  "Edit Surgery": "تعديل العملية الجراحية",
  "Chronic Conditions category": "الأمراض المزمنة",
  "Previous Surgeries": "العمليات الجراحية السابقة",
  Edit: "تعديل",
  "Add Emergency Contact": "إضافة جهة اتصال للطوارئ",
  Delete: "حذف",
  "Add Emergency Contact title": "إضافة جهة اتصال للطوارئ",
  "Edit Emergency Contact": "تعديل جهة اتصال للطوارئ",
  "Full Name": "الاسم الكامل",
  "e.g. Mahmoud Hassan": "مثال: Mahmoud Hassan",
  "Phone Number": "رقم الهاتف",
  "Save Contact": "حفظ جهة الاتصال",
  "Update Contact": "تحديث جهة الاتصال",
  "e.g. +20 122 345 6789": "مثال: ‎+20 122 345 6789",
  Relationship: "صلة القرابة",
  Father: "الأب",
  Mother: "الأم",
  Spouse: "الزوج أو الزوجة",
  Brother: "الأخ",
  Sister: "الأخت",
  Other: "أخرى",
  "PulseID Diagnostic Imaging": "التصوير التشخيصي في PulseID",
  "Close DICOM Viewer": "إغلاق عارض DICOM",
  "High-Fidelity PACS Radiographic Viewer":
    "عارض صور أشعة PACS عالي الدقة",
  "Multi-planar DICOM reconstructed slice: Axial / Coronal / Sagittal":
    "مقطع DICOM مُعاد بناؤه متعدد المستويات: محوري / إكليلي / سهمي",
  "Patient consent verified • Audit logging active":
    "تم التحقق من موافقة المريض • تسجيل التدقيق نشط",
  "Medical History": "التاريخ الطبي",
  "Lab Tests & Biomarkers": "التحاليل والمؤشرات الحيوية",
  "Radiology & X-rays": "الأشعة السينية والتصوير الإشعاعي",
  "Medical Diagnoses": "التشخيصات الطبية",
  Prescriptions: "الوصفات الطبية",
  "OTC Dispensing History": "سجل صرف الأدوية دون وصفة",
  "OTC Dispensing": "صرف الأدوية دون وصفة",
  "Search medications or pharmacy": "ابحث عن الأدوية أو الصيدلية",
  "From:": "من:",
  "To:": "إلى:",
  "Requested by:": "طلبه:",
  "Ordered:": "تاريخ الطلب:",
  "Radiologist Impression:": "انطباع اختصاصي الأشعة:",
  "DICOM Ready": "ملف DICOM جاهز",
  "Open DICOM Viewer": "فتح عارض DICOM",
  "Download Scan (42 MB)": "تنزيل الفحص (42 ميغابايت)",
  PDF: "PDF",
  Diagnostics: "التشخيصات",
  "Upload Diagnostic Report": "تحميل تقرير تشخيصي",
  "Click or drag & drop diagnostic file":
    "انقر أو اسحب الملف التشخيصي وأفلته هنا",
  "PDF, DICOM (.dcm), JPG, PNG up to 50MB":
    "PDF أو DICOM (.dcm) أو JPG أو PNG حتى 50 ميغابايت",
  "Patient Information heading": "معلومات المريض",
  "View, monitor, and synchronize your authenticated clinical records securely anchored with PulseID biometric telemetry.":
    "اطّلع على سجلاتك السريرية المعتمدة وراقبها وزامنها بأمان مع توثيقها عبر PulseID.",
  "Review who can access your health records. Approve only what you're comfortable sharing, and revoke access at any time.":
    "راجع من يمكنه الوصول إلى سجلاتك الصحية. وافق فقط على ما ترغب في مشاركته، ويمكنك إلغاء الوصول في أي وقت.",
  "Your records. Your permission.": "سجلاتك. وإذنك.",
  "Nothing is shared while a request is pending. Review the exact records and permission level before you approve.":
    "لا تتم مشاركة أي شيء ما دام الطلب قيد الانتظار. راجع السجلات ومستوى الإذن بدقة قبل الموافقة.",
  "Pending Requests": "الطلبات المعلقة",
  "Review the requested information before making a decision. No access has been granted.":
    "راجع المعلومات المطلوبة قبل اتخاذ القرار. لم يتم منح أي صلاحية وصول.",
  "No pending access requests. You have reviewed all active clinical requests.":
    "لا توجد طلبات وصول معلقة. لقد راجعت جميع الطلبات السريرية النشطة.",
  "Active Access": "الوصول النشط",
  "Authorized healthcare professionals who can currently view your records.":
    "مهنيو الرعاية الصحية المخوّلون الذين يمكنهم الاطلاع على سجلاتك حاليًا.",
  "Request History": "سجل الطلبات",
  "A transparent record of your past decisions. These doctors have no current access.":
    "سجل واضح لقراراتك السابقة. لا يملك هؤلاء الأطباء صلاحية وصول حاليًا.",
  "Your medical journey, securely recorded.":
    "رحلتك الطبية موثقة بأمان.",
  "Read-only records from your authorized clinical system. Only your care team can change clinical information.":
    "سجلات للقراءة فقط من نظامك السريري المخوّل. يمكن لفريق رعايتك وحده تغيير المعلومات السريرية.",
  "Recent Medical Activity": "أحدث الأنشطة الطبية",
  "Seamlessly synchronizing diagnostic evaluations, digital lab releases, and clinical consults.":
    "مزامنة سلسة للتقييمات التشخيصية ونتائج المختبر الرقمية والاستشارات السريرية.",
  "No recent medical activity recorded yet for your account.":
    "لا توجد أنشطة طبية حديثة مسجلة لحسابك حتى الآن.",
  "Prescription Refill & Dosage Details": "تفاصيل إعادة صرف الوصفة والجرعة",
  "Comprehensive Metabolic Panel & CBC": "تحليل الأيض الشامل وتعداد الدم الكامل",
  "Routine Cardiology & Vitals Consultation": "استشارة دورية للقلب والعلامات الحيوية",
  "Chest X-Ray & Digital Radiology Scan": "أشعة سينية للصدر وفحص أشعة رقمي",
  "Today, 10:30 AM": "اليوم، 10:30 ص",
  "Yesterday, 04:15 PM": "أمس، 04:15 م",
  "Oct 24, 2026": "24 أكتوبر 2026",
  "Oct 20, 2026": "20 أكتوبر 2026",
  "Verified by Dr. Hassan": "تم التحقق بواسطة د. حسن",
  "Cairo Clinical Labs": "مختبرات القاهرة السريرية",
  "Cardiology Dept.": "قسم أمراض القلب",
  "Al Borg Scan Center": "مركز البرج للتصوير",
  "Authenticated Patient": "المريض المصادق عليه",
  "Pending Requests section": "الطلبات المعلقة",
  "3 Nov 2026": "3 نوفمبر 2026",
  Rejected: "مرفوض",
  Revoked: "ملغى",
  "Request from {doctor} marked as {status}.":
    "تم تحديث طلب {doctor} إلى الحالة: {status}.",
  "Failed to load patient access requests.":
    "تعذّر تحميل طلبات الوصول الخاصة بالمريض.",
  "Invalid request identifier; cannot update backend consent status.":
    "معرّف الطلب غير صالح؛ تعذّر تحديث حالة الموافقة في الخادم.",
  "Backend rejected the consent status update.":
    "رفض الخادم تحديث حالة الموافقة.",
  "Failed to submit consent decision to backend.":
    "تعذّر إرسال قرار الموافقة إلى الخادم.",
  "Failed to load medical information from PulseID backend.":
    "تعذّر تحميل المعلومات الطبية من خادم PulseID.",
  "Authenticated patient ID is required to add medical records.":
    "يلزم معرّف المريض المصادق عليه لإضافة السجلات الطبية.",
  "Failed to save medical item to backend.":
    "تعذّر حفظ العنصر الطبي في الخادم.",
  "Authenticated patient ID is required to save emergency contacts.":
    "يلزم معرّف المريض المصادق عليه لحفظ جهات اتصال الطوارئ.",
  "Failed to add emergency contact on backend.":
    "تعذّرت إضافة جهة اتصال الطوارئ إلى الخادم.",
  "Valid contact record ID is required to update on backend.":
    "يلزم معرّف سجل جهة اتصال صالح لتحديثه في الخادم.",
  "Failed to update emergency contact on backend.":
    "تعذّر تحديث جهة اتصال الطوارئ في الخادم.",
  "Invalid backend emergency contact ID.":
    "معرّف جهة اتصال الطوارئ في الخادم غير صالح.",
  "Failed to delete emergency contact on backend.":
    "تعذّر حذف جهة اتصال الطوارئ من الخادم.",
  "Clinical Record": "سجل سريري",
  "Recent health update": "تحديث صحي حديث",
  "Patient Health Information": "المعلومات الصحية للمريض",
  "Update and manage your medical details easily.":
    "حدّث بياناتك الطبية وأدرها بسهولة.",
  "Backend reference unseeded": "لم تتم تهيئة البيانات المرجعية في الخادم",
  "+Add": "+إضافة",
  Remove: "إزالة",
  Cancel: "إلغاء",
  "Saving...": "جارٍ الحفظ...",
  "Save Information": "حفظ المعلومات",
  "Your Health Journey.": "رحلتك الصحية.",
  "All in One Place.": "كلها في مكان واحد.",
  "Access your medical records and health information securely, all in one place. Stay informed and in control of your healthcare journey.":
    "يمكنك الوصول بأمان إلى سجلاتك ومعلوماتك الصحية في مكان واحد. ابقَ على اطلاع وتحكّم في رحلتك الصحية.",
  "FOLLOW THE SUMMIT:": "تابع القمة:",
  "Quick Actions": "إجراءات سريعة",
  "Direct access to essential healthcare workflows, identity verification, and patient intelligence tools.":
    "وصول مباشر إلى إجراءات الرعاية الصحية الأساسية والتحقق من الهوية وأدوات معلومات المرضى.",
  "View medical history, diagnoses, prescriptions, lab results, and medical imaging.":
    "اعرض التاريخ الطبي والتشخيصات والوصفات الطبية ونتائج المختبر والتصوير الطبي.",
  "Scan and upload a prescription image to automatically extract and verify clinical details using OCR.":
    "امسح صورة الوصفة الطبية وحمّلها لاستخراج التفاصيل السريرية والتحقق منها تلقائيًا باستخدام OCR.",
  "Review, approve, or revoke medical professionals' and hospital access permissions anytime.":
    "راجع أذونات وصول اختصاصيي الرعاية الصحية والمستشفيات ووافق عليها أو ألغها في أي وقت.",
  "Ask questions and receive instant, personalized clinical guidance based on your verified medical records.":
    "اطرح الأسئلة واحصل على إرشادات سريرية فورية ومخصّصة استنادًا إلى سجلاتك الطبية المعتمدة.",
  "Synchronize latest data": "مزامنة أحدث البيانات",
  "Syncing...": "جارٍ المزامنة...",
  "Sync failed. Showing previously loaded data.":
    "تعذّرت المزامنة. يتم عرض البيانات المحمّلة سابقًا.",
  "Loading blood types...": "جارٍ تحميل فصائل الدم...",
  "Complete your health information to finish setting up your PulseID profile.":
    "أكمل معلوماتك الصحية لإنهاء إعداد ملفك الشخصي في PulseID.",
  "Unable to verify profile status. Please retry.":
    "تعذّر التحقق من حالة الملف الشخصي. يرجى المحاولة مرة أخرى.",
  "Prescription scanned and saved to your verified medical records.":
    "تم مسح الوصفة الطبية وحفظها في سجلاتك الطبية المعتمدة.",
  "Get started Now": "ابدأ الآن",
  "Visit History Unavailable": "سجل الزيارات غير متاح",
  "Unable to load": "تعذّر التحميل",
  "Personal Information": "المعلومات الشخصية",
  "Contact Information": "معلومات الاتصال",
  Gender: "الجنس",
  "Email Address": "البريد الإلكتروني",
  Male: "ذكر",
  Female: "أنثى",
  "National ID": "الرقم القومي",
  Address: "العنوان",
  "Not recorded": "غير مسجل",
  "Your contact details are kept private and secure.":
    "تُحفظ بيانات الاتصال الخاصة بك بسرية وأمان.",
  "Emergency Contact": "جهة اتصال للطوارئ",
  "Add someone we can contact on your behalf in case of an emergency.":
    "أضف شخصًا يمكننا الاتصال به نيابةً عنك في حالات الطوارئ.",
  "No emergency contacts saved yet. Add a trusted contact so care teams can reach them in an emergency.":
    "لم يتم حفظ جهات اتصال للطوارئ بعد. أضف شخصًا موثوقًا ليتمكن فريق الرعاية من التواصل معه عند الطوارئ.",
  "Contact Full Name": "الاسم الكامل لجهة الاتصال",
  "Relationship options when adding a contact: Father · Mother · Brother · Sister · Spouse · Other":
    "خيارات صلة القرابة عند إضافة جهة اتصال: الأب · الأم · الأخ · الأخت · الزوج أو الزوجة · أخرى",
  "PRIMARY GROUP": "فصيلة الدم الرئيسية",
  Verified: "تم التحقق",
  "Patient Account": "حساب المريض",
  Unassigned: "غير معيّن",
  "Adult • {age} Yrs": "بالغ • {age} سنة",
  "Minor • {age} Yrs": "قاصر • {age} سنة",
  "Today, 10:45 AM": "اليوم، 10:45 ص",
  "Doctor Profile": "الملف الشخصي للطبيب",
  "View your doctor's information, previous visits, and medical recommendations.":
    "اطّلع على معلومات طبيبك وزياراتك السابقة والتوصيات الطبية.",
  "Currently associated": "مرتبط حاليًا",
  "VERIFIED MEDICAL LICENSE": "ترخيص طبي موثّق",
  "CLINIC ADDRESS": "عنوان العيادة",
  "CLINIC CONTACT": "التواصل مع العيادة",
  "FIRST RECORDED VISIT": "أول زيارة مسجلة",
  "Recorded consultations": "الاستشارات المسجلة",
  "Care journey began": "بداية رحلة الرعاية",
  "Most recent consultation": "أحدث استشارة",
  "Across all visits": "في جميع الزيارات",
  "Unique diagnoses": "التشخيصات المختلفة",
  "Registered Physician": "طبيب مسجل",
  "Clinical Care": "الرعاية السريرية",
  "Pending verification": "بانتظار التحقق",
  "Not listed": "غير مدرج",
  "No consultation visit timeline endpoint is exposed in Swagger v1 yet. Check Prescriptions & Tests for live clinical records.":
    "لا تتوفر بعد نقطة نهاية لجدول الزيارات الاستشارية في Swagger v1. راجع الوصفات والفحوصات للاطلاع على السجلات السريرية المباشرة.",
  "Structured follow-up scheduling endpoints are not yet exposed in the backend API.":
    "لم تُتح بعد نقاط نهاية جدولة المتابعة المنظمة في واجهة الخادم.",
  "Visit History": "سجل الزيارات",
  "Your complete consultation timeline with Dr. Laila Mostafa. Newest visits first.":
    "الجدول الزمني الكامل لاستشاراتك مع د. Laila Mostafa، مرتبة من الأحدث.",
  "RECORDED SYMPTOMS": "الأعراض المسجلة",
  "DIAGNOSIS": "التشخيص",
  "CLINICAL NOTES": "الملاحظات السريرية",
  "FOLLOW-UP RECOMMENDATIONS": "توصيات المتابعة",
  "NEXT APPOINTMENT": "الموعد القادم",
  "In-person follow-up": "متابعة حضورية",
  "Initial consultation": "الاستشارة الأولية",
  "Clinical Follow-up": "المتابعة السريرية",
  "Review upcoming steps, lifestyle recommendations, and historical care guidance.":
    "راجع الخطوات القادمة وتوصيات نمط الحياة وإرشادات الرعاية السابقة.",
  "Recommended Next Steps": "الخطوات التالية الموصى بها",
  "NEXT CLINIC CONSULTATION": "الاستشارة التالية في العيادة",
  "PENDING LABORATORY TEST": "تحليل مخبري قيد الانتظار",
  "Complete HbA1c Blood Panel": "إكمال تحليل الدم HbA1c",
  "Previous Follow-up Instructions": "تعليمات المتابعة السابقة",
  "DAILY GLUCOSE MONITORING": "مراقبة سكر الدم يوميًا",
  "Log fasting glucose 3 mornings per week":
    "سجّل مستوى سكر الدم الصائم في 3 صباحات أسبوعيًا",
  "ANNUAL THYROID OBSERVATION": "متابعة الغدة الدرقية السنوية",
  "Ultrasound surveillance in Jul 2027": "متابعة بالموجات فوق الصوتية في يوليو 2027",
  "Recorded by Dr. Laila Mostafa": "مسجل بواسطة د. Laila Mostafa",
  "Author:": "المؤلف:",
  "Consultant Endocrinologist": "استشاري أمراض الغدد الصماء",
  "Endocrinology & Diabetes": "الغدد الصماء والسكري",
  "Sample clinical data • Patient: {patient} • Records through {date}":
    "بيانات سريرية تجريبية • المريض: {patient} • السجلات حتى {date}",
  "Live session • Patient: {patient}": "جلسة مباشرة • المريض: {patient}",
  "Attending Doctor": "الطبيب المعالج",
  "Medication records prescribed by this doctor. Open a record to review the full instructions.":
    "سجلات الأدوية التي وصفها هذا الطبيب. افتح سجلًا لمراجعة التعليمات كاملة.",
  "No prescriptions recorded yet for this account.":
    "لا توجد وصفات طبية مسجلة لهذا الحساب حتى الآن.",
  "DOSAGE & FREQUENCY": "الجرعة وتكرار الاستخدام",
  PRESCRIBED: "تاريخ الوصف",
  DURATION: "المدة",
  "Related visit:": "الزيارة المرتبطة:",
  "View prescription": "عرض الوصفة الطبية",
  "Medical Tests & Requests": "الفحوصات والطلبات الطبية",
  "Laboratory, imaging, and referral records associated with your visits.":
    "سجلات المختبر والتصوير والإحالات المرتبطة بزياراتك.",
  "No medical tests or diagnostic requests recorded yet.":
    "لا توجد فحوصات طبية أو طلبات تشخيصية مسجلة حتى الآن.",
  "LABORATORY TEST": "تحليل مخبري",
  "REQUEST DATE": "تاريخ الطلب",
  "RELATED VISIT": "الزيارة المرتبطة",
  "FOLLOW-UP DATE": "تاريخ المتابعة",
  "View request": "عرض الطلب",
  Final: "نهائي",
  Resolved: "تمت المعالجة",
  "As prescribed": "حسب الوصفة",
  "Course of therapy": "مدة العلاج",
  "Follow clinical directions.": "اتبع التعليمات السريرية.",
  "Diagnostic Lab Test": "تحليل مخبري تشخيصي",
  "Laboratory Diagnostic Panel": "لوحة تحاليل مخبرية تشخيصية",
  "Routine follow-up": "متابعة دورية",
  "Standard diagnostic protocol.": "بروتوكول تشخيصي قياسي.",
  "Upload & Digitize Prescription": "تحميل الوصفة الطبية ورقمنتها",
  "Scan or upload a prescription to automatically extract clinical details using OCR.":
    "امسح الوصفة الطبية أو حمّلها لاستخراج التفاصيل السريرية تلقائيًا باستخدام OCR.",
  "Click to select or drop prescription scan":
    "انقر لاختيار صورة الوصفة الطبية أو أفلتها هنا",
  "Supports JPEG, PNG, or PDF images up to 10MB":
    "يدعم صور JPEG وPNG وملفات PDF حتى 10 ميغابايت",
  "Simulate Egyptian Doctor Prescription Scan":
    "محاكاة مسح وصفة طبيب مصري",
  "Extracting Prescription Telemetry...": "جارٍ استخراج بيانات الوصفة الطبية...",
  "Applying OCR neural model calibrated on handwritten clinical scripts.":
    "جارٍ تطبيق نموذج OCR العصبي المُهيأ للوصفات السريرية المكتوبة بخط اليد.",
  "OCR Extraction Completed: 2 standardized medications recognized.":
    "اكتمل استخراج OCR: تم التعرف على دواءين موحدين.",
  "File attached: {file} (OCR backend parser not connected yet)":
    "تم إرفاق الملف: {file} (لم يتم ربط محلل OCR بالخادم بعد)",
  "Clinic:": "العيادة:",
  "Standardized Medications": "الأدوية الموحدة",
  "Save to Medical Records": "حفظ في السجلات الطبية",
  "Select Sample Scan": "اختيار صورة مسح تجريبية",
  "No document selected.": "لم يتم اختيار مستند.",
  "Pending OCR verification": "بانتظار التحقق عبر OCR",
  "Uploaded Patient Document": "مستند المريض المحمّل",
  Document: "مستند",
  "Waiting for your decision": "بانتظار قرارك",
  "Approved by you": "وافقت عليه",
  "Rejected or revoked": "مرفوض أو ملغى",
  "record categories": "فئات السجلات",
  "REASON FOR ACCESS": "سبب الوصول",
  "APPROVED SCOPE": "نطاق الوصول الموافق عليه",
  "Edit permission": "صلاحية التعديل",
  "View permission": "صلاحية العرض",
  "Review & Approve": "مراجعة وموافقة",
  Reject: "رفض",
  "Not granted": "لم يُمنح",
  "No access was granted": "لم يتم منح صلاحية وصول",
  "Access has been revoked": "تم إلغاء الوصول",
  "Reject this request?": "هل تريد رفض هذا الطلب؟",
  "{doctor} will not receive access to your records.":
    "لن يحصل {doctor} على صلاحية الوصول إلى سجلاتك.",
  "Requested information": "المعلومات المطلوبة",
  "{doctor} asked for view and edit permission on:":
    "طلب {doctor} صلاحية عرض وتعديل:",
  "Diagnoses & Conditions": "التشخيصات والحالات",
  "Reason:": "السبب:",
  "Patient requested consultation review for current medications.":
    "طلب المريض مراجعة الأدوية الحالية ضمن الاستشارة.",
  "No records will be shared": "لن تتم مشاركة أي سجلات",
  "The request will be marked Rejected in your history. {doctor} can submit a new request if needed.":
    "سيُسجّل الطلب كمرفوض في سجلك. ويمكن لـ{doctor} تقديم طلب جديد عند الحاجة.",
  "You can change your mind later only if {doctor} submits a new request. Rejecting will not affect your care.":
    "يمكنك تغيير رأيك لاحقًا فقط إذا قدّم {doctor} طلبًا جديدًا. لن يؤثر الرفض على رعايتك.",
  "Revoke {doctor}'s access?": "هل تريد إلغاء صلاحية وصول {doctor}؟",
  "End this doctor's permission to view your shared health information.":
    "أوقف صلاحية هذا الطبيب للاطلاع على معلوماتك الصحية التي شاركتها.",
  "Active sharing scope": "نطاق المشاركة النشط",
  "Access will end for all {count} currently shared categories:":
    "سينتهي الوصول إلى جميع الفئات المشتركة حاليًا وعددها {count}:",
  "Lab Tests": "التحاليل المخبرية",
  Diagnoses: "التشخيصات",
  "Access stops immediately": "يتوقف الوصول فورًا",
  "{doctor} will no longer be able to open these records through Pulse ID. The request will be marked Revoked in your history, and the doctor will be notified.":
    "لن يتمكن {doctor} من فتح هذه السجلات عبر Pulse ID. سيُسجّل الطلب كملغى في سجلك وسيتم إخطار الطبيب.",
  "Revoking access does not remove copies already downloaded or information already used in your care. New access will require a new request and your approval.":
    "لا يؤدي إلغاء الوصول إلى حذف النسخ التي تم تنزيلها أو المعلومات التي استُخدمت في رعايتك. ويتطلب الوصول مجددًا طلبًا جديدًا وموافقتك.",
  "Review & Approve Access": "مراجعة الموافقة على الوصول",
  "Check exactly what you'll share with {doctor} before giving permission.":
    "تحقق بدقة مما ستشاركه مع {doctor} قبل منح الإذن.",
  "ACCESS REASON": "سبب الوصول",
  "Review cardiac risk factors before your cardiology consultation.":
    "مراجعة عوامل الخطورة القلبية قبل استشارتك لدى طبيب القلب.",
  "Information you will share": "المعلومات التي ستشاركها",
  "Only the 5 records listed below. Other records and future uploads are not included.":
    "السجلات الخمسة المدرجة أدناه فقط. لا تشمل المشاركة سجلات أخرى أو تحميلات مستقبلية.",
  "2 records": "سجلان",
  "2 results": "نتيجتان",
  "Not shared: Prescriptions, radiology, other medical records, or your Pulse ID biometric data.":
    "لن تتم مشاركة الوصفات الطبية أو الأشعة أو السجلات الطبية الأخرى أو بياناتك الحيوية في Pulse ID.",
  "View only · Ends {date} (Cairo)": "عرض فقط · ينتهي {date} (القاهرة)",
  "{doctorShortName} can read these records, but cannot edit them. Access begins when you approve. You can revoke it earlier from Active Access.":
    "يمكن لـ{doctorShortName} قراءة هذه السجلات دون تعديلها. يبدأ الوصول بعد موافقتك، ويمكنك إلغاؤه مبكرًا من قسم الوصول النشط.",
  "By approving, you allow {doctor} to view only the information listed above until the stated expiration.":
    "بموافقتك، تسمح لـ{doctor} بالاطلاع فقط على المعلومات المذكورة أعلاه حتى تاريخ انتهاء الصلاحية المحدد.",
  Patient: "المريض",
  "View only · Ends {date}, 11:59 PM (Cairo)":
    "عرض فقط · ينتهي {date}، 11:59 مساءً (القاهرة)",
  "No records shared": "لم تتم مشاركة أي سجلات",
  "No active access": "لا يوجد وصول نشط",
  "Access revoked on": "تم إلغاء الوصول في",
  "Rejected {date} · No records shared": "مرفوض {date} · لم تتم مشاركة أي سجلات",
  "Access revoked on {date} · No active access":
    "تم إلغاء الوصول في {date} · لا يوجد وصول نشط",
  "Long-term diagnosed conditions undergoing active monitoring and regular medical management.":
    "حالات مزمنة مشخصة تخضع للمراقبة النشطة والمتابعة الطبية المنتظمة.",
  "2 Active Conditions": "حالتان نشطتان",
  "{count} Active Conditions": "{count} حالات نشطة",
  "{count} Logged": "{count} مسجل",
  Documented: "موثق",
  Physician: "طبيب",
  Past: "سابق",
  "Add Condition": "إضافة حالة",
  "Primary Physician:": "الطبيب الأساسي:",
  "LATEST READING": "أحدث قراءة",
  "Normal Controlled": "طبيعي ومنضبط",
  "CONNECTED DEVICE": "الجهاز المتصل",
  "Auto-sync active": "المزامنة التلقائية نشطة",
  "ASSIGNED THERAPY": "العلاج المحدد",
  "Monitored via Connected Omron Device Ecosystem":
    "تتم المراقبة عبر منظومة أجهزة Omron المتصلة",
  "Last reading recorded:": "آخر قراءة مسجلة:",
  "IDENTIFIED TRIGGERS": "المحفزات المحددة",
  "EMERGENCY PROTOCOL & RELIEF": "إجراءات الطوارئ والتخفيف",
  "Verified with Ministry of Health National Respiratory Registry":
    "تم التحقق عبر السجل الوطني لأمراض الجهاز التنفسي بوزارة الصحة",
  "Last consultation:": "آخر استشارة:",
  "HYPERTENSION FOLLOW-UP": "متابعة ارتفاع ضغط الدم",
  "ASTHMA FOLLOW-UP": "متابعة الربو",
  "No chronic conditions documented yet. Click “Add Condition” to add a chronic disease record.":
    "لم يتم توثيق حالات مزمنة بعد. انقر على «إضافة حالة» لإضافة سجل مرض مزمن.",
  "Documented allergens, reaction history, and emergency precautions.":
    "مسببات الحساسية الموثقة وردود الفعل والاحتياطات الطارئة.",
  "2 Logged": "عنصران مسجلان",
  "Add Allergy": "إضافة حساسية",
  "Drug allergy • Confirmed in clinical record":
    "حساسية دوائية • مؤكدة في السجل السريري",
  "REACTION TYPE": "نوع التفاعل",
  SEVERITY: "الشدة",
  "EMERGENCY WARNING — Do not administer penicillin":
    "تحذير طارئ — يُمنع إعطاء البنسلين",
  "Tell every treating clinician about this allergy. For breathing difficulty or throat swelling, seek emergency medical care immediately.":
    "أخبر جميع الأطباء المعالجين بهذه الحساسية. اطلب الرعاية الطبية الطارئة فورًا عند صعوبة التنفس أو تورم الحلق.",
  "Allergy documented in patient record": "تم توثيق الحساسية في سجل المريض",
  "Status: Active": "الحالة: نشطة",
  "PRECAUTIONS": "الاحتياطات",
  "No allergies logged yet in your backend medical profile. Click “Add Allergy” to document an allergy.":
    "لم يتم تسجيل أي حساسية في ملفك الطبي بعد. انقر على «إضافة حساسية» لتوثيقها.",
  "Clinical allergy record • {date}": "سجل الحساسية السريري • {date}",
  "Current prescriptions, dosage schedules, automated dispensing telemetry, and administration instructions.":
    "الوصفات الطبية الحالية وجداول الجرعات وبيانات صرف الأدوية وتعليمات الاستخدام.",
  "Add Medication": "إضافة دواء",
  "PRESCRIBED DOSAGE": "الجرعة الموصوفة",
  FREQUENCY: "التكرار",
  "Daily maintenance therapy": "علاج يومي مستمر",
  "ADMINISTRATION INSTRUCTIONS": "تعليمات الاستخدام",
  "Prescription: Ongoing • Auto-Renewing":
    "الوصفة: مستمرة • تجديد تلقائي",
  "Prescription: Ongoing (Active through Dec 2026)":
    "الوصفة: مستمرة (سارية حتى ديسمبر 2026)",
  "No current medications recorded yet. Click “Add Medication” to add an active medication.":
    "لم يتم تسجيل أدوية حالية بعد. انقر على «إضافة دواء» لإضافة دواء نشط.",
  "Assigned by: {physician} • Date: {date}":
    "حددها: {physician} • التاريخ: {date}",
  "Verified through patient prescription registry":
    "تم التحقق عبر سجل وصفات المريض",
  "Prescription: Active": "الوصفة: نشطة",
  "Surgical history, treating facilities, and documented recovery information.":
    "التاريخ الجراحي والمرافق المعالجة ومعلومات التعافي الموثقة.",
  "Add Surgery": "إضافة جراحة",
  "Procedure date:": "تاريخ الإجراء:",
  HOSPITAL: "المستشفى",
  "OPERATING SURGEON": "الجرّاح",
  "REASON FOR SURGERY": "سبب الجراحة",
  "RECOVERY STATUS": "حالة التعافي",
  "FOLLOW-UP INFORMATION": "معلومات المتابعة",
  "Post-operative review completed": "اكتملت مراجعة ما بعد العملية",
  "Surgical history recorded in patient record":
    "تم تسجيل التاريخ الجراحي في ملف المريض",
  "Recovery: Complete": "التعافي: مكتمل",
  "No previous surgical procedures recorded yet. Click “Add Surgery” to document a procedure.":
    "لم يتم تسجيل إجراءات جراحية سابقة بعد. انقر على «إضافة جراحة» لتوثيق إجراء.",
  "Procedure date: {date} • Hospital: {hospital}":
    "تاريخ الإجراء: {date} • المستشفى: {hospital}",
  "SURGEON / TEAM": "الجرّاح / الفريق",
  "FOLLOW-UP STATUS": "حالة المتابعة",
  "Recovery: {status}": "التعافي: {status}",
  "Laboratory Test": "تحليل مخبري",
  "Clinical Diagnosis": "تشخيص سريري",
  "OTC Dispensation": "صرف دواء دون وصفة",
  "Active prescription": "وصفة طبية نشطة",
  "Radiology Imaging": "تصوير إشعاعي",
  "Add Chronic Condition": "إضافة حالة مزمنة",
  "Add Surgical Record": "إضافة سجل جراحي",
  "Save Entry": "حفظ الإدخال",
  "PERSONAL HEALTH SUBCATEGORIES": "الفئات الفرعية للصحة الشخصية",
  "DIAGNOSTICS SUBCATEGORIES": "الفئات الفرعية للتشخيصات",
  "DICOM READY": "صور DICOM جاهزة",
  "Close Viewer": "إغلاق العارض",
  "Select File": "اختيار ملف",
  "Any date": "أي تاريخ",
  "Reset dates": "إعادة تعيين التواريخ",
  "Showing OTC preview filtered for {from} to {to}. No live OTC transaction feed connected.":
    "عرض معاينة لسجلات الأدوية دون وصفة من {from} إلى {to}. لا يوجد اتصال مباشر ببيانات الصرف.",
  "No OTC transaction data supplied. The card below is a layout preview, not a patient record.":
    "لم يتم توفير بيانات صرف للأدوية دون وصفة. البطاقة أدناه معاينة للتصميم وليست سجلًا للمريض.",
  "Over-the-counter pharmacy dispensations recorded for your account appear below.":
    "تظهر أدناه عمليات صرف الأدوية دون وصفة المسجلة لحسابك.",
  "earliest": "الأقدم",
  "latest": "الأحدث",
  "No OTC records match your search.": "لا توجد سجلات أدوية دون وصفة تطابق بحثك.",
  "No records found.": "لم يتم العثور على سجلات.",
  "No records are available in this category yet.":
    "لا تتوفر سجلات في هذه الفئة بعد.",
  "Unable to load records.": "تعذّر تحميل السجلات.",
  "Records are loading...": "جارٍ تحميل السجلات...",
  "Failed to load live medical records ({categories}).":
    "تعذّر تحميل السجلات الطبية المباشرة ({categories}).",
  "Laboratory:": "المختبر:",
  "Assigned Laboratory:": "المختبر المعيّن:",
  "Imaging Center:": "مركز التصوير:",
  "Study ID:": "معرّف الدراسة:",
  "Radiologist:": "اختصاصي الأشعة:",
  "Download Scan ({size} MB)": "تنزيل الصورة ({size} ميجابايت)",
  "Fasting Baseline: {value} mg/dL": "مستوى الصيام الأساسي: {value} mg/dL",
  "Upper Normal: {value} mg/dL": "الحد الأعلى الطبيعي: {value} mg/dL",
  "Patient: {value} mg/dL": "المريض: {value} mg/dL",
  "Optimal Clinical Range": "النطاق السريري الأمثل",
  "Within safe physiological threshold": "ضمن النطاق الفسيولوجي الآمن",
  "HDL (GOOD)": "HDL (جيد)",
  "LDL (CALCULATED)": "LDL (محسوب)",
  "TRIGLYCERIDES": "الدهون الثلاثية",
  "NON-HDL": "غير HDL",
  "Within range": "ضمن النطاق",
  "AI Clinical Validation: Pending (Backend AI Validation Service Contract Required)":
    "التحقق السريري بالذكاء الاصطناعي: قيد الانتظار (يتطلب عقد خدمة تحقق خلفية)",
  "Standard demographic and clinical fields are validated locally before profile synchronization. Automated AI contraindication extraction and verification are classified as BACKEND_UNSUPPORTED in API v1 and await a backend service contract.":
    "يتم التحقق محليًا من الحقول الديموغرافية والسريرية القياسية قبل مزامنة الملف. يُصنّف استخراج موانع الاستخدام والتحقق منها آليًا ضمن BACKEND_UNSUPPORTED في API v1 بانتظار عقد خدمة خلفية.",
  "Date of birth is required.": "تاريخ الميلاد مطلوب.",
  "Please select a valid date of birth in the past.":
    "يرجى اختيار تاريخ ميلاد صحيح في الماضي.",
  "Please select your blood type.": "يرجى اختيار فصيلة دمك.",
  "Submitted": "تم الإرسال",
  "Pending Submission": "بانتظار الإرسال",
  "Add": "إضافة",
  "Remove {item}": "إزالة {item}",
  "Save Health Information": "حفظ المعلومات الصحية",
  "AI Health Assistant": "مساعد الصحة بالذكاء الاصطناعي",
  "Verified EHR Sync": "مزامنة السجل الصحي الإلكتروني موثّقة",
  "Clinical guidance grounded strictly in your personal health passport.":
    "إرشادات سريرية تستند حصريًا إلى ملفك الصحي الشخصي.",
  "Are there any drug interactions between my medications?":
    "هل توجد تفاعلات دوائية بين أدويتي؟",
  "Explain my latest Fasting Glucose reading":
    "اشرح أحدث قراءة لسكر الدم أثناء الصيام",
  "What precautions should I take with my Penicillin allergy?":
    "ما الاحتياطات التي ينبغي اتباعها بسبب حساسيتي من البنسلين؟",
  "Hello {name}! I am your PulseID AI Health Assistant. I have indexed your verified medical records, including your latest Fasting Blood Glucose (94 mg/dL), Lisinopril 10mg prescription, and allergy history (Penicillin). How can I assist your health journey today?":
    "مرحبًا {name}! أنا مساعد PulseID الصحي بالذكاء الاصطناعي. فهرست سجلاتك الطبية الموثقة، بما فيها أحدث قراءة لسكر الدم أثناء الصيام (94 mg/dL) ووصفة Lisinopril 10mg وسجل الحساسية (Penicillin). كيف يمكنني مساعدتك في رحلتك الصحية اليوم؟",
  "Hello {name}! Live AI clinical synthesis is not connected to a backend LLM service yet, so I cannot inspect your live backend records or generate clinical advice.":
    "مرحبًا {name}! لم يتم ربط التحليل السريري المباشر بالذكاء الاصطناعي بخدمة خلفية بعد، لذا لا يمكنني الاطلاع على سجلاتك المباشرة أو تقديم نصيحة سريرية.",
  there: "بك",
  "Just now": "الآن",
  "Based on your clinical records, your health telemetry is well-controlled.":
    "وفقًا لسجلاتك السريرية، مؤشراتك الصحية تحت السيطرة.",
  "AI clinical synthesis is disabled in live backend mode until an authenticated backend AI endpoint is available.":
    "التحليل السريري بالذكاء الاصطناعي معطّل في وضع الخادم المباشر حتى تتوفر نقطة نهاية خلفية موثّقة.",
  "Zero contraindications detected! Lisinopril (ACE inhibitor) and Ventolin Inhaler (albuterol) have no significant pharmacokinetic conflict. Continue taking Lisinopril in the morning as prescribed.":
    "لم يتم رصد موانع استخدام! لا يوجد تعارض دوائي حركي مهم بين Lisinopril (مثبط ACE) وبخاخ Ventolin (albuterol). استمر في تناول Lisinopril صباحًا وفقًا للوصفة.",
  "Your Fasting Blood Glucose of 94 mg/dL recorded on Aug 14 at Al Borg Diagnostics is within the optimal reference interval (70–99 mg/dL). No pre-diabetic elevation noted.":
    "قراءة سكر الدم أثناء الصيام 94 mg/dL المسجلة في 14 أغسطس لدى Al Borg Diagnostics ضمن المجال المرجعي الأمثل (70–99 mg/dL). لم تُسجل زيادة تشير إلى مقدمات السكري.",
  "You have a documented Moderate allergy to Penicillin. Always alert physicians prior to receiving beta-lactam antibiotics (e.g. Amoxicillin, Ampicillin). Cephalosporins should also be evaluated with caution.":
    "لديك حساسية متوسطة موثقة من Penicillin. أبلغ الأطباء دائمًا قبل تلقي مضادات حيوية من فئة beta-lactam مثل Amoxicillin وAmpicillin. وينبغي أيضًا تقييم استخدام Cephalosporins بحذر.",
  "I have cross-checked your question with your PulseID EHR passport (PID-8924-EGY). Your vitals, prescriptions, and lab panels remain safely coordinated with your primary care team.":
    "راجعت سؤالك بالاستناد إلى ملف PulseID الصحي الإلكتروني (PID-8924-EGY). تتم متابعة مؤشراتك الحيوية ووصفاتك وتحاليلك بأمان مع فريق الرعاية الأولية.",
  "{count} Sample Records": "{count} سجلات تجريبية",
  "{count} Records": "{count} سجلات",
  "{count} Results": "{count} نتائج",
  "4 Authenticated Results": "4 نتائج موثقة",
  "3 saved prescriptions": "3 وصفات طبية محفوظة",
  "{count} prescriptions": "{count} وصفات طبية",
  "OTC Dispensing Logs": "سجلات صرف الأدوية دون وصفة",
  "{count} OTC Logs": "{count} سجلات صرف دون وصفة",
  "Sample records • Previous illnesses, treatment and recovery.":
    "سجلات تجريبية • الأمراض السابقة والعلاج والتعافي.",
  "Previous illnesses, treatment and recovery from your PulseID record.":
    "الأمراض السابقة والعلاج والتعافي من سجل PulseID الخاص بك.",
  "Diagnostic laboratory work, lipid panels, pathology analysis, and automated biometrics.":
    "التحاليل المخبرية التشخيصية ولوحات الدهون وتحليل الأمراض والقياسات الحيوية الآلية.",
  "Sample records • Imaging findings and study documents.":
    "سجلات تجريبية • نتائج التصوير ومستندات الفحوص.",
  "Imaging findings and study documents from your PulseID record.":
    "نتائج التصوير ومستندات الفحوص من سجل PulseID الخاص بك.",
  "Sample records • Physician assessments and clinical status.":
    "سجلات تجريبية • تقييمات الأطباء والحالة السريرية.",
  "Physician assessments and clinical diagnoses from your PulseID record.":
    "تقييمات الأطباء والتشخيصات السريرية من سجل PulseID الخاص بك.",
  "Past prescriptions with the prescribing doctor and dispensing pharmacist.":
    "الوصفات السابقة مع الطبيب الواصف والصيدلي الذي صرف الدواء.",
  "Your OTC records only • Separate from prescribed medications":
    "سجلات الأدوية دون وصفة فقط • منفصلة عن الأدوية الموصوفة",
  "Upload Report": "تحميل تقرير",
  "Add Prescription": "إضافة وصفة طبية",
  "From: {date}": "من: {date}",
  "To: {date}": "إلى: {date}",
  "Medication name & brand: Not provided": "اسم الدواء والعلامة التجارية: غير متوفر",
  "Record layout preview • No dispensing data supplied":
    "معاينة تصميم السجل • لم يتم توفير بيانات الصرف",
  "OTC · Read-only": "دون وصفة · للقراءة فقط",
  "Medication Information": "معلومات الدواء",
  "Active ingredient: Not provided": "المادة الفعالة: غير متوفرة",
  "Strength & dosage form: Not provided": "التركيز والشكل الدوائي: غير متوفرين",
  "Dispensed quantity: Not provided": "الكمية المصروفة: غير متوفرة",
  "Dosage instructions: Not provided": "تعليمات الجرعة: غير متوفرة",
  "Pharmacy Information": "معلومات الصيدلية",
  "Pharmacy name: Not provided": "اسم الصيدلية: غير متوفر",
  "Address / location: Not provided": "العنوان / الموقع: غير متوفر",
  "Dispensing date: Not provided": "تاريخ الصرف: غير متوفر",
  "Dispensing time: Not provided": "وقت الصرف: غير متوفر",
  "Staff Information": "معلومات الموظفين",
  "Dispensed by: Not provided": "تم الصرف بواسطة: غير متوفر",
  "Staff role: Not provided": "صفة الموظف: غير متوفرة",
  "Verification status: Not provided": "حالة التحقق: غير متوفرة",
  "Additional Details": "تفاصيل إضافية",
  "Reason for dispensing: Not provided": "سبب الصرف: غير متوفر",
  "Patient symptoms: Not provided": "أعراض المريض: غير متوفرة",
  "Counseling & usage instructions: Not provided":
    "الإرشاد وتعليمات الاستخدام: غير متوفرة",
  "Transaction reference number: Not provided":
    "الرقم المرجعي للمعاملة: غير متوفر",
  "Hide Details": "إخفاء التفاصيل",
  "Show Details": "عرض التفاصيل",
  "No records found matching your search.":
    "لا توجد سجلات تطابق بحثك.",
  "No records match the selected category.":
    "لا توجد سجلات تطابق الفئة المحددة.",
  "Interpretation:": "التفسير:",
  "Normal ({value} mg/dL)": "طبيعي ({value} mg/dL)",
  "Loading medical records from PulseID backend...":
    "جارٍ تحميل السجلات الطبية من خادم PulseID...",
  "No medical records recorded yet in this category.":
    "لم يتم تسجيل سجلات طبية في هذه الفئة بعد.",
  "Normal (<{value})": "طبيعي (<{value})",
  "Inspect": "فحص",
  "Invert": "عكس الألوان",
  "Ongoing": "مستمر",
  "PRESCRIBED DATE": "تاريخ الوصفة",
  "REQUEST TYPE": "نوع الطلب",
  "Doctor's instructions": "تعليمات الطبيب",
  "Today, 08:30 AM": "اليوم، 08:30 ص",
  "Source and correction guidance": "مصدر السجل وإرشادات التصحيح",
  "Normal": "طبيعي",
  "Flagged": "معلّم",
  "By": "بحلول",
  "Reviewed": "تمت المراجعة",
  "Through": "حتى",
  "Lab:": "المختبر:",
  "Diagnostic Center": "مركز التشخيص",
  "Normal Baseline Correlation": "مقارنة بخط أساس طبيعي",
  "No Acute Infiltration": "لا توجد ارتشاحات حادة",
  "Follow-up in 6 Months": "متابعة بعد 6 أشهر",
  "Patient Advised on Regimen": "تم إرشاد المريض بشأن الخطة",
  "Correlate with ECG": "الربط مع تخطيط القلب",
  "Uploaded Scan": "فحص مرفوع",
  "Dismiss": "إخفاء",
  "ZOOM": "التكبير",
  "ROT": "الدوران",
  "BRIGHTNESS": "السطوع",
  "INVERT": "عكس الألوان",
  "Complete Your Profile to Unlock Your Account":
    "أكمل ملفك الشخصي لفتح حسابك",
  "Welcome to PulseID! Before viewing or sharing your health records and accessing the full portal features, please review and save your clinical information below.":
    "مرحبًا بك في PulseID! قبل عرض سجلاتك الصحية أو مشاركتها والوصول إلى ميزات البوابة كاملة، يُرجى مراجعة معلوماتك السريرية أدناه وحفظها.",
  "CLINICAL RECORD • READ ONLY": "سجل سريري • للقراءة فقط",
  "Authorized clinical system": "النظام السريري المعتمد",
  "Authorized Clinical Network": "الشبكة السريرية المعتمدة",
  "This record cannot be edited or deleted in the Patient App. Contact your care team if information appears incorrect.":
    "لا يمكن تعديل هذا السجل أو حذفه في تطبيق المريض. تواصل مع فريق الرعاية إذا بدت المعلومات غير صحيحة.",
  "Close record": "إغلاق السجل",
  "Radiology Examination Details": "تفاصيل الفحص الإشعاعي",
  "Status:": "الحالة:",
  "Record ID:": "معرّف السجل:",
  "Official Imaging Facility Record": "السجل الرسمي لمنشأة التصوير",
  "Imaging Study Viewer": "عارض دراسة التصوير",
  "Read-Only Facility Chart": "ملف المنشأة للقراءة فقط",
  "Patient: {name} ({id})": "المريض: {name} ({id})",
  "Report finalized:": "اعتماد التقرير:",
  "Immutable Hash:": "بصمة ثابتة:",
  "Radiologist Findings & Impression": "نتائج اختصاصي الأشعة والانطباع",
  "Findings:": "النتائج:",
  "Impression:": "الانطباع:",
  "Added one supplemental imaging scan to study gallery.":
    "أُضيف فحص تصوير إضافي واحد إلى معرض الدراسة.",
  "Added {count} supplemental imaging scans to study gallery.":
    "أُضيفت {count} فحوص تصوير إضافية إلى معرض الدراسة.",
  "Radiology image annotation appended to clinical observations.":
    "أُضيف تعليق صورة الأشعة إلى الملاحظات السريرية.",
  "Downloaded signed radiology report.": "تم تنزيل تقرير الأشعة الموقّع.",
  "Exported DICOM study archive ({studyId}.dcm)":
    "تم تصدير أرشيف دراسة DICOM ({studyId}.dcm)",
  "Viewing imaging study {studyId} for {name}. Attach or upload DICOM/imaging scans below to inspect or annotate them in this session.":
    "تعرض دراسة التصوير {studyId} للمريض {name}. أرفق أو حمّل صور DICOM أو الصور الطبية أدناه لمراجعتها أو إضافة تعليقات إليها في هذه الجلسة.",
  "Radiology Images Gallery": "معرض صور الأشعة",
  "{count} Studies": "{count} دراسات",
  "Click any diagnostic scan to open high-resolution light inspection view with inversion & zoom.":
    "انقر على أي صورة تشخيصية لفتح عرض فحص عالي الدقة مع عكس الألوان والتكبير.",
  "Add a comment": "إضافة تعليق",
  "Upload Additional Images": "تحميل صور إضافية",
  "Save Comment": "حفظ التعليق",
  "Doctor's Clinical Observations & Notes": "الملاحظات السريرية للطبيب",
  "Document clinical synthesis, patient correlation, and treatment decisions anchored to this imaging study.":
    "سجّل الخلاصة السريرية وارتباطها بالمريض وقرارات العلاج المرتبطة بدراسة التصوير هذه.",
  "Attending:": "الطبيب المعالج:",
  "Quick Clinical Presets": "قوالب سريرية سريعة",
  "Anchored to PulseID immutable audit trail ({studyId})":
    "موثّق في سجل تدقيق PulseID الثابت ({studyId})",
  "Doctor's clinical observation signed & saved to study record.":
    "تم توقيع ملاحظة الطبيب السريرية وحفظها في سجل الدراسة.",
  "Save Clinical Notes": "حفظ الملاحظات السريرية",
  "High-Resolution Inspection Mode": "وضع الفحص عالي الدقة",
  "Zoom In": "تكبير",
  "Zoom Out": "تصغير",
  "Rotate 90°": "تدوير 90°",
  "Back to Report": "العودة إلى التقرير",
  // Profile image upload & personal info edit
  "Update profile photo": "تحديث الصورة الشخصية",
  "Profile photo updated successfully.": "تم تحديث الصورة الشخصية بنجاح.",
  "Please choose a PNG, JPG, or WebP image under 5 MB.":
    "يُرجى اختيار صورة PNG أو JPG أو WebP بحجم أقل من 5 ميجابايت.",
  "Live profile photo upload is blocked: backend Patient/Update does not accept multipart image files yet (only Registration/Registration accepts ProfileImage).":
    "رفع الصورة الشخصية في الوضع المباشر متوقف حاليًا: نقطة نهاية Patient/Update لا تقبل ملفات الصور متعددة الأجزاء بعد (نقطة Registration/Registration فقط تقبل ProfileImage).",
  "Personal & Contact Information": "المعلومات الشخصية وبيانات الاتصال",
  "Full Name (English)": "الاسم الكامل (بالإنجليزية)",
  "Full Name (Arabic)": "الاسم الكامل (بالعربية)",
  "Health Information": "المعلومات الصحية",
  // Request History & My Doctors
  "Back to Access Requests": "العودة إلى طلبات الوصول",
  "Review each doctor's access decision and see whether access is still active.":
    "راجع قرار كل طبيب بشأن الوصول وتحقق مما إذا كان الوصول لا يزال نشطًا.",
  "Decided requests": "الطلبات المحسومة",
  "Approved, rejected, or revoked after access began.":
    "طلبات مقبولة أو مرفوضة أو مسحوبة بعد بدء الوصول.",
  "View Full Request History": "عرض سجل الطلبات الكامل",
  "Access is active": "الوصول نشط",
  "Original expiration": "تاريخ الانتهاء الأصلي",
  All: "الكل",
  "Search by doctor, hospital, or request ID...":
    "ابحث باسم الطبيب أو المستشفى أو رقم الطلب...",
  "My Doctors": "أطبائي",
  "Physicians who have consulted on or requested access to your clinical profile.":
    "الأطباء الذين استشاروك أو طلبوا الوصول إلى ملفك السريري.",
  "Search doctors by name, specialty, or hospital...":
    "ابحث عن الأطباء بالاسم أو التخصص أو المستشفى...",
  "View Doctor Profile": "عرض ملف الطبيب",
  "No doctors found matching your criteria.":
    "لم يتم العثور على أطباء مطابقين لبحثك.",
  // Doctor Profile, Visit History & Follow-up
  "Your complete consultation timeline. Newest visits first.":
    "الجدول الزمني الكامل لاستشاراتك. الأحدث أولًا.",
  "View Details": "عرض التفاصيل",
  "Visit Details": "تفاصيل الزيارة",
  "PRESCRIBED MEDICATIONS": "الأدوية الموصوفة",
  "DOCTOR'S NOTES": "ملاحظات الطبيب",
  "TREATMENT PLAN": "خطة العلاج",
  RECOMMENDATIONS: "التوصيات",
  "Your doctor's previous instructions and recommended next steps.":
    "تعليمات طبيبك السابقة والخطوات التالية الموصى بها.",
  "Recommended next steps": "الخطوات التالية الموصى بها",
  "Previous follow-up instructions": "تعليمات المتابعة السابقة",
  "Next doctor visit": "الزيارة القادمة للطبيب",
  "Pending medical requests": "طلبات طبية معلقة",
  "Read-only information from your authorized clinical system":
    "معلومات للقراءة فقط من نظامك السريري المعتمد",
  "No follow-up instructions recorded yet.":
    "لا توجد تعليمات متابعة مسجلة بعد.",
  // Lab, Radiology, Diagnosis Modals & Cards
  "Add New Lab Test": "إضافة فحص مخبري جديد",
  "Record lab test results and attach the lab report.":
    "سجّل نتائج الفحص المخبري وأرفق تقرير المختبر.",
  "Test Name": "اسم الفحص",
  "Enter test name": "أدخل اسم الفحص",
  "Performed By (Lab Technician)": "أجري بواسطة (فني المختبر)",
  "Enter doctor's name": "أدخل اسم الطبيب",
  "Enter technician's name": "أدخل اسم الفني",
  "Test Date": "تاريخ الفحص",
  "Additional Notes": "ملاحظات إضافية",
  "Enter additional notes": "أدخل ملاحظات إضافية",
  "Upload Lab Report (PDF / Image)": "رفع تقرير المختبر (PDF / صورة)",
  "Choose files or drag and drop": "اختر ملفات أو اسحبها وأفلتها",
  "PDF or image": "ملف PDF أو صورة",
  "Save Record": "حفظ السجل",
  "Add New Radiology Record": "إضافة سجل أشعة جديد",
  "Record an imaging examination and attach its images and report.":
    "سجّل فحص الأشعة وأرفق صوره وتقريره.",
  "Examination Name": "اسم الفحص",
  "Enter examination name": "أدخل اسم الفحص",
  "Body Part": "العضو / المنطقة",
  "e.g. Chest": "مثال: الصدر",
  "Performed By (Radiologist / Technician)":
    "أجري بواسطة (أخصائي / فني الأشعة)",
  "Enter radiologist or technician": "أدخل اسم أخصائي أو فني الأشعة",
  "Examination Date": "تاريخ الفحص",
  "Upload Radiology Images / Report": "رفع صور / تقرير الأشعة",
  "Multiple images and one PDF report": "صور متعددة وتقرير PDF واحد",
  "Add Medical Diagnosis": "إضافة تشخيص طبي",
  "Document a diagnosis, treatment recommendations, and follow-up.":
    "وثّق التشخيص وتوصيات العلاج والمتابعة.",
  "Diagnosis Name": "اسم التشخيص",
  "Enter diagnosis name": "أدخل اسم التشخيص",
  "Diagnosing Doctor": "الطبيب المشخّص",
  "Diagnosis Date": "تاريخ التشخيص",
  Severity: "الشدة",
  "Select severity": "اختر الشدة",
  Description: "الوصف",
  "Describe the diagnosis": "صف التشخيص",
  "Follow-up Date (Optional)": "تاريخ المتابعة (اختياري)",
  "Upload Diagnosis Report": "رفع تقرير التشخيص",
  "Open PDF": "فتح PDF",
  "Download Study": "تنزيل الدراسة",
  "Search medical records by title, doctor, or facility...":
    "ابحث في السجلات الطبية بالعنوان أو الطبيب أو المنشأة...",
  // Prescriptions & Pharmacist History
  "Prescriptions from your care team and records you've added.":
    "الوصفات الطبية من فريق الرعاية والسجلات التي أضفتها.",
  "saved prescriptions": "وصفات محفوظة",
  "Prescribed by": "بواسطة الطبيب",
  "Dispensed by": "صُرفت بواسطة",
  Instructions: "التعليمات",
  "Prescription details": "تفاصيل الوصفة الطبية",
  "Prescription information": "معلومات الوصفة",
  "Prescription ID": "رقم الوصفة",
  "Added date": "تاريخ الإضافة",
  "Dispensed date": "تاريخ الصرف",
  "Medication details": "تفاصيل الأدوية",
  Quantity: "الكمية",
  Dosage: "الجرعة",
  Frequency: "التكرار",
  Duration: "المدة",
  "Medical professionals": "الفريق الطبي",
  "Prescribing doctor": "الطبيب الواصف",
  "Dispensing pharmacist and pharmacy": "الصيدلي الصارف والصيدلية",
  "ADDED BY PATIENT": "مضافة من المريض",
  "PATIENT ADDED": "مضافة من المريض",
  DISPENSED: "تم الصرف",
  "Create new prescription": "إنشاء وصفة طبية جديدة",
  "Record new clinical prescription, specify medications, and authorize pharmacy fulfillment.":
    "سجّل وصفة طبية جديدة، وحدد الأدوية، واعتمد الصرف الصيدلي.",
  "Prescription date": "تاريخ الوصفة",
  "Medication name": "اسم الدواء",
  "Unit Type": "نوع الوحدة",
  "Select unit": "اختر الوحدة",
  "Usage / administration instructions": "تعليمات الاستخدام والجرعة",
  "Add Another Medication": "إضافة دواء آخر",
  "Save prescription": "حفظ الوصفة",
  "Clear form": "مسح النموذج",
  "Pharmacist History": "سجل الصيدلي",
  "Back to Medical Records": "العودة إلى السجلات الطبية",
  "Dispensing transactions": "عمليات الصرف",
  "Dispensing History": "سجل الصرف الدوائي",
  "Most recent first": "الأحدث أولًا",
  "Doctor Prescriptions": "وصفات الأطباء",
  "Pharmacist OTC": "أدوية بدون وصفة",
  "Doctor Prescribed": "بوصفة طبية",
  ...patientProfileDeleteAr,
  ...patientVisitsHistoryAr,
  ...patientOtcRecordsAr,
  ...patientMedicalInfoAr,
};

export const patientEn = {
  messages: patientMessagesEn,
} as const;

export type PatientDictionary = WidenStrings<typeof patientEn>;

export const patientAr: PatientDictionary = {
  messages: patientMessagesAr,
};
