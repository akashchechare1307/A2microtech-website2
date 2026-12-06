import { useRef, useState } from 'react';

interface ScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
}

/**
 * Keeps sections visible in SSR/crawler HTML and client hydration so content is
 * always readable and indexed without opacity:0 delays.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: ScrollRevealOptions = {},
) {
  void options;
  const ref = useRef<T>(null);
  const [isVisible] = useState(true);
  return { ref, isVisible };
}

/** Returns numeric stat directly so metrics render accurately in SSR and client views. */
export function useCountUp(target: number, isVisible: boolean, duration = 2000) {
  void isVisible;
  void duration;
  return target;
}
