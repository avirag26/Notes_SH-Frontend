"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, GraduationCap, Loader2, Presentation } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField, NativeSelect } from "@/components/common/form-field";
import { PasswordInput, PasswordStrength } from "@/components/auth/password-input";
import { ApiClientError, getErrorMessage } from "@/lib/api";
import { ACADEMIC_YEARS, DEPARTMENTS } from "@/lib/constants";
import { saveChallenge } from "@/lib/otp-session";
import { cn } from "@/lib/utils";
import { registerSchema, type RegisterValues } from "@/lib/validations";
import { authService } from "@/services/auth.service";

const currentYear = new Date().getFullYear();
const ADMISSION_YEARS = Array.from({ length: 8 }, (_, i) => String(currentYear + 1 - i));

export default function RegisterPage() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      designation: "student",
      college: "",
      department: "",
      course: "",
      academicYear: "",
      admissionYear: "",
      position: "",
      teachingExperience: "",
    },
  });
  const designation = watch("designation");
  const password = watch("password");

  const onSubmit = handleSubmit(async (v) => {
    setFormError(null);
    try {
      const common = { name: v.name, email: v.email, password: v.password, confirmPassword: v.confirmPassword, college: v.college, department: v.department };
      const res = await authService.register(
        v.designation === "student"
          ? { ...common, designation: "student", course: v.course, academicYear: v.academicYear, admissionYear: Number(v.admissionYear) }
          : { ...common, designation: "teacher", position: v.position, teachingExperience: v.teachingExperience ? Number(v.teachingExperience) : "" },
      );
      saveChallenge(res.data);
      toast.success("Account created! Check your email for the code.");
      router.push(`/verify-otp?email=${encodeURIComponent(res.data.email)}`);
    } catch (err) {
      if (err instanceof ApiClientError) {
        const fields = err.fieldErrors;
        Object.entries(fields).forEach(([k, m]) => setError(k as keyof RegisterValues, { message: m }));
        if (err.code === "EMAIL_TAKEN") setError("email", { message: err.message });
        if (!Object.keys(fields).length && err.code !== "EMAIL_TAKEN") setFormError(err.message);
      } else setFormError(getErrorMessage(err));
    }
  });

  return (
    <div className="animate-float-up">
      <h1 className="text-3xl font-semibold">Join the community</h1>
      <p className="mt-2 text-muted-foreground">Create your free account. We&apos;ll verify your email with a 6-digit code.</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
        {formError ? (
          <p className="rounded-lg bg-destructive/10 px-3 py-2.5 text-sm font-medium text-destructive" role="alert">
            {formError}
          </p>
        ) : null}

        <fieldset>
          <legend className="mb-2 text-[0.8rem] font-medium">I am a</legend>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { v: "student", icon: GraduationCap, title: "Student", desc: "Learn & share notes" },
                { v: "teacher", icon: Presentation, title: "Teacher", desc: "Share course material" },
              ] as const
            ).map((o) => (
              <button
                key={o.v}
                type="button"
                onClick={() => setValue("designation", o.v, { shouldValidate: false })}
                aria-pressed={designation === o.v}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3 text-left transition-all",
                  designation === o.v ? "border-primary bg-accent ring-2 ring-primary/15" : "bg-card hover:border-primary/30",
                )}
              >
                <span className={cn("grid size-9 place-items-center rounded-lg", designation === o.v ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                  <o.icon className="size-[18px]" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{o.title}</span>
                  <span className="block text-xs text-muted-foreground">{o.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Full name" htmlFor="name" error={errors.name?.message} className="sm:col-span-2">
            <Input id="name" autoComplete="name" placeholder="Ananya Gupta" aria-invalid={!!errors.name} {...register("name")} />
          </FormField>
          <FormField label="Email address" htmlFor="email" error={errors.email?.message} className="sm:col-span-2">
            <Input id="email" type="email" autoComplete="email" placeholder="you@college.edu" aria-invalid={!!errors.email} {...register("email")} />
          </FormField>
          <FormField label="College name" htmlFor="college" error={errors.college?.message} className="sm:col-span-2">
            <Input id="college" placeholder="Riverside Institute of Technology" aria-invalid={!!errors.college} {...register("college")} />
          </FormField>
          <FormField label="Department" htmlFor="department" error={errors.department?.message} className="sm:col-span-2">
            <Input id="department" list="departments" placeholder="Computer Science" aria-invalid={!!errors.department} {...register("department")} />
            <datalist id="departments">
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </FormField>

          {designation === "student" ? (
            <>
              <FormField label="Class / Course" htmlFor="course" error={errors.course?.message} className="sm:col-span-2">
                <Input id="course" placeholder="B.Tech CSE" aria-invalid={!!errors.course} {...register("course")} />
              </FormField>
              <FormField label="Academic year" htmlFor="academicYear" error={errors.academicYear?.message}>
                <NativeSelect id="academicYear" invalid={!!errors.academicYear} {...register("academicYear")}>
                  <option value="">Select</option>
                  {ACADEMIC_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </NativeSelect>
              </FormField>
              <FormField label="Admission year" htmlFor="admissionYear" error={errors.admissionYear?.message}>
                <NativeSelect id="admissionYear" invalid={!!errors.admissionYear} {...register("admissionYear")}>
                  <option value="">Select</option>
                  {ADMISSION_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </NativeSelect>
              </FormField>
            </>
          ) : (
            <>
              <FormField label="Designation / Position" htmlFor="position" error={errors.position?.message}>
                <Input id="position" placeholder="Assistant Professor" aria-invalid={!!errors.position} {...register("position")} />
              </FormField>
              <FormField label="Years of experience" htmlFor="teachingExperience" error={errors.teachingExperience?.message} optional>
                <Input id="teachingExperience" type="number" min={0} max={60} placeholder="5" {...register("teachingExperience")} />
              </FormField>
            </>
          )}

          <FormField label="Password" htmlFor="password" error={errors.password?.message}>
            <PasswordInput id="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
          </FormField>
          <FormField label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
            <PasswordInput id="confirmPassword" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
          </FormField>
          <div className="sm:col-span-2">
            <PasswordStrength value={password} />
            <p className="mt-1 text-xs text-muted-foreground">At least 8 characters with a letter and a number.</p>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : null}
          Create account
          {!isSubmitting ? <ArrowRight /> : null}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
