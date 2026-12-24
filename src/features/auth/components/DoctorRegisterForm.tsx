"use client";

import React from "react";
import { ClinicianRegisterWizard } from "./ClinicianRegisterWizard";

interface DoctorRegisterFormProps {
  initialPhone?: string;
  initialEmail?: string;
}

export function DoctorRegisterForm({
  initialPhone = "",
  initialEmail = "",
}: DoctorRegisterFormProps) {
  return (
    <ClinicianRegisterWizard
      role="doctor"
      initialPhone={initialPhone}
      initialEmail={initialEmail}
    />
  );
}
