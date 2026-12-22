import { useEffect, useState } from 'react';

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Keeps the last truthy value rendered for `ms` after it clears, so it can animate out.
export default function useExitTransition(value, ms = 180) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (value) { setShown(value); return; }
    const timer = setTimeout(() => setShown(null), reducedMotion() ? 0 : ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return [value || shown, !value && !!shown];
}
