import React, { useCallback, useEffect, useState } from 'react';
import { Expand, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Fixed in the top-right corner of the page. Hidden where the browser
// doesn't support the Fullscreen API (e.g. iPhone Safari).
const FullscreenButton: React.FC = () => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const supported = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen;

  const toggle = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  if (!supported) return null;

  const label = isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen';
  return (
    <Button
      size="icon"
      className="fixed top-4 right-4 z-40 bg-gray-700 text-gray-300 hover:bg-gray-600 transition-all rounded-md"
      onClick={toggle}
      title={label}
      aria-label={label}
    >
      {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Expand className="h-5 w-5" />}
    </Button>
  );
};

export default FullscreenButton;
