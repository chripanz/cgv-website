import type { ReactNode } from "react";

const STATUS: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  published: {
    label: "Pubblicato",
    className: "border-ok/25 bg-ok/10 text-ok",
    dot: "bg-ok",
  },
  pending: {
    label: "Da pubblicare",
    className: "border-warn/25 bg-warn/10 text-warn",
    dot: "bg-warn",
  },
  draft: {
    label: "Bozza",
    className: "border-line-strong bg-surface-2 text-fog",
    dot: "bg-fog",
  },
};

export function StatusBadge({ status }: { status: string }) {
  const variant = STATUS[status] ?? STATUS.draft;
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium leading-4 ${variant.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${variant.dot}`} />
      {variant.label}
    </span>
  );
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-4 font-serif text-[clamp(2rem,4vw,2.8rem)] leading-[1.02] tracking-[-0.015em] text-paper">
          {title}
        </h1>
        {description && (
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-mist">
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {children}
        </div>
      )}
    </div>
  );
}

export function ErrorBanner({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-err/30 bg-err/10 px-4 py-3 text-sm text-err"
    >
      {children}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  children,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="panel flex flex-col items-center justify-center border-dashed px-6 py-12 text-center">
      {icon && (
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-night/60 text-fog">
          {icon}
        </span>
      )}
      <p className="mt-4 font-serif text-2xl leading-tight text-paper">{title}</p>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-mist">
          {description}
        </p>
      )}
      {children && (
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          {children}
        </div>
      )}
    </div>
  );
}

export function LoadingState({ label = "Caricamento…" }: { label?: string }) {
  return (
    <div className="panel flex items-center justify-center gap-3 px-6 py-14 font-mono text-[11px] leading-4 text-fog">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-fog" />
      {label}
    </div>
  );
}
