import { Suspense } from "react";
import { AuthCardLoading } from "@/components/auth/auth-card";
import { EmailAuthCard } from "@/components/auth/email-auth-card";

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthCardLoading />}>
      <EmailAuthCard mode="register" />
    </Suspense>
  );
}
