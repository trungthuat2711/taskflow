import { useEffect, useRef } from "react";

export function useRestoreFocus<T extends HTMLElement>(active: boolean) {
  const ref = useRef<T>(null);
  const wasActive = useRef(false);

  useEffect(() => {
    if (wasActive.current && !active) {
      ref.current?.focus();
    }
    wasActive.current = active;
  }, [active]);

  return ref;
}
