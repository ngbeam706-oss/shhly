import { useEffect, useState } from 'react';

/**
 * Tracks mobile visual viewport height so the chat container shrinks cleanly
 * above the iOS/Android virtual keyboard instead of covering the composer.
 */
export function useVisualViewportHeight(): number | null {
  const [height, setHeight] = useState<number | null>(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return null;
    return window.visualViewport.height;
  });

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    function handleResize() {
      if (!vv) return;
      setHeight(vv.height);
    }

    vv.addEventListener('resize', handleResize);
    vv.addEventListener('scroll', handleResize);
    return () => {
      vv.removeEventListener('resize', handleResize);
      vv.removeEventListener('scroll', handleResize);
    };
  }, []);

  return height;
}
