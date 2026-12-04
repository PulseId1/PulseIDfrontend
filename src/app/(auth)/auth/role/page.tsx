import { RoleSelector } from "@/features/auth";
import type { Metadata } from "next";
import { authAr, authEn } from "@/lib/i18n/dictionaries/auth";

export const metadata: Metadata = {
  title: `${authEn.metadata.role.title} | ${authAr.metadata.role.title}`,
  description: `${authEn.metadata.role.description} ${authAr.metadata.role.description}`,
};

export default function RoleSelectionPage() {
  return <RoleSelector />;
}

