import React from "react";
import { DataProtectionView } from "@/features/legal/components/legal-views";

export const metadata = {
  title: "Egyptian Data Protection Compliance (Law 151/2020) | PulseID",
  description:
    "PulseID adherence to the Egyptian Personal Data Protection Law No. 151 of 2020 regarding sensitive health data.",
};

export default function DataProtectionPage() {
  return <DataProtectionView />;
}
