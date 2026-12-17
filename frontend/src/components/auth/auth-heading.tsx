import type { MessageKey } from "@/i18n";
import { T } from "@/i18n/t";

export function AuthHeading({
  titleKey,
  descriptionKey,
}: {
  titleKey: MessageKey;
  descriptionKey?: MessageKey;
}) {
  return (
    <div className="mb-6 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">
        <T k={titleKey} />
      </h1>
      {descriptionKey && (
        <p className="mt-2 text-muted">
          <T k={descriptionKey} />
        </p>
      )}
    </div>
  );
}
