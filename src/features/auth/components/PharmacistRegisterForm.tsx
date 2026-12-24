"use client";

import React from "react";
import { ClinicianRegisterWizard } from "./ClinicianRegisterWizard";

interface PharmacistRegisterFormProps {
  initialPhone?: string;
  initialEmail?: string;
}

export function PharmacistRegisterForm({
  initialPhone = "",
  initialEmail = "",
}: PharmacistRegisterFormProps) {
  return (
    <ClinicianRegisterWizard
      role="pharmacist"
      initialPhone={initialPhone}
      initialEmail={initialEmail}
    />
  );
}
