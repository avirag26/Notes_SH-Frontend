"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, MailCheck, RotateCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/auth/otp-input";
import { DevOtpNotice } from "@/components/auth/dev-otp-notice";
import { useAuth } from "@/hooks/use-auth";
import { useCountdown } from "@/hooks/use-countdown";
import { ApiClientError, getErrorMessage } from "@/lib/api";
import { clearChallenge, readChallenge, saveChallenge } from "@/lib/otp-session";
import { authService } from "@/services/auth.service";

function VerifyOtp() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const { setUser } = useAuth();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [devInfo, setDevInfo] = useState<{ devMode?: boolean; devOtp?: string }>({});
  const [resendAt, setResendAt] = useState<string | number | null>(null);
  const cooldown = useCountdown(resendAt);

  useEffect(() => {
    const c = readChallenge(email);
    if (c) {
      setDevInfo({ devMode: c.devMode, devOtp: c.devOtp });
      setResendAt(c.resendAvailableAt ?? Date.now() + 60_000);
    } else setResendAt(Date.now() + 30_000);
  }, [email]);

  const verify = async (code: string) => {
    if (code.length !== 6 || verifying) return;
    setVerifying(true);
    setError(null);
    try {
      const res = await authService.verifyOtp(email, code);
      clearChallenge();
      setUser(res.data.user);
      toast.success(res.message ?? "Email verified!");
      router.replace("/dashboard");
    } catch (err) {
      if (err instanceof ApiClientError && err.code === "ALREADY_VERIFIED") {
        toast.info(err.message);
        router.replace("/login");
        return;
      }
      setError(getErrorMessage(err));
      setOtp("");
    } finally {
      setVerifying(false);
    }
  };

  const resend = async () => {
    setResending(true);
    setError(null);
    try {
      const res = await authService.resendOtp(email, "verify-email");
      saveChallenge(res.data);
      setDevInfo({ devMode: res.data.devMode, devOtp: res.data.devOtp });
      setResendAt(res.data.resendAvailableAt ?? Date.now() + 60_000);
      toast.success("A new code is on its way");
    } catch (err) {
      const retry = err instanceof ApiClientError ? (err.details as { retryAfterSeconds?: number })?.retryAfterSeconds : undefined;
      if (retry) setResendAt(Date.now() + retry * 1000);
      if (err instanceof ApiClientError && err.code === "ALREADY_VERIFIED") {
        toast.info(err.message);
        router.replace("/login");
        return;
      }
      setError(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  if (!email) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-semibold">Missing email</h1>
        <p className="mt-2 text-muted-foreground">Start from the registration page to receive a code.</p>
        <Link href="/register" className="mt-4 inline-block font-semibold text-primary hover:underline">
          Go to registration
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-float-up">
      <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
        <MailCheck className="size-6" />
      </span>
      <h1 className="mt-5 text-3xl font-semibold">Check your email</h1>
      <p className="mt-2 text-muted-foreground">
        We sent a 6-digit code to <span className="font-semibold text-foreground">{email}</span>. It expires in 5 minutes.
      </p>

      <div className="mt-8 space-y-5">
        <DevOtpNotice
          devMode={devInfo.devMode}
          devOtp={devInfo.devOtp}
          onUse={(code) => {
            setOtp(code);
            void verify(code);
          }}
        />
        <OtpInput value={otp} onChange={setOtp} onComplete={verify} disabled={verifying} invalid={!!error} />
        {error ? (
          <p className="text-center text-sm font-medium text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <Button size="lg" className="w-full" onClick={() => verify(otp)} disabled={otp.length !== 6 || verifying}>
          {verifying ? <Loader2 className="animate-spin" /> : null}
          Verify &amp; continue
        </Button>
        <div className="text-center text-sm text-muted-foreground">
          Didn&apos;t get it?{" "}
          {cooldown > 0 ? (
            <span className="tabular-nums">Resend in {cooldown}s</span>
          ) : (
            <button type="button" onClick={resend} disabled={resending} className="inline-flex items-center gap-1 font-semibold text-primary hover:underline disabled:opacity-50">
              {resending ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCw className="size-3.5" />}
              Resend code
            </button>
          )}
        </div>
      </div>

      <p className="mt-10 text-center text-sm text-muted-foreground">
        Wrong email?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Register again
        </Link>
      </p>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense>
      <VerifyOtp />
    </Suspense>
  );
}
