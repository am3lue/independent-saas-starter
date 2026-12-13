'use client';

import { useEffect, useCallback } from 'react';
import { initMotion, refreshMotion } from '@/lib/motion';

/**
 * MotionProvider - Initializes the taste-skill motion layer
 * Handles: hero entrance, nav menus, tabs indicator, number counters, card loops, switches
 * Call refreshMotion() after adding dynamic content that needs motion initialization
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const cleanup = initMotion();
    return cleanup;
  }, []);

  // Expose refresh function globally for dynamic content
  useEffect(() => {
    (window as any).__refreshMotion = refreshMotion;
    return () => { delete (window as any).__refreshMotion; };
  }, []);

  return <>{children}</>;
}

// Hook for components that add dynamic content needing motion init
export function useMotionRefresh() {
  return useCallback(() => {
    if (typeof window !== 'undefined' && (window as any).__refreshMotion) {
      (window as any).__refreshMotion();
    } else {
      refreshMotion();
    }
  }, []);
}