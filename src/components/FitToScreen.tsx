import React, { useLayoutEffect, useRef, useState } from 'react';

interface FitToScreenProps {
  children: React.ReactNode;
  /** Space to leave around the content, in CSS pixels. */
  margin?: number;
  /** Never shrink below / grow above these scales. */
  minScale?: number;
  maxScale?: number;
}

/**
 * Renders its children at their natural size, then scales them uniformly so
 * they fit the window (or the fullscreen display). Re-measures on resize,
 * orientation change, fullscreen change, and when the content itself changes size.
 */
const FitToScreen: React.FC<FitToScreenProps> = ({
  children,
  margin = 12,
  minScale = 0.3,
  maxScale = 2,
}) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0, scale: 1 });

  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;

    const fit = () => {
      // offsetWidth/Height ignore transforms, so this is the natural size.
      const w = inner.offsetWidth;
      const h = inner.offsetHeight;
      if (!w || !h) return;
      // clientWidth/Height give the real viewport; on mobile, innerWidth can
      // grow to match oversized content, which would defeat the fit.
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = document.documentElement.clientHeight || window.innerHeight;
      const availW = vw - margin * 2;
      const availH = vh - margin * 2;
      const scale = Math.min(maxScale, Math.max(minScale, Math.min(availW / w, availH / h)));
      setBox(prev =>
        prev.w === w && prev.h === h && Math.abs(prev.scale - scale) < 0.001 ? prev : { w, h, scale }
      );
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(inner);
    window.addEventListener('resize', fit);
    document.addEventListener('fullscreenchange', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
      document.removeEventListener('fullscreenchange', fit);
    };
  }, [margin, minScale, maxScale]);

  return (
    <div
      style={{
        position: 'relative',
        width: box.w * box.scale || undefined,
        height: box.h * box.scale || undefined,
        margin: `${margin}px auto`,
      }}
    >
      <div
        ref={innerRef}
        style={{
          position: box.w ? 'absolute' : 'static',
          top: 0,
          left: 0,
          width: 'max-content',
          transform: `scale(${box.scale})`,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default FitToScreen;
