import { Suspense } from "react";
import { AuthCardLoading } from "@/components/auth/auth-card";
import { EmailAuthCard } from "@/components/auth/email-auth-card";

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<AuthCardLoading />}>
      <EmailAuthCard mode="forgot" />
    </Suspense>
  );
}
