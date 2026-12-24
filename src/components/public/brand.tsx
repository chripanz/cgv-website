import Link from "next/link";
import Image from "next/image";

export function Monogram({ className = "" }: { className?: string }) {
  return (
    <span className={`relative inline-flex h-12 w-12 shrink-0 overflow-hidden ${className}`}>
      <Image src="/cgv.webp" alt="" fill sizes="56px" className="object-contain" />
    </span>
  );
}

export function BrandLockup({
  className = "",
  href = "/",
  compact = false,
}: {
  className?: string;
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-3 ${className}`}
      aria-label="CGV — Comitato Genitori I.T.S. Viganò Merate — Home"
    >
      <Monogram />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-[14px] font-semibold leading-tight tracking-[-0.025em] text-paper">
            Comitato Genitori
          </span>
          <span className="mt-1 text-[11px] leading-tight text-mist">
            I.T.S. Viganò · Merate
          </span>
        </span>
      )}
    </Link>
  );
}
