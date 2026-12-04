import { LoginForm } from "@/features/auth";
import type { Metadata } from "next";
import { authAr, authEn } from "@/lib/i18n/dictionaries/auth";

export const metadata: Metadata = {
  title: `${authEn.metadata.login.title} | ${authAr.metadata.login.title}`,
  description: `${authEn.metadata.login.description} ${authAr.metadata.login.description}`,
};

export default function LoginPage() {
  return <LoginForm />;
}

