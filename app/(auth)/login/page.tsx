"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { useAuth } from "@/hooks/use-auth";
import { ApiClientError, getErrorMessage } from "@/lib/api";
import { saveChallenge } from "@/lib/otp-session";
import { loginSchema, type LoginValues } from "@/lib/validations";
import { authService } from "@/services/auth.service";

const DEMO_ACCOUNTS = [
  { label: "Student", email: "aarav.sharma@example.com" },
  { label: "Teacher", email: "meera.krishnan@example.com" },
];

function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setUser } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setFormError(null);
    try {
      const res = await authService.login(email, password);
      setUser(res.data.user);
      toast.success(res.message ?? "Welcome back!");
      router.replace(safeNext(params.get("next")));
    } catch (err) {
      if (err instanceof ApiClientError && err.code === "EMAIL_NOT_VERIFIED") {
        const details = (err.details ?? {}) as { devOtp?: string; devMode?: boolean };
        saveChallenge({ email, devOtp: details.devOtp, devMode: details.devMode });
        toast.info(err.message);
        router.push(`/verify-otp?email=${encodeURIComponent(email)}`);
        return;
      }
      setFormError(getErrorMessage(err));
    }
  });

  return (
    <div className="animate-float-up">
      <h1 className="text-3xl font-semibold">Welcome back</h1>
      <p className="mt-2 text-muted-foreground">Sign in to download notes and support creators.</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        {formError ? (
          <p className="rounded-lg bg-destructive/10 px-3 py-2.5 text-sm font-medium text-destructive" role="alert">
            {formError}
          </p>
        ) : null}
        <FormField label="Email address" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@college.edu" aria-invalid={!!errors.email} {...register("email")} />
        </FormField>
        <FormField label="Password" htmlFor="password" error={errors.password?.message}>
          <PasswordInput id="password" autoComplete="current-password" aria-invalid={!!errors.password} {...register("password")} />
        </FormField>
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm font-medium text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : null}
          Sign in
          {!isSubmitting ? <ArrowRight /> : null}
        </Button>
      </form>

      <div className="mt-6 rounded-xl border border-dashed bg-muted/40 p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          <Sparkles className="size-3.5" /> Demo accounts
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEMO_ACCOUNTS.map((a) => (
            <button
              key={a.email}
              type="button"
              onClick={() => {
                setValue("email", a.email, { shouldValidate: true });
                setValue("password", "Password@123", { shouldValidate: true });
              }}
              className="rounded-lg border bg-card px-3 py-1.5 text-left text-xs transition hover:border-primary/40"
            >
              <span className="font-semibold">{a.label}</span> <span className="text-muted-foreground">{a.email}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">Password: Password@123 (seeded data)</p>
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
