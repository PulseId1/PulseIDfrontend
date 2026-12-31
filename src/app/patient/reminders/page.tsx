import React from "react";
import { MedicationRemindersPanel } from "@/features/patient/components/medication-reminders-panel";

export const metadata = {
  title: "Medication Dose Reminders — PulseID",
  description: "Manage daily medication reminders synced with your PulseID clinical record.",
};

export default function PatientRemindersPage() {
  return <MedicationRemindersPanel />;
}
