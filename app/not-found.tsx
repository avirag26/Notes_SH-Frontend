import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/common/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Logo />
      <p className="mt-10 font-heading text-7xl font-semibold text-primary/20">404</p>
      <h1 className="mt-2 text-2xl font-semibold">This page wandered off</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
      <div className="mt-6 flex gap-2">
        <Link href="/" className={buttonVariants()}>
          Go home
        </Link>
        <Link href="/explore" className={buttonVariants({ variant: "outline" })}>
          Explore notes
        </Link>
      </div>
    </div>
  );
}
