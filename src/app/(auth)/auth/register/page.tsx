import { RegisterEntryForm } from "@/features/auth";
import type { Metadata } from "next";
import { authAr, authEn } from "@/lib/i18n/dictionaries/auth";

export const metadata: Metadata = {
  title: `${authEn.metadata.register.title} | ${authAr.metadata.register.title}`,
  description: `${authEn.metadata.register.description} ${authAr.metadata.register.description}`,
};

export default function RegisterPage() {
  return <RegisterEntryForm />;
}
