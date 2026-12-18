import { useEffect, useRef } from 'react';
import { mountGradientASCII } from '../lib/gradient-ascii.ts';
import './GradientASCII.css';

// React Bits GradientASCII-TS-CSS. The standalone study shares the renderer.
export default function GradientASCII() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) return mountGradientASCII(canvas.current);
  }, []);

  return (
    <div className="gradient-ascii-container" aria-hidden="true">
      <canvas ref={canvas} className="gradient-ascii-canvas" />
    </div>
  );
}
