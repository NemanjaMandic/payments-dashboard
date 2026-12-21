import { useEffect, useState } from "react";

// Returns the value only after it has stopped changing for a moment, so typing
// in the search box does not send a request for every letter.
export function useDebouncedValue<T>(value: T, delayMs = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
