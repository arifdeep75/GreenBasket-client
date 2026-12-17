import { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";
import { AuthFormSkeleton } from "@/components/auth/auth-ui";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create a GreenBasket account as a normal user to shop groceries, or register as a Store Manager to run your own store.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <RegisterForm />
    </Suspense>
  );
}
