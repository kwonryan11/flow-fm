import { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

const variantCls: Record<Variant, string> = {
  primary:
    "bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] disabled:bg-slate-300 disabled:text-slate-100",
  secondary:
    "bg-white border border-[var(--border-strong)] text-[var(--text)] hover:bg-[var(--bg)] disabled:text-slate-400",
  ghost:
    "bg-transparent text-[var(--text)] hover:bg-[var(--bg)] disabled:text-slate-400",
  danger:
    "bg-[var(--st-error)] text-white hover:bg-red-700 disabled:bg-red-300",
};

const sizeCls: Record<Size, string> = {
  sm: "h-7 px-2.5 text-[12px]",
  md: "h-9 px-3.5 text-[13px]",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...rest
}: Props) {
  return (
    <button
      type={type}
      {...rest}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors ${variantCls[variant]} ${sizeCls[size]} ${className}`}
    >
      {children}
    </button>
  );
}
