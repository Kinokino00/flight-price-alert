import { AuthForm } from "@/components/AuthForm";
import { ForgotPasswordForm, ResetPasswordForm } from "@/components/PasswordReset";
import { usePageMeta } from "@/lib/use-page-meta";

export function SignInPage() {
  usePageMeta({
    title: "Sign in — Flight Price Notifier",
    description: "Sign in to Flight Price Notifier to manage your fare alerts.",
    ogDescription: "Sign in to manage your flight fare alerts.",
  });
  return <AuthForm mode="signin" />;
}

export function SignUpPage() {
  usePageMeta({
    title: "Sign up — Flight Price Notifier",
    description: "Create a Flight Price Notifier account and get emailed when fares drop.",
    ogDescription: "Create an account to get fare-drop emails.",
  });
  return <AuthForm mode="signup" />;
}

export function ForgotPasswordPage() {
  usePageMeta({
    title: "Reset password — Flight Price Notifier",
    description: "Request a password reset link for your Flight Price Notifier account.",
    ogDescription: "Reset your Flight Price Notifier password.",
  });
  return <ForgotPasswordForm />;
}

export function ResetPasswordPage() {
  usePageMeta({
    title: "New password — Flight Price Notifier",
    description: "Choose a new password for your Flight Price Notifier account.",
    ogDescription: "Choose a new password.",
  });
  return <ResetPasswordForm />;
}
