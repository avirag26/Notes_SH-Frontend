"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/form-field";
import { getErrorMessage } from "@/lib/api";
import { saveChallenge } from "@/lib/otp-session";
import { forgotSchema } from "@/lib/validations";
import { authService } from "@/services/auth.service";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof forgotSchema>>({ resolver: zodResolver(forgotSchema), defaultValues: { email: "" } });

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      const res = await authService.forgotPassword(email);
      saveChallenge(res.data);
      toast.success(res.message ?? "Check your inbox");
      router.push(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError("email", { message: getErrorMessage(err) });
    }
  });

  return (
    <div className="animate-float-up">
      <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
        <KeyRound className="size-6" />
      </span>
      <h1 className="mt-5 text-3xl font-semibold">Forgot your password?</h1>
      <p className="mt-2 text-muted-foreground">Enter your account email and we&apos;ll send you a reset code.</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        <FormField label="Email address" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@college.edu" aria-invalid={!!errors.email} {...register("email")} />
        </FormField>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : null}
          Send reset code
        </Button>
      </form>
      <Link href="/login" className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to sign in
      </Link>
    </div>
  );
}
