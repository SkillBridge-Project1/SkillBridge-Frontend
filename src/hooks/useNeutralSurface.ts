import { useLayoutEffect } from 'react';

/**
 * Switches the paper and ink color tokens to the neutral gray ramp while the
 * calling screen is mounted. The flag lives on <html> rather than a wrapper
 * element so portaled dialogs pick it up as well.
 */
export function useNeutralSurface() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.surface = 'neutral';
    return () => {
      delete root.dataset.surface;
    };
  }, []);
}
