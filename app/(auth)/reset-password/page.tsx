"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/form-field";
import { OtpInput } from "@/components/auth/otp-input";
import { DevOtpNotice } from "@/components/auth/dev-otp-notice";
import { PasswordInput, PasswordStrength } from "@/components/auth/password-input";
import { useCountdown } from "@/hooks/use-countdown";
import { ApiClientError, getErrorMessage } from "@/lib/api";
import { clearChallenge, readChallenge, saveChallenge } from "@/lib/otp-session";
import { resetSchema } from "@/lib/validations";
import { authService } from "@/services/auth.service";

type Values = z.infer<typeof resetSchema>;

function ResetPassword() {
  const router = useRouter();
  const email = useSearchParams().get("email") ?? "";
  const [devInfo, setDevInfo] = useState<{ devMode?: boolean; devOtp?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [resendAt, setResendAt] = useState<string | number | null>(null);
  const cooldown = useCountdown(resendAt);
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(resetSchema), defaultValues: { otp: "", password: "", confirmPassword: "" } });

  useEffect(() => {
    const c = readChallenge(email);
    setDevInfo({ devMode: c?.devMode, devOtp: c?.devOtp });
    setResendAt(c?.resendAvailableAt ?? Date.now() + 60_000);
  }, [email]);

  const onSubmit = handleSubmit(async (v) => {
    setFormError(null);
    try {
      const res = await authService.resetPassword({ email, otp: v.otp, password: v.password, confirmPassword: v.confirmPassword });
      clearChallenge();
      toast.success(res.message ?? "Password updated");
      router.replace("/login");
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  });

  const resend = async () => {
    try {
      const res = await authService.forgotPassword(email);
      saveChallenge(res.data);
      setDevInfo({ devMode: res.data.devMode, devOtp: res.data.devOtp });
      setResendAt(res.data.resendAvailableAt ?? Date.now() + 60_000);
      toast.success("A new code is on its way");
    } catch (err) {
      const retry = err instanceof ApiClientError ? (err.details as { retryAfterSeconds?: number })?.retryAfterSeconds : undefined;
      if (retry) setResendAt(Date.now() + retry * 1000);
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="animate-float-up">
      <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
        <LockKeyhole className="size-6" />
      </span>
      <h1 className="mt-5 text-3xl font-semibold">Set a new password</h1>
      <p className="mt-2 text-muted-foreground">
        If an account exists for <span className="font-semibold text-foreground">{email || "your email"}</span>, we sent a 6-digit code.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
        <DevOtpNotice devMode={devInfo.devMode} devOtp={devInfo.devOtp} onUse={(code) => setValue("otp", code, { shouldValidate: true })} />
        {formError ? (
          <p className="rounded-lg bg-destructive/10 px-3 py-2.5 text-sm font-medium text-destructive" role="alert">
            {formError}
          </p>
        ) : null}
        <div className="space-y-2">
          <Controller control={control} name="otp" render={({ field }) => <OtpInput value={field.value} onChange={field.onChange} invalid={!!errors.otp} />} />
          {errors.otp ? <p className="text-center text-xs font-medium text-destructive">{errors.otp.message}</p> : null}
          <p className="text-center text-xs text-muted-foreground">
            {cooldown > 0 ? (
              <span className="tabular-nums">Resend available in {cooldown}s</span>
            ) : (
              <button type="button" onClick={resend} className="font-semibold text-primary hover:underline">
                Resend code
              </button>
            )}
          </p>
        </div>
        <FormField label="New password" htmlFor="password" error={errors.password?.message}>
          <PasswordInput id="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
        </FormField>
        <PasswordStrength value={watch("password")} />
        <FormField label="Confirm new password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <PasswordInput id="confirmPassword" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
        </FormField>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || !email}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : null}
          Update password
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  );
}
