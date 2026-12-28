import { Suspense } from "react";
import { AuthCardLoading } from "@/components/auth/auth-card";
import { EmailAuthCard } from "@/components/auth/email-auth-card";

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthCardLoading />}>
      <EmailAuthCard mode="login" />
    </Suspense>
  );
}
