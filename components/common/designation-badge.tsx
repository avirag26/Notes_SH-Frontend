import { GraduationCap, Presentation } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Designation } from "@/types";

export function DesignationBadge({ designation, className, size = "sm" }: { designation: Designation; className?: string; size?: "xs" | "sm" }) {
  const isTeacher = designation === "teacher";
  const Icon = isTeacher ? Presentation : GraduationCap;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium ring-1 ring-inset",
        size === "xs" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs",
        isTeacher ? "bg-teacher-soft text-teacher ring-teacher/15" : "bg-student-soft text-student ring-student/15",
        className,
      )}
    >
      <Icon className={size === "xs" ? "size-2.5" : "size-3"} />
      {isTeacher ? "Teacher" : "Student"}
    </span>
  );
}
