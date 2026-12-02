"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Download, ExternalLink, FileText, Loader2, Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField, NativeSelect } from "@/components/common/form-field";
import { UserAvatar } from "@/components/common/user-avatar";
import { DesignationBadge } from "@/components/common/designation-badge";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { PageHeader } from "@/components/common/page-header";
import { RequireAuth } from "@/components/layout/require-auth";
import { useApi } from "@/hooks/use-api";
import { useAuth } from "@/hooks/use-auth";
import { ApiClientError, getErrorMessage } from "@/lib/api";
import { ACADEMIC_YEARS, DEPARTMENTS, MAX_AVATAR_BYTES } from "@/lib/constants";
import { formatDate, formatNumber } from "@/lib/format";
import { profileSchema, type ProfileValues } from "@/lib/validations";
import { usersService } from "@/services/users.service";

function Profile() {
  const { user, setUser } = useAuth();
  const stats = useApi(() => usersService.profile(), []);
  const fileRef = useRef<HTMLInputElement>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const isStudent = user!.designation === "student";

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({ resolver: zodResolver(profileSchema) });

  useEffect(() => {
    reset({
      name: user!.name,
      college: user!.college,
      department: user!.department,
      course: user!.course ?? "",
      academicYear: user!.academicYear ?? "",
      admissionYear: user!.admissionYear ? String(user!.admissionYear) : "",
      position: user!.position ?? "",
      teachingExperience: user!.teachingExperience !== undefined && user!.teachingExperience !== null ? String(user!.teachingExperience) : "",
      bio: user!.bio ?? "",
    });
  }, [user, reset]);

  useEffect(() => {
    if (!avatarFile) return setAvatarPreview(null);
    const url = URL.createObjectURL(avatarFile);
    setAvatarPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  const pickAvatar = (f?: File) => {
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return toast.error("Use a JPG, PNG or WebP image");
    if (f.size > MAX_AVATAR_BYTES) return toast.error("Profile pictures must be under 2 MB");
    setAvatarFile(f);
  };

  const onSubmit = handleSubmit(async (values) => {
    const form = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      if (v !== undefined) form.append(k, String(v));
    });
    if (avatarFile) form.append("avatar", avatarFile);
    try {
      const res = await usersService.updateProfile(form);
      setUser(res.data.user);
      setAvatarFile(null);
      toast.success("Profile updated");
      void stats.refetch();
    } catch (err) {
      if (err instanceof ApiClientError) Object.entries(err.fieldErrors).forEach(([k, m]) => setError(k as keyof ProfileValues, { message: m }));
      toast.error(getErrorMessage(err));
    }
  });

  const removeAvatar = async () => {
    try {
      const res = await usersService.removeAvatar();
      setUser(res.data.user);
      toast.success("Profile picture removed");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const s = stats.data?.stats;
  const bio = watch("bio") ?? "";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="This is how other students and teachers see you."
        actions={
          <Link href={`/creators/${user!._id}`} className={buttonVariants({ variant: "outline" })}>
            <ExternalLink /> View public profile
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-4">
          <div className="rounded-2xl border bg-card p-6 text-center shadow-soft">
            <div className="relative mx-auto w-fit">
              {avatarPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarPreview} alt="New profile picture" className="size-24 rounded-full object-cover" />
              ) : (
                <UserAvatar name={user!.name} src={user!.profileImage} size="xl" />
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute right-0 bottom-0 grid size-8 place-items-center rounded-full bg-primary text-primary-foreground shadow-md ring-4 ring-card transition hover:scale-105"
                aria-label="Change profile picture"
              >
                <Camera className="size-4" />
              </button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => pickAvatar(e.target.files?.[0])} />
            </div>
            {avatarFile ? <p className="mt-2 text-xs text-primary">New picture selected. Save to apply.</p> : null}
            {user!.profileImage && !avatarFile ? (
              <button type="button" onClick={removeAvatar} className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive">
                <Trash2 className="size-3" /> Remove picture
              </button>
            ) : null}
            <h2 className="mt-3 font-sans text-lg font-semibold tracking-normal">{user!.name}</h2>
            <div className="mt-1 flex justify-center">
              <DesignationBadge designation={user!.designation} />
            </div>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
              <Mail className="size-4" /> {user!.email}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Member since {formatDate(user!.createdAt)}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-2xl border bg-card p-4 shadow-soft">
            {[
              { label: "Notes", value: s?.totalNotes, icon: FileText, cls: "text-primary" },
              { label: "Downloads", value: s?.totalDownloads, icon: Download, cls: "text-sky-600" },
              { label: "Chocolates", value: s?.chocolatesReceived ?? user!.chocolateBalance, icon: ChocolateIcon, cls: "text-cocoa" },
            ].map((x) => (
              <div key={x.label} className="text-center">
                <x.icon className={`mx-auto size-4 ${x.cls}`} />
                <p className="mt-1 font-heading text-xl font-semibold tabular-nums">{x.value === undefined ? "–" : formatNumber(x.value)}</p>
                <p className="text-[11px] text-muted-foreground">{x.label}</p>
              </div>
            ))}
          </div>
        </aside>

        <form onSubmit={onSubmit} className="space-y-6 rounded-2xl border bg-card p-5 shadow-soft sm:p-6" noValidate>
          <div>
            <h2 className="font-sans text-base font-semibold tracking-normal">Personal information</h2>
            <p className="text-sm text-muted-foreground">Your email and designation can&apos;t be changed.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Full name" htmlFor="name" error={errors.name?.message}>
              <Input id="name" aria-invalid={!!errors.name} {...register("name")} />
            </FormField>
            <FormField label="Email" htmlFor="email">
              <Input id="email" value={user!.email} disabled readOnly />
            </FormField>
            <FormField label="College" htmlFor="college" error={errors.college?.message} className="sm:col-span-2">
              <Input id="college" aria-invalid={!!errors.college} {...register("college")} />
            </FormField>
            <FormField label="Department" htmlFor="department" error={errors.department?.message}>
              <Input id="department" list="profile-departments" aria-invalid={!!errors.department} {...register("department")} />
              <datalist id="profile-departments">
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </FormField>
            {isStudent ? (
              <>
                <FormField label="Class / Course" htmlFor="course" error={errors.course?.message}>
                  <Input id="course" {...register("course")} />
                </FormField>
                <FormField label="Academic year" htmlFor="academicYear">
                  <NativeSelect id="academicYear" {...register("academicYear")}>
                    <option value="">Select</option>
                    {ACADEMIC_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </NativeSelect>
                </FormField>
                <FormField label="Admission year" htmlFor="admissionYear" error={errors.admissionYear?.message}>
                  <Input id="admissionYear" type="number" min={1990} {...register("admissionYear")} />
                </FormField>
              </>
            ) : (
              <>
                <FormField label="Designation / Position" htmlFor="position" error={errors.position?.message}>
                  <Input id="position" {...register("position")} />
                </FormField>
                <FormField label="Years of experience" htmlFor="teachingExperience" error={errors.teachingExperience?.message} optional>
                  <Input id="teachingExperience" type="number" min={0} max={60} {...register("teachingExperience")} />
                </FormField>
              </>
            )}
            <FormField label="Bio" htmlFor="bio" error={errors.bio?.message} hint={`${bio.length}/500`} className="sm:col-span-2" optional>
              <Textarea id="bio" rows={4} className="bg-card" placeholder="What do you study or teach? What kind of notes do you share?" {...register("bio")} />
            </FormField>
          </div>
          <div className="flex justify-end gap-2 border-t pt-5">
            <Button type="button" variant="ghost" disabled={isSubmitting || (!isDirty && !avatarFile)} onClick={() => { reset(); setAvatarFile(null); }}>
              Discard
            </Button>
            <Button type="submit" disabled={isSubmitting || (!isDirty && !avatarFile)}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : null}
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <Profile />
    </RequireAuth>
  );
}
