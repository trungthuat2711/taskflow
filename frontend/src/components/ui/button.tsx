import clsx from "clsx";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "sm";
type StyleOptions = { variant?: Variant; size?: Size; fullWidth?: boolean };

const VARIANTS: Record<Variant, string> = {
  primary: "bg-ink text-on-ink hover:opacity-90",
  secondary: "border border-line bg-surface text-ink hover:bg-canvas",
  ghost: "text-muted hover:bg-ink/5 hover:text-ink",
  danger: "bg-danger text-surface hover:opacity-90",
};

const SIZES: Record<Size, string> = {
  md: "h-10 px-4 group-data-[shape=pill]/auth:h-11 group-data-[shape=pill]/auth:px-5",
  sm: "h-8 px-3 text-[13px]",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
}: StyleOptions = {}): string {
  return clsx(
    "inline-flex items-center justify-center rounded-control font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 group-data-[shape=pill]/auth:rounded-full",
    VARIANTS[variant],
    SIZES[size],
    fullWidth && "w-full",
  );
}

type ButtonProps = React.ComponentProps<"button"> & StyleOptions;

export function Button({
  variant,
  size,
  fullWidth,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(buttonStyles({ variant, size, fullWidth }), className)}
      {...props}
    />
  );
}
