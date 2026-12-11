import clsx from 'clsx';
import type { ReactNode } from 'react';

type FormFieldProps = Omit<React.ComponentProps<'input'>, 'id'> & {
  id: string;
  label: string;
  error?: string;
  trailing?: ReactNode;
};

export function FormField({
  id,
  label,
  error,
  trailing,
  className,
  ...inputProps
}: FormFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={clsx(
            'h-10 w-full rounded-control border bg-surface pl-3 text-ink placeholder:text-muted focus-visible:outline-offset-0',
            'group-data-[shape=pill]/auth:h-11 group-data-[shape=pill]/auth:rounded-full group-data-[shape=pill]/auth:bg-canvas group-data-[shape=pill]/auth:pl-5',
            trailing
              ? 'pr-16 group-data-[shape=pill]/auth:pr-20'
              : 'pr-3 group-data-[shape=pill]/auth:pr-5',
            error ? 'border-danger' : 'border-line',
            className,
          )}
          {...inputProps}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-1 flex items-center group-data-[shape=pill]/auth:right-3">
            {trailing}
          </div>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}