"use client";

import React from "react";
import { Header } from "@/components/common/Header";
import { PharmacistAiCta } from "./components/pharmacist-ai-cta";

export interface PharmacistNavbarProps {
  onOpenAiAssistant?: () => void;
}

export function PharmacistNavbar({ onOpenAiAssistant }: PharmacistNavbarProps = {}) {
  return (
    <>
      <Header role="pharmacist" onOpenAiAssistant={onOpenAiAssistant} />
      <PharmacistAiCta />
    </>
  );
}
