import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Request a secure password reset link for your GreenBasket account.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
