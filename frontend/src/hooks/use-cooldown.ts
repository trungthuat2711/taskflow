import { useCallback, useEffect, useState } from "react";

export function useCooldown(seconds: number, startImmediately = false) {
  const [remaining, setRemaining] = useState(startImmediately ? seconds : 0);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const start = useCallback(() => setRemaining(seconds), [seconds]);
  return { remaining, start };
}
