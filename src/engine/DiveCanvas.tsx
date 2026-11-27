import { useEffect, useRef, useState } from 'react';
import { buildSceneUrl } from '../data/scenes';
import { DiveSnapshot, WebGLDiveEngine } from './webglDiveEngine';

interface DiveCanvasProps {
  inputLocked: boolean;
  onLoadProgress: (loaded: number, total: number) => void;
  onReady: () => void;
  onFrame: (snapshot: DiveSnapshot) => void;
  onFirstInteract: () => void;
  engineRef: React.MutableRefObject<WebGLDiveEngine | null>;
}

export function DiveCanvas({
  inputLocked,
  onLoadProgress,
  onReady,
  onFrame,
  onFirstInteract,
  engineRef,
}: DiveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  const callbacksRef = useRef({
    onLoadProgress,
    onReady,
    onFrame,
    onFirstInteract,
  });
  callbacksRef.current = {
    onLoadProgress,
    onReady,
    onFrame,
    onFirstInteract,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new WebGLDiveEngine(canvas, {
      onLoadProgress: (l, t) => callbacksRef.current.onLoadProgress(l, t),
      onReady: () => callbacksRef.current.onReady(),
      onFrame: (s) => callbacksRef.current.onFrame(s),
      onFirstInteract: () => callbacksRef.current.onFirstInteract(),
      onWebGLUnsupported: () => setWebglUnsupported(true),
    });

    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [engineRef]);

  useEffect(() => {
    engineRef.current?.setInputLocked(inputLocked);
  }, [inputLocked, engineRef]);

  if (webglUnsupported) {
    return (
      <div className="fixed inset-0 z-0 bg-[#0d1420]">
        <img
          src={buildSceneUrl(5, 2048)}
          alt="بنتهاوس برج خليفة"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-label="جولة بصرية تفاعلية لا متناهية في شقق أيريس برج خليفة"
      className="fixed inset-0 z-0 block h-full w-full touch-none select-none bg-[#0d1420] cursor-grab"
    />
  );
}
