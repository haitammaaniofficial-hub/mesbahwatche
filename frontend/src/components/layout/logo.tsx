import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ className, inverse }: { className?: string; inverse?: boolean }) {
  // Transparent gold artwork, so the footer (inverse) uses the same image, slightly larger.
  if (inverse) {
    return (
      <Link href="/" className={cn("inline-flex h-20 items-center md:h-24", className)} aria-label="Mesbah Watches — accueil">
        <Image src="/logo.avif" alt="Mesbah Watches" width={240} height={143} unoptimized className="h-full w-auto" />
      </Link>
    );
  }

  return (
    <Link href="/" className={cn("inline-flex h-16 items-center", className)} aria-label="Mesbah Watches — accueil">
      {/* Already a small AVIF (240×143), so it is served as-is. */}
      <Image src="/logo.avif" alt="Mesbah Watches" width={240} height={143} preload unoptimized className="h-full w-auto" />
    </Link>
  );
}
