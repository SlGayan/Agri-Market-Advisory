import { useEffect, useState } from 'react';

// Waits until the user stops typing before the value changes (fewer API calls)
export default function useDebounce(value, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}
