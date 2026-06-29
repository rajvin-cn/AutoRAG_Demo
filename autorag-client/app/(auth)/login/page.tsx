import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";

/**
 * /login — email/password sign-in page (E-9).
 * URL: /login (route group (auth) is URL-transparent in Next.js App Router).
 * Server component — AuthCard and LoginForm handle client interactivity.
 */
export default function LoginPage() {
  return (
    <AuthCard>
      <LoginForm />
    </AuthCard>
  );
}
