/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CalculatorModal } from './components/CalculatorModal';
import { ChaptersModal } from './components/ChaptersModal';
import { ActiveModalType, HudOverlay } from './components/HudOverlay';
import { InquiryModal, SavedInquiry } from './components/InquiryModal';
import { Loader } from './components/Loader';
import { ResidencesDrawer } from './components/ResidencesDrawer';
import { SCENE_COUNT } from './data/scenes';
import { DiveCanvas } from './engine/DiveCanvas';
import { DiveSnapshot, WebGLDiveEngine } from './engine/webglDiveEngine';

const SHORTLIST_STORAGE_KEY = 'aeris_bk_shortlist_v1';
const INQUIRIES_STORAGE_KEY = 'aeris_bk_inquiries_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const engineRef = useRef<WebGLDiveEngine | null>(null);
  const heightNumberRef = useRef<HTMLSpanElement | null>(null);
  const rulerDotRef = useRef<HTMLDivElement | null>(null);
  const displayedHeightRef = useRef<number>(212);

  // Loader & HUD entrance state
  const [loadedCount, setLoadedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(SCENE_COUNT);
  const [isReady, setIsReady] = useState(false);
  const [hudVisible, setHudVisible] = useState(false);

  // Discrete scene HUD state (only triggers re-render on integer changes)
  const [currentSceneIndex, setCurrentSceneIndex] = useState(4);
  const [nextSceneIndex, setNextSceneIndex] = useState(5);
  const [chapterId, setChapterId] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const discreteRef = useRef({
    currentSceneIndex: 4,
    nextSceneIndex: 5,
    chapterId: 0,
    isPaused: false,
  });

  // Modals & persisted buyer state
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [modalResidenceId, setModalResidenceId] = useState<string | null>(null);
  const [inquiryPlanNote, setInquiryPlanNote] = useState<string>('');

  const [shortlistIds, setShortlistIds] = useState<string[]>(() =>
    readStorage<string[]>(SHORTLIST_STORAGE_KEY, []),
  );
  const [savedInquiries, setSavedInquiries] = useState<SavedInquiry[]>(() =>
    readStorage<SavedInquiry[]>(INQUIRIES_STORAGE_KEY, []),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(SHORTLIST_STORAGE_KEY, JSON.stringify(shortlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [shortlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(savedInquiries));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedInquiries]);

  const handleLoadProgress = useCallback((loaded: number, total: number) => {
    setLoadedCount(loaded);
    setTotalCount(total);
  }, []);

  const handleReady = useCallback(() => {
    setIsReady(true);
    // Let loader fade out slightly before HUD rises into place
    window.setTimeout(() => {
      setHudVisible(true);
    }, 260);
  }, []);

  const handleFrame = useCallback((snapshot: DiveSnapshot) => {
    // Smoothly glide displayed altitude directly on DOM nodes (zero React overhead at 120fps)
    const targetH = snapshot.heightMeters;
    const prevH = displayedHeightRef.current;
    const nextH = prevH + (targetH - prevH) * 0.16;
    displayedHeightRef.current = nextH;

    if (heightNumberRef.current) {
      heightNumberRef.current.textContent = String(Math.round(nextH));
    }
    if (rulerDotRef.current) {
      const clampedPct = Math.max(0, Math.min(100, (nextH / 240) * 100));
      rulerDotRef.current.style.bottom = `${clampedPct.toFixed(2)}%`;
    }

    // Update React state strictly when discrete indices change
    const prev = discreteRef.current;
    if (prev.currentSceneIndex !== snapshot.currentSceneIndex) {
      prev.currentSceneIndex = snapshot.currentSceneIndex;
      setCurrentSceneIndex(snapshot.currentSceneIndex);
    }
    if (prev.nextSceneIndex !== snapshot.nextSceneIndex) {
      prev.nextSceneIndex = snapshot.nextSceneIndex;
      setNextSceneIndex(snapshot.nextSceneIndex);
    }
    if (prev.chapterId !== snapshot.chapterId) {
      prev.chapterId = snapshot.chapterId;
      setChapterId(snapshot.chapterId);
    }
    if (prev.isPaused !== snapshot.isPaused) {
      prev.isPaused = snapshot.isPaused;
      setIsPaused(snapshot.isPaused);
    }
  }, []);

  const handleFirstInteract = useCallback(() => {
    setHasInteracted(true);
  }, []);

  const handlePushNext = useCallback(() => {
    engineRef.current?.pushNextCard();
  }, []);

  const handleTogglePause = useCallback(() => {
    engineRef.current?.togglePause();
  }, []);

  const handleJumpToScene = useCallback((sceneIndex: number) => {
    engineRef.current?.glideToScene(sceneIndex);
  }, []);

  const handleOpenModal = useCallback((modal: ActiveModalType, residenceId?: string) => {
    setModalResidenceId(residenceId ?? null);
    if (modal !== 'inquiry') {
      setInquiryPlanNote('');
    }
    setActiveModal(modal);
  }, []);

  const handleToggleShortlist = useCallback((id: string) => {
    setShortlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  const handleSubmitInquiry = useCallback((record: SavedInquiry) => {
    setSavedInquiries((prev) => [record, ...prev]);
  }, []);

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#0d1420] text-white">
      {/* Full-viewport single-pass WebGL 2 endless dive canvas */}
      <DiveCanvas
        inputLocked={activeModal !== null}
        onLoadProgress={handleLoadProgress}
        onReady={handleReady}
        onFrame={handleFrame}
        onFirstInteract={handleFirstInteract}
        engineRef={engineRef}
      />

      {/* Quiet Editorial Arabic HUD over the canvas */}
      <HudOverlay
        visible={hudVisible}
        currentSceneIndex={currentSceneIndex}
        nextSceneIndex={nextSceneIndex}
        chapterId={chapterId}
        hasInteracted={hasInteracted}
        isPaused={isPaused}
        shortlistCount={shortlistIds.length}
        heightNumberRef={heightNumberRef}
        rulerDotRef={rulerDotRef}
        onPushNext={handlePushNext}
        onTogglePause={handleTogglePause}
        onOpenModal={handleOpenModal}
      />

      {/* Full-screen initial loader */}
      <Loader loaded={loadedCount} total={totalCount} isReady={isReady} />

      {/* Mobile Navigation Sheet (< 760px) */}
      {activeModal === 'mobile-menu' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="القائمة الرئيسية"
          className="fixed inset-0 z-40 flex flex-col justify-between bg-[#0c121e]/96 p-6 text-white backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="font-ruqaa text-[32px] leading-none">أيريس</div>
              <div className="mt-1 text-[11px] text-white/60">مساكن برج خليفة السماوية</div>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="إغلاق القائمة"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-6 py-8">
            <button
              type="button"
              onClick={() => handleOpenModal('residences')}
              className="font-ruqaa text-right text-[30px] text-white transition hover:text-amber-200"
            >
              اكتشف شقتك بالدولار
            </button>
            <button
              type="button"
              onClick={() => handleOpenModal('chapters')}
              className="font-ruqaa text-right text-[30px] text-white transition hover:text-amber-200"
            >
              المجموعة السكنية (33 مشهداً)
            </button>
            <button
              type="button"
              onClick={() => handleOpenModal('calculator')}
              className="font-ruqaa text-right text-[30px] text-white transition hover:text-amber-200"
            >
              حاسبة التملك والمفضلة ({shortlistIds.length})
            </button>
            <button
              type="button"
              onClick={() => handleOpenModal('inquiry')}
              className="font-ruqaa text-right text-[30px] text-amber-200"
            >
              تواصل للحجز والشراء
            </button>
          </nav>

          <p className="border-t border-white/10 pt-4 text-[12px] text-white/50">
            برج خليفة · وسط مدينة دبي · أسعار رسمية بالدولار الأمريكي (USD)
          </p>
        </div>
      )}

      {/* Burj Khalifa USD Residences Catalog & Dossier Drawer */}
      <ResidencesDrawer
        open={activeModal === 'residences'}
        initialResidenceId={modalResidenceId}
        shortlistIds={shortlistIds}
        onToggleShortlist={handleToggleShortlist}
        onClose={() => setActiveModal(null)}
        onJumpToScene={handleJumpToScene}
        onOpenInquiry={(id) => {
          setModalResidenceId(id);
          setInquiryPlanNote('');
          setActiveModal('inquiry');
        }}
        onOpenCalculator={(id) => {
          setModalResidenceId(id);
          setActiveModal('calculator');
        }}
      />

      {/* 4 Chapters & 33-Scene Interactive Ring Map */}
      <ChaptersModal
        open={activeModal === 'chapters'}
        currentSceneIndex={currentSceneIndex}
        onClose={() => setActiveModal(null)}
        onJumpToScene={handleJumpToScene}
        onOpenResidence={(id) => {
          setModalResidenceId(id);
          setActiveModal('residences');
        }}
      />

      {/* USD Payment Plan & ROI Calculator + Shortlist */}
      <CalculatorModal
        open={activeModal === 'calculator'}
        initialResidenceId={modalResidenceId}
        shortlistIds={shortlistIds}
        onToggleShortlist={handleToggleShortlist}
        onClose={() => setActiveModal(null)}
        onOpenInquiry={(id, planSummary) => {
          setModalResidenceId(id);
          setInquiryPlanNote(planSummary);
          setActiveModal('inquiry');
        }}
        onOpenResidence={(id) => {
          setModalResidenceId(id);
          setActiveModal('residences');
        }}
      />

      {/* VIP Sales & Direct USD Purchase Inquiry Desk */}
      <InquiryModal
        open={activeModal === 'inquiry'}
        initialResidenceId={modalResidenceId}
        initialPlanNote={inquiryPlanNote}
        savedInquiries={savedInquiries}
        onSubmitInquiry={handleSubmitInquiry}
        onClose={() => setActiveModal(null)}
      />
    </main>
  );
}
