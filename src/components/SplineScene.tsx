import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Application } from '@splinetool/runtime';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface SplineSceneProps {
  sceneUrl?: string;
  className?: string;
  fallback?: ReactNode;
}

export function SplineScene({ sceneUrl, className = '', fallback = null }: SplineSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>(() =>
    sceneUrl ? 'loading' : 'idle'
  );

  useEffect(() => {
    if (!sceneUrl || reducedMotion || !canvasRef.current) return;

    let cancelled = false;
    const app = new Application(canvasRef.current);

    app
      .load(sceneUrl)
      .then(() => {
        if (!cancelled) setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
      app.dispose();
    };
  }, [sceneUrl, reducedMotion]);

  if (!sceneUrl || reducedMotion || status === 'error') {
    return <>{fallback}</>;
  }

  return (
    <div className={`relative w-full h-full ${className}`}>
      {status !== 'ready' && fallback}
      <canvas
        ref={canvasRef}
        className={`w-full h-full block transition-opacity duration-700 ${
          status === 'ready' ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-label="Interactive 3D Spline scene"
      />
    </div>
  );
}

