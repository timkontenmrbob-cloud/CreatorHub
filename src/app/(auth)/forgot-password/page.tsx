"use client";

import React, { Suspense } from "react";
import { EmailAuthCard } from "@/components/auth/email-auth-card";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <Card className="p-8 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-brand-blue" />
        </Card>
      }
    >
      <EmailAuthCard mode="forgot" />
    </Suspense>
  );
}
