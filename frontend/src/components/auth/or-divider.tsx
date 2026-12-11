export function OrDivider() {
  return (
    <div role="separator" className="flex items-center gap-3 text-sm text-muted">
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
      hoặc
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </div>
  );
}