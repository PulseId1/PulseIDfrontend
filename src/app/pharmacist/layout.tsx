import React from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { PharmacistDocumentMetadata } from "@/features/pharmacist/pharmacist-document-metadata";
import { pharmacistEn } from "@/lib/i18n/dictionaries/pharmacist";

export const instant = false;

export const metadata = {
  title: pharmacistEn.metadata.title,
  description: pharmacistEn.metadata.description,
};

export default function PharmacistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PharmacistDocumentMetadata />
      <RoleGuard allowedRoles={["pharmacist"]}>{children}</RoleGuard>
    </>
  );
}
