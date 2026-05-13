import { useState, useEffect } from 'react';

/**
 * Debounces a value by the given delay.
 * @param {any} value - The value to debounce
 * @param {number} delay - Milliseconds to wait (default 500ms)
 */
export function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
