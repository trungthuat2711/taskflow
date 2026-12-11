import clsx from 'clsx';

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={clsx(
        'relative isolate inline-block font-semibold tracking-tight',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-[-0.15em] bottom-[0.08em] -z-10 h-[0.5em] -rotate-1 bg-highlight"
      />
      TaskFlow
    </span>
  );
}