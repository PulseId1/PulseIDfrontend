import { PersonalInfoForm } from "@/features/auth";
import type { Metadata } from "next";
import { authAr, authEn } from "@/lib/i18n/dictionaries/auth";

export const metadata: Metadata = {
  title: `${authEn.metadata.info.title} | ${authAr.metadata.info.title}`,
  description: `${authEn.metadata.info.description} ${authAr.metadata.info.description}`,
};

export default function RegisterInfoPage() {
  return <PersonalInfoForm />;
}
