import { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";
import { AuthFormSkeleton } from "@/components/auth/auth-ui";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create a GreenBasket customer account to shop fresh groceries from local stores.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <RegisterForm />
    </Suspense>
  );
}
