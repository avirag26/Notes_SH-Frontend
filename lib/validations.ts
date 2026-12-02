import { z } from "zod";

const currentYear = new Date().getFullYear();

export const passwordRule = z
  .string()
  .min(8, "At least 8 characters")
  .max(72, "At most 72 characters")
  .regex(/[A-Za-z]/, "Include at least one letter")
  .regex(/[0-9]/, "Include at least one number");

export const emailRule = z.string().trim().min(1, "Email is required").email("Enter a valid email address");

export const loginSchema = z.object({
  email: emailRule,
  password: z.string().min(1, "Password is required"),
});
export type LoginValues = z.infer<typeof loginSchema>;

/** Flat form shape; conditional fields are validated with superRefine based on designation. */
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name").max(80),
    email: emailRule,
    password: passwordRule,
    confirmPassword: z.string().min(1, "Confirm your password"),
    designation: z.enum(["student", "teacher"]),
    college: z.string().trim().min(2, "College name is required").max(120),
    department: z.string().trim().min(2, "Department is required").max(80),
    course: z.string().trim().max(80).optional(),
    academicYear: z.string().trim().max(30).optional(),
    admissionYear: z.string().optional(),
    position: z.string().trim().max(80).optional(),
    teachingExperience: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.password !== v.confirmPassword) ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "Passwords do not match" });
    if (v.designation === "student") {
      if (!v.course) ctx.addIssue({ code: "custom", path: ["course"], message: "Class / course is required" });
      if (!v.academicYear) ctx.addIssue({ code: "custom", path: ["academicYear"], message: "Academic year is required" });
      const y = Number(v.admissionYear);
      if (!v.admissionYear || !Number.isInteger(y) || y < 1990 || y > currentYear + 1)
        ctx.addIssue({ code: "custom", path: ["admissionYear"], message: "Enter a valid admission year" });
    } else {
      if (!v.position || v.position.length < 2) ctx.addIssue({ code: "custom", path: ["position"], message: "Designation / position is required" });
      if (v.teachingExperience) {
        const n = Number(v.teachingExperience);
        if (!Number.isInteger(n) || n < 0 || n > 60)
          ctx.addIssue({ code: "custom", path: ["teachingExperience"], message: "Enter 0 - 60 years" });
      }
    }
  });
export type RegisterValues = z.infer<typeof registerSchema>;

export const forgotSchema = z.object({ email: emailRule });

export const resetSchema = z
  .object({
    otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
    password: passwordRule,
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

export const noteSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(140),
  description: z.string().trim().max(3000, "At most 3000 characters"),
  subject: z.string().trim().min(2, "Subject is required").max(80),
  department: z.string().trim().min(2, "Department is required").max(80),
  course: z.string().trim().min(1, "Course / class is required").max(80),
  academicYear: z.string().trim().min(1, "Academic year is required").max(30),
  semester: z.string(),
  status: z.enum(["published", "private"]),
});
export type NoteValues = z.infer<typeof noteSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  college: z.string().trim().min(2, "College is required").max(120),
  department: z.string().trim().min(2, "Department is required").max(80),
  course: z.string().trim().max(80).optional(),
  academicYear: z.string().trim().max(30).optional(),
  admissionYear: z.string().optional(),
  position: z.string().trim().max(80).optional(),
  teachingExperience: z.string().optional(),
  bio: z.string().trim().max(500, "At most 500 characters").optional(),
});
export type ProfileValues = z.infer<typeof profileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordRule,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" })
  .refine((v) => v.newPassword !== v.currentPassword, { path: ["newPassword"], message: "Choose a different password" });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
