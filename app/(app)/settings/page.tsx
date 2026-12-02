"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FlaskConical, KeyRound, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/form-field";
import { PageHeader } from "@/components/common/page-header";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PasswordInput, PasswordStrength } from "@/components/auth/password-input";
import { RequireAuth } from "@/components/layout/require-auth";
import { useAuth } from "@/hooks/use-auth";
import { ApiClientError, getErrorMessage } from "@/lib/api";
import { changePasswordSchema, type ChangePasswordValues } from "@/lib/validations";
import { usersService } from "@/services/users.service";

function Settings() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({ resolver: zodResolver(changePasswordSchema), defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" } });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const res = await usersService.changePassword(values);
      toast.success(res.message ?? "Password changed");
      reset();
    } catch (err) {
      if (err instanceof ApiClientError) Object.entries(err.fieldErrors).forEach(([k, m]) => setError(k as keyof ChangePasswordValues, { message: m }));
      toast.error(getErrorMessage(err));
    }
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your password and session." />

      <section className="grid gap-6 rounded-2xl border bg-card p-5 shadow-soft sm:p-6 lg:grid-cols-[280px_1fr]">
        <div>
          <h2 className="flex items-center gap-2 font-sans text-base font-semibold tracking-normal">
            <KeyRound className="size-4 text-primary" /> Change password
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Changing your password signs you out on all other devices.</p>
        </div>
        <form onSubmit={onSubmit} className="max-w-md space-y-4" noValidate>
          <FormField label="Current password" htmlFor="currentPassword" error={errors.currentPassword?.message}>
            <PasswordInput id="currentPassword" autoComplete="current-password" aria-invalid={!!errors.currentPassword} {...register("currentPassword")} />
          </FormField>
          <FormField label="New password" htmlFor="newPassword" error={errors.newPassword?.message}>
            <PasswordInput id="newPassword" autoComplete="new-password" aria-invalid={!!errors.newPassword} {...register("newPassword")} />
          </FormField>
          <PasswordStrength value={watch("newPassword")} />
          <FormField label="Confirm new password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
            <PasswordInput id="confirmPassword" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
          </FormField>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : null}
            Update password
          </Button>
        </form>
      </section>

      <section className="grid gap-6 rounded-2xl border bg-card p-5 shadow-soft sm:p-6 lg:grid-cols-[280px_1fr]">
        <div>
          <h2 className="flex items-center gap-2 font-sans text-base font-semibold tracking-normal">
            <ShieldCheck className="size-4 text-primary" /> Session
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Signed in as {user!.email}.</p>
        </div>
        <div className="flex flex-col items-start gap-2">
          <Button variant="outline" onClick={() => setConfirmLogout(true)}>
            <LogOut /> Sign out everywhere
          </Button>
          <p className="text-xs text-muted-foreground">Ends this session and revokes sign-ins on every other device.</p>
        </div>
      </section>

      <section className="grid gap-6 rounded-2xl border border-warning/25 bg-warning-soft/50 p-5 sm:p-6 lg:grid-cols-[280px_1fr]">
        <h2 className="flex items-center gap-2 font-sans text-base font-semibold tracking-normal">
          <FlaskConical className="size-4 text-warning" /> About payments
        </h2>
        <p className="text-sm leading-relaxed text-foreground/80">
          &ldquo;Buy Me a Chocolate&rdquo; is a <strong>simulated</strong> payment system. No bank, UPI app or payment gateway is ever contacted. Chocolate
          balances and earnings are demo values with no withdrawal or payout functionality.
        </p>
      </section>

      <ConfirmDialog
        open={confirmLogout}
        onOpenChange={setConfirmLogout}
        title="Sign out everywhere?"
        description="You'll need to sign in again on all your devices."
        confirmLabel="Sign out"
        onConfirm={async () => {
          try {
            await logout();
            toast.success("Signed out");
            router.replace("/login");
          } catch (err) {
            toast.error(getErrorMessage(err));
          }
        }}
      />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <RequireAuth>
      <Settings />
    </RequireAuth>
  );
}
