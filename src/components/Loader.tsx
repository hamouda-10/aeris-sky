import { useEffect, useState } from 'react';

interface LoaderProps {
  loaded: number;
  total: number;
  isReady: boolean;
}

export function Loader({ loaded, total, isReady }: LoaderProps) {
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    if (!isReady) return;
    const timer = window.setTimeout(() => setUnmounted(true), 1050);
    return () => window.clearTimeout(timer);
  }, [isReady]);

  if (unmounted) return null;

  const ratio = Math.min(1, Math.max(0, total > 0 ? loaded / total : 0));

  return (
    <div
      aria-live="polite"
      aria-busy={!isReady}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0d1420] text-white transition-opacity duration-1000 ease-out ${
        isReady ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center">
        <h1 className="font-ruqaa text-[44px] leading-none tracking-wide text-white">
          أيريس
        </h1>
        <p className="mt-3 text-[11px] font-medium tracking-[0.12em] text-white/60">
          مساكن برج خليفة السماوية
        </p>

        <div className="mt-9 h-[1px] w-[160px] overflow-hidden bg-white/15">
          <div
            className="h-full origin-right bg-white transition-transform duration-200 ease-out"
            style={{ transform: `scaleX(${ratio})` }}
          />
        </div>
      </div>
    </div>
  );
}
