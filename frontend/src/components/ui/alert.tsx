import clsx from "clsx";
import type { ReactNode } from "react";

type AlertProps = {
  variant?: "info" | "error";
  children: ReactNode;
  className?: string;
};

export function Alert({ variant = "info", children, className }: AlertProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={clsx(
        "rounded-control border border-line border-l-4 bg-surface px-3 py-2 text-sm",
        variant === "error"
          ? "border-l-danger text-danger"
          : "border-l-highlight text-ink",
        className,
      )}
    >
      {children}
    </div>
  );
}
