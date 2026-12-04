import { OtpVerification } from "@/features/auth";
import type { Metadata } from "next";
import { authAr, authEn } from "@/lib/i18n/dictionaries/auth";

export const metadata: Metadata = {
  title: `${authEn.metadata.verify.title} | ${authAr.metadata.verify.title}`,
  description: `${authEn.metadata.verify.description} ${authAr.metadata.verify.description}`,
};

export default function VerifyPage() {
  return <OtpVerification />;
}

