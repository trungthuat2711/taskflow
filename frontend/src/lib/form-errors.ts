import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiError } from "@/lib/api-client";

export function applyServerErrors<T extends FieldValues>(
  error: ApiError,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): void {
  const entries = Object.entries(error.errors ?? {});
  const unmapped: string[] = [];

  for (const [field, messages] of entries) {
    if (fields.includes(field as Path<T>)) {
      setError(field as Path<T>, { type: "server", message: messages[0] });
    } else {
      unmapped.push(...messages);
    }
  }

  if (entries.length === 0) {
    setError("root.serverError", {
      type: String(error.status),
      message: error.message,
    });
  } else if (unmapped.length > 0) {
    setError("root.serverError", {
      type: "server",
      message: unmapped.join(" "),
    });
  }
}
