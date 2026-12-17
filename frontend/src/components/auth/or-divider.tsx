import { T } from "@/i18n/t";

export function OrDivider() {
  return (
    <div
      role="separator"
      className="flex items-center gap-3 text-sm text-muted"
    >
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
      <T k="common.or" />
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </div>
  );
}
