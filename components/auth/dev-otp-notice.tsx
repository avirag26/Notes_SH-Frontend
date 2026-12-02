import { Terminal } from "lucide-react";

/** Clearly marked development-only helper. Never shown when the backend has SMTP configured. */
export function DevOtpNotice({ devMode, devOtp, onUse }: { devMode?: boolean; devOtp?: string; onUse?: (otp: string) => void }) {
  if (!devMode) return null;
  return (
    <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
      <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase">
        <Terminal className="size-3.5" /> Development OTP mode
      </p>
      {devOtp ? (
        <p className="mt-1">
          Your code is{" "}
          <button type="button" onClick={() => onUse?.(devOtp)} className="rounded bg-amber-200/70 px-1.5 font-mono font-bold tracking-widest hover:bg-amber-200">
            {devOtp}
          </button>{" "}
          <span className="text-xs text-amber-800/80">(click to fill)</span>
        </p>
      ) : (
        <p className="mt-1 text-amber-900/85">Email isn&apos;t configured, so the code was printed in the backend terminal.</p>
      )}
    </div>
  );
}
