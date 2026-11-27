import { ArrowUpLeft, Menu, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatUsd, getResidenceById } from '../data/residences';
import { buildSceneUrl, CHAPTERS, SCENES } from '../data/scenes';

export type ActiveModalType =
  | null
  | 'residences'
  | 'chapters'
  | 'calculator'
  | 'inquiry'
  | 'mobile-menu';

interface HudOverlayProps {
  visible: boolean;
  currentSceneIndex: number;
  nextSceneIndex: number;
  chapterId: number;
  hasInteracted: boolean;
  isPaused: boolean;
  shortlistCount: number;
  heightNumberRef: React.RefObject<HTMLSpanElement | null>;
  rulerDotRef: React.RefObject<HTMLDivElement | null>;
  onPushNext: () => void;
  onTogglePause: () => void;
  onOpenModal: (modal: ActiveModalType, residenceId?: string) => void;
}

const RULER_TICKS = Array.from({ length: 25 }, (_, i) => i * 10); // 0..240m step 10

export function HudOverlay({
  visible,
  currentSceneIndex,
  nextSceneIndex,
  chapterId,
  hasInteracted,
  isPaused,
  shortlistCount,
  heightNumberRef,
  rulerDotRef,
  onPushNext,
  onTogglePause,
  onOpenModal,
}: HudOverlayProps) {
  // Animated chapter headline state (only changes when chapterId changes)
  const [shownChapterId, setShownChapterId] = useState(chapterId);
  const [headlinePhase, setHeadlinePhase] = useState<'active' | 'exit' | 'enter'>('active');
  const headlineTimers = useRef<number[]>([]);

  useEffect(() => {
    if (chapterId === shownChapterId) return;

    headlineTimers.current.forEach((id) => window.clearTimeout(id));
    headlineTimers.current = [];

    setHeadlinePhase('exit');

    const tSwap = window.setTimeout(() => {
      setShownChapterId(chapterId);
      setHeadlinePhase('enter');
      const tEnter = window.setTimeout(() => {
        setHeadlinePhase('active');
      }, 36);
      headlineTimers.current.push(tEnter);
    }, 820);

    headlineTimers.current.push(tSwap);

    return () => {
      headlineTimers.current.forEach((id) => window.clearTimeout(id));
      headlineTimers.current = [];
    };
  }, [chapterId, shownChapterId]);

  // Quick fade when Next Card content changes
  const [displayedNextIdx, setDisplayedNextIdx] = useState(nextSceneIndex);
  const [cardFading, setCardFading] = useState(false);

  useEffect(() => {
    if (nextSceneIndex === displayedNextIdx) return;
    setCardFading(true);
    const t = window.setTimeout(() => {
      setDisplayedNextIdx(nextSceneIndex);
      setCardFading(false);
    }, 150);
    return () => window.clearTimeout(t);
  }, [nextSceneIndex, displayedNextIdx]);

  const chapter = CHAPTERS[shownChapterId] ?? CHAPTERS[0];
  const nextScene = SCENES[displayedNextIdx] ?? SCENES[0];
  const currentScene = SCENES[currentSceneIndex] ?? SCENES[0];
  const linkedResidence = getResidenceById(currentScene.linkedResidenceId);

  const lineClass =
    headlinePhase === 'exit'
      ? 'headline-line-exit'
      : headlinePhase === 'enter'
        ? 'headline-line-enter'
        : 'headline-line-active';

  return (
    <div className="pointer-events-none fixed inset-0 z-10 select-none">
      {/* Top & bottom legibility scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[24vh]"
        style={{
          background: 'linear-gradient(to bottom, rgba(8,14,26,0.42), rgba(8,14,26,0))',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-[44vh]"
        style={{
          background: 'linear-gradient(to top, rgba(6,10,20,0.6), rgba(6,10,20,0))',
        }}
      />

      {/* Top Navigation */}
      <header
        style={{ transitionDelay: visible ? '150ms' : '0ms' }}
        className={`hud-reveal ${visible ? 'hud-visible' : ''} pointer-events-auto fixed inset-x-0 top-0 flex items-center justify-between px-[6.5vw] pt-[30px] max-[760px]:px-5 max-[760px]:pt-6`}
      >
        {/* Right-side links (RTL start) */}
        <nav
          aria-label="التنقل الرئيسي يمين"
          className="flex items-center gap-[clamp(18px,3vw,52px)] text-[14px] font-medium text-white max-[760px]:hidden"
        >
          <button
            type="button"
            onClick={() => onOpenModal('residences')}
            className="nav-editorial-link cursor-pointer text-white/95 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
          >
            اكتشف شقتك
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('inquiry')}
            className="nav-editorial-link cursor-pointer text-white/95 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
          >
            تواصل للحجز
          </button>
        </nav>

        {/* Mobile Menu Trigger (< 760px only) */}
        <button
          type="button"
          onClick={() => onOpenModal('mobile-menu')}
          aria-label="فتح قائمة شقق برج خليفة"
          className="hidden h-10 w-10 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/45 max-[760px]:inline-flex"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Centered Arabic Ruq'ah Wordmark */}
        <button
          type="button"
          onClick={() => onOpenModal('residences')}
          className="group flex cursor-pointer flex-col items-center text-center focus-visible:outline-none"
        >
          <span className="font-ruqaa text-[clamp(32px,3.3vw,48px)] leading-none text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.28)]">
            أيريس
          </span>
          <span className="mt-1.5 text-[10px] font-semibold tracking-[0.14em] text-white/90">
            مساكن برج خليفة السماوية
          </span>
        </button>

        {/* Left-side links (RTL end) */}
        <nav
          aria-label="التنقل الرئيسي يسار"
          className="flex items-center gap-[clamp(18px,3vw,52px)] text-[14px] font-medium text-white max-[760px]:hidden"
        >
          <button
            type="button"
            onClick={() => onOpenModal('chapters')}
            className="nav-editorial-link cursor-pointer text-white/95 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
          >
            المجموعة السكنية
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('calculator')}
            className="nav-editorial-link cursor-pointer text-white/95 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
          >
            <span>حاسبة التملك</span>
            {shortlistCount > 0 && (
              <span className="mr-1.5 text-[11px] font-semibold text-amber-200 tabular-nums-clean">
                ({shortlistCount})
              </span>
            )}
          </button>
        </nav>

        {/* Mobile quick residences action (< 760px only) */}
        <button
          type="button"
          onClick={() => onOpenModal('residences')}
          className="hidden h-10 items-center justify-center rounded-full bg-white/95 px-3.5 text-[12px] font-semibold text-[#121418] shadow-md max-[760px]:inline-flex"
        >
          الشقق ($)
        </button>
      </header>

      {/* Height Ruler — Left edge in RTL (hidden below 760px) */}
      <aside
        aria-label="مقياس الارتفاع عن سطح البحر"
        style={{ transitionDelay: visible ? '550ms' : '0ms' }}
        className={`hud-reveal ${visible ? 'hud-visible' : ''} pointer-events-none fixed left-[2.1vw] top-[18vh] bottom-[30vh] w-[58px] max-[760px]:hidden`}
      >
        <div className="relative h-full w-full">
          {/* 1px vertical line at 55% opacity */}
          <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-white/55" />

          {/* Ticks every 10m from 0 to 240m */}
          {RULER_TICKS.map((m) => {
            const pctFromBottom = (m / 240) * 100;
            const isMajor = m % 60 === 0;
            return (
              <div
                key={m}
                style={{ bottom: `${pctFromBottom}%` }}
                className="absolute left-0 flex -translate-y-1/2 items-center"
              >
                <div
                  className={`h-[1px] ${
                    isMajor ? 'w-[13px] bg-white/85' : 'w-[6px] bg-white/40'
                  }`}
                />
                {isMajor && (
                  <span className="mr-0 ml-2.5 text-[10px] font-medium text-white/75 tabular-nums-clean whitespace-nowrap">
                    {m} م
                  </span>
                )}
              </div>
            );
          })}

          {/* 11px white glowing dot riding the vertical line */}
          <div
            ref={rulerDotRef}
            style={{
              bottom: '88%',
              boxShadow: '0 0 14px 3px rgba(255, 226, 170, 0.78)',
            }}
            className="absolute -left-[5px] h-[11px] w-[11px] translate-y-1/2 rounded-full bg-white will-change-[bottom]"
          />
        </div>
      </aside>

      {/* Chapter Label & Two-Line Ruq'ah Headline — Bottom Right (RTL primary corner) */}
      <section
        aria-live="polite"
        style={{ transitionDelay: visible ? '280ms' : '0ms' }}
        className={`hud-reveal ${visible ? 'hud-visible' : ''} pointer-events-none fixed right-[4.2vw] bottom-[clamp(26px,5.4vh,56px)] max-w-[54vw] max-[760px]:right-5 max-[760px]:bottom-[150px] max-[760px]:max-w-[90vw]`}
      >
        {/* Hairline + Chapter label */}
        <div
          className={`flex items-center gap-3 transition-opacity duration-500 ${
            headlinePhase === 'active' ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span className="h-[1px] w-[28px] bg-white/80" />
          <span className="text-[12px] font-semibold tracking-[0.08em] text-white/90">
            {chapter.label}
          </span>
        </div>

        {/* Two-line Ruq'ah Calligraphy Headline */}
        <h2
          style={{ textShadow: '0 2px 30px rgba(0,0,0,0.28)' }}
          className="font-ruqaa mt-[14px] text-[clamp(42px,5.8vw,96px)] font-bold leading-[1.15] text-white max-[760px]:text-[11.5vw]"
        >
          <span className="block overflow-hidden py-1">
            <span className={`headline-line-inner ${lineClass}`}>{chapter.headline[0]}</span>
          </span>
          <span className="block overflow-hidden py-1">
            <span
              style={{
                transitionDelay: headlinePhase === 'enter' ? '0ms' : '60ms',
              }}
              className={`headline-line-inner ${lineClass}`}
            >
              {chapter.headline[1]}
            </span>
          </span>
        </h2>

        {/* Discreet Live Burj Khalifa USD Residence Link (Zero-pill clean editorial typography) */}
        <div className="pointer-events-auto mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-white/90 max-[760px]:mt-2.5 max-[760px]:text-[12px]">
          <button
            type="button"
            onClick={() => onOpenModal('residences', linkedResidence.id)}
            className="group inline-flex cursor-pointer items-center gap-2 text-right transition-colors hover:text-amber-200 focus-visible:outline-none focus-visible:underline"
          >
            <span className="font-semibold text-white">{linkedResidence.nameAr}</span>
            <span aria-hidden="true" className="text-white/45">
              ·
            </span>
            <span className="font-semibold text-amber-200 tabular-nums-clean" dir="ltr">
              {formatUsd(linkedResidence.priceUsd)}
            </span>
            <span aria-hidden="true" className="text-white/45">
              ·
            </span>
            <span className="underline decoration-white/45 underline-offset-4 transition-colors group-hover:decoration-amber-200">
              معاينة وشراء
            </span>
            <ArrowUpLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? 'استئناف الحركة التلقائية' : 'إيقاف الحركة التلقائية مؤقتاً'}
            title={isPaused ? 'استئناف الجولة (مسافة)' : 'إيقاف مؤقت (مسافة)'}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white max-[760px]:hidden"
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
        </div>
      </section>

      {/* Two White Cards — Bottom Left in RTL */}
      <div
        style={{ transitionDelay: visible ? '420ms' : '0ms' }}
        className={`hud-reveal ${visible ? 'hud-visible' : ''} pointer-events-auto fixed left-[4.2vw] bottom-[clamp(26px,5.4vh,56px)] flex items-stretch gap-4 max-[760px]:inset-x-5 max-[760px]:bottom-5 max-[760px]:gap-[10px]`}
      >
        {/* Card 1: Next Scene Card (click pushes +1.5) */}
        <button
          type="button"
          onClick={onPushNext}
          className="group relative flex min-w-[285px] max-w-[340px] cursor-pointer items-center gap-3.5 rounded-[20px] bg-white p-3 text-right text-[#121418] shadow-[0_20px_50px_-18px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white max-[760px]:min-w-0 max-[760px]:flex-1 max-[760px]:gap-2.5 max-[760px]:p-2.5"
        >
          {/* 96x74 Thumbnail (64x52 on small screens) */}
          <div className="relative h-[74px] w-[96px] shrink-0 overflow-hidden rounded-[13px] bg-[#0d1420] max-[760px]:h-[52px] max-[760px]:w-[64px] max-[760px]:rounded-[10px]">
            <img
              src={buildSceneUrl(nextScene.index, 512)}
              alt={nextScene.titleAr}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          {/* Text block */}
          <div
            className={`min-w-0 flex-1 pl-6 transition-opacity duration-150 max-[760px]:pl-0 ${
              cardFading ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <div className="text-[10px] font-semibold tracking-[0.06em] text-[#9aa1ad]">
              المشهد التالي
            </div>
            <div className="font-ruqaa mt-0.5 truncate text-[17px] font-bold leading-snug text-[#121418] max-[760px]:text-[15px]">
              {nextScene.titleAr}
            </div>
            <div className="mt-0.5 truncate text-[11px] text-[#6b7280]">
              {nextScene.subtitleAr}
            </div>
          </div>

          {/* 24px black round arrow button top-left (hidden < 760px) */}
          <span
            aria-hidden="true"
            className="absolute top-3 left-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#121418] text-white transition-transform duration-300 group-hover:-translate-x-[3px] max-[760px]:hidden"
          >
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </span>
        </button>

        {/* Card 2: Altitude Card */}
        <div className="flex min-w-[132px] flex-col justify-center rounded-[20px] bg-white px-5 py-3 text-right text-[#121418] shadow-[0_20px_50px_-18px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-out hover:-translate-y-1 max-[760px]:min-w-[106px] max-[760px]:px-3.5 max-[760px]:py-2.5">
          <div className="flex items-baseline gap-1 text-[#121418]">
            <span
              ref={heightNumberRef}
              className="text-[34px] font-semibold leading-none tracking-tight tabular-nums-clean max-[760px]:text-[26px]"
            >
              212
            </span>
            <span className="text-[14px] font-medium text-[#6b7280]">م</span>
          </div>
          <div className="mt-1.5 text-[11.5px] font-medium text-[#8b93a1] whitespace-nowrap max-[760px]:text-[10.5px]">
            فوق سطح البحر
          </div>
        </div>
      </div>

      {/* Scroll Hint — Bottom Center (hidden below 980px, fades away on first interaction) */}
      <div
        style={{ transitionDelay: visible && !hasInteracted ? '600ms' : '0ms' }}
        className={`pointer-events-none fixed bottom-[clamp(26px,4.5vh,48px)] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2.5 transition-opacity duration-700 max-[980px]:hidden ${
          visible && !hasInteracted ? 'opacity-90' : 'opacity-0'
        }`}
      >
        <div className="flex h-[32px] w-[20px] justify-center rounded-full border border-white/75 pt-[6px]">
          <span className="animate-scroll-dot h-[4px] w-[4px] rounded-full bg-white" />
        </div>
        <span className="text-[11px] font-semibold tracking-[0.08em] text-white/90 whitespace-nowrap">
          مرّر للغوص في الشقق
        </span>
      </div>
    </div>
  );
}
