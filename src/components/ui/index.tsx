import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "kraft";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold whitespace-nowrap select-none transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none";
const variants: Record<Variant, string> = {
  primary: "bg-accion text-white hover:bg-accion-fuerte",
  secondary: "bg-relleno text-texto hover:bg-[#dcdcdc]",
  ghost: "text-texto hover:bg-relleno",
  danger: "bg-bad-soft text-bad hover:bg-[#fad3ce]",
  /** Nombre heredado: botón negro. */
  kraft: "bg-texto text-superficie hover:bg-texto/90",
};
const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-[15px]",
  lg: "h-12 px-6 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({ variant = "primary", size = "md", className, ...p }: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...p} />;
}

export function LinkButton({ variant = "primary", size = "md", className, ...p }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...p} />;
}

const fieldBase =
  "w-full rounded-[var(--radius-control)] border border-borde-fuerte bg-white px-3 text-texto placeholder:text-texto-2 transition-[border-color,box-shadow] focus:border-accion focus:outline-none focus:ring-2 focus:ring-accion/25 aria-[invalid=true]:border-bad disabled:bg-fondo disabled:text-texto-2";

export function Input({ className, ...p }: ComponentProps<"input">) {
  return <input className={cn(fieldBase, "h-11", className)} {...p} />;
}
export function Textarea({ className, ...p }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldBase, "py-2.5 min-h-24", className)} {...p} />;
}
export function Select({ className, ...p }: ComponentProps<"select">) {
  return <select className={cn(fieldBase, "h-11 pr-8", className)} {...p} />;
}

export function Field({ label, hint, htmlFor, children, className }: { label: string; hint?: ReactNode; htmlFor?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-texto">
        {label}
      </label>
      {children}
      {hint ? <p className="text-[13px] leading-snug text-texto-2">{hint}</p> : null}
    </div>
  );
}

export function MoneyInput({ className, ...p }: ComponentProps<"input">) {
  return (
    <div className={cn("relative", className)}>
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-texto-2">$</span>
      <input inputMode="decimal" className={cn(fieldBase, "h-11 pl-7 tabular")} {...p} />
    </div>
  );
}

export function Toggle({ name, defaultChecked, checked, onChange, label, hint }: { name: string; defaultChecked?: boolean; checked?: boolean; onChange?: (checked: boolean) => void; label: string; hint?: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 py-1">
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" name={name} {...(checked === undefined ? { defaultChecked } : { checked, onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange?.(e.target.checked) })} className="peer sr-only" />
        <span className="h-6 w-10 rounded-full bg-borde-fuerte transition-colors peer-checked:bg-accion peer-focus-visible:ring-2 peer-focus-visible:ring-accion peer-focus-visible:ring-offset-2" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.3)] transition-transform duration-200 ease-out peer-checked:translate-x-4" />
      </span>
      <span className="flex flex-col">
        <span className="text-[15px] font-semibold">{label}</span>
        {hint ? <span className="text-[13px] text-texto-2">{hint}</span> : null}
      </span>
    </label>
  );
}

export function Card({ className, children, ...p }: ComponentProps<"section">) {
  return (
    <section className={cn("rounded-[var(--radius-card)] bg-superficie", className)} {...p}>
      {children}
    </section>
  );
}

export function CardHeader({ title, description, action }: { title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-borde px-5 py-4">
      <div>
        <h2 className="text-[17px] font-bold">{title}</h2>
        {description ? <p className="mt-0.5 text-sm text-texto-2">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

const tones = {
  neutral: "bg-relleno text-texto",
  ink: "bg-texto text-white",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  kraft: "bg-relleno text-texto",
};
export type Tone = keyof typeof tones;
export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[13px] font-semibold", tones[tone], className)}>{children}</span>;
}

export function PageHeader({ title, description, actions, back }: { title: string; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back ? (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-texto-2 hover:text-texto">
            ← {back.label}
          </Link>
        ) : null}
        <h1 className="font-display text-[32px] leading-[1.05]">{title}</h1>
        {description ? <p className="mt-1.5 max-w-[62ch] text-[15px] text-texto-2">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      {icon ? <div className="mb-4 text-texto-2">{icon}</div> : null}
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-1 max-w-[46ch] text-[15px] text-texto-2">{text}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/** Tabla del sistema: encabezado discreto, filas separadas por una línea, números tabulares. */
export function Table({ className, ...p }: ComponentProps<"table">) {
  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full border-collapse text-[15px] tabular", className)} {...p} />
    </div>
  );
}
export function Th({ className, numeric, ...p }: ComponentProps<"th"> & { numeric?: boolean }) {
  return <th className={cn("border-b border-borde px-3 py-2.5 text-left text-[13.5px] font-medium text-texto-2 first:pl-0 last:pr-0", numeric && "text-right", className)} {...p} />;
}
export function Td({ className, numeric, ...p }: ComponentProps<"td"> & { numeric?: boolean }) {
  return <td className={cn("border-b border-borde px-3 py-2.5 align-top first:pl-0 last:pr-0", numeric && "text-right", className)} {...p} />;
}
