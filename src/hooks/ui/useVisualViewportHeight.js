import { useEffect, useState } from 'react';

function getViewportHeight() {
  return Math.round(window.visualViewport?.height || window.innerHeight);
}

export function useVisualViewportHeight() {
  const [viewportHeight, setViewportHeight] = useState(() => {
    if (typeof window === 'undefined') return 0;
    return getViewportHeight();
  });

  useEffect(() => {
    const viewport = window.visualViewport;
    let frameId = 0;

    const updateHeight = () => {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(() => {
        setViewportHeight(getViewportHeight());
      });
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    window.addEventListener('orientationchange', updateHeight);
    viewport?.addEventListener('resize', updateHeight);
    viewport?.addEventListener('scroll', updateHeight);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', updateHeight);
      window.removeEventListener('orientationchange', updateHeight);
      viewport?.removeEventListener('resize', updateHeight);
      viewport?.removeEventListener('scroll', updateHeight);
    };
  }, []);

  return viewportHeight;
}
