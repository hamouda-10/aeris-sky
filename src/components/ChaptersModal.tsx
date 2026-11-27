import { Compass, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatUsd } from '../data/residences';
import { buildSceneUrl, CHAPTERS, SCENES } from '../data/scenes';

interface ChaptersModalProps {
  open: boolean;
  currentSceneIndex: number;
  onClose: () => void;
  onJumpToScene: (sceneIndex: number) => void;
  onOpenResidence: (residenceId: string) => void;
}

export function ChaptersModal({
  open,
  currentSceneIndex,
  onClose,
  onJumpToScene,
  onOpenResidence,
}: ChaptersModalProps) {
  const [activeChapterId, setActiveChapterId] = useState<number>(0);

  useEffect(() => {
    if (!open) return;
    const currentChapter = SCENES[currentSceneIndex]?.chapterId ?? 0;
    setActiveChapterId(currentChapter);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, currentSceneIndex, onClose]);

  if (!open) return null;

  const chapter = CHAPTERS[activeChapterId] ?? CHAPTERS[0];
  const chapterScenes = SCENES.filter((s) => s.chapterId === activeChapterId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="المجموعة السكنية وخريطة الجولة الحلقية"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#060a14]/75 p-4 backdrop-blur-md sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-[1040px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0c121e]/96 text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-8">
          <div>
            <h2 className="font-ruqaa text-[28px] font-bold leading-none text-white sm:text-[34px]">
              المجموعة السكنية وخريطة المشاهد الـ 33
            </h2>
            <p className="mt-1.5 text-[12.5px] text-white/60">
              انتقل فوراً إلى أي طابق أو قاعة داخل الحلقة البصرية المتصلة في برج خليفة ومساكن أيريس
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الخريطة"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 4 Chapters Selector */}
        <div className="grid grid-cols-2 gap-2 border-b border-white/10 px-6 py-4 sm:grid-cols-4 sm:px-8">
          {CHAPTERS.map((ch) => {
            const isActive = ch.id === activeChapterId;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChapterId(ch.id)}
                className={`cursor-pointer rounded-xl border px-4 py-3 text-right transition ${
                  isActive
                    ? 'border-amber-200/70 bg-white/10 text-white'
                    : 'border-white/10 bg-white/[0.02] text-white/70 hover:border-white/25 hover:text-white'
                }`}
              >
                <div className="text-[11px] font-semibold text-amber-200/90">{ch.label}</div>
                <div className="font-ruqaa mt-1 text-[18px] leading-snug text-white">
                  {ch.headline[0]} {ch.headline[1]}
                </div>
                <div className="mt-1.5 text-[11px] text-white/55 tabular-nums-clean" dir="ltr">
                  تبدأ من {formatUsd(ch.startingUsd)}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Chapter Description + Scene Grid */}
        <div className="luxury-scroll flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <p className="max-w-2xl text-[13.5px] leading-relaxed text-white/75">
              {chapter.summary}
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onJumpToScene(chapter.startScene - 1);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[12.5px] font-semibold text-[#121418] transition hover:bg-amber-100"
            >
              <Compass className="h-4 w-4" />
              <span>ابدأ الغوص من هذا الفصل</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {chapterScenes.map((scene) => {
              const isCurrent = scene.index === currentSceneIndex;
              return (
                <div
                  key={scene.id}
                  className={`group flex flex-col overflow-hidden rounded-2xl border transition ${
                    isCurrent
                      ? 'border-amber-200 bg-white/[0.08]'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToScene(scene.index);
                    }}
                    className="relative aspect-square w-full cursor-pointer overflow-hidden bg-[#101826] text-right"
                  >
                    <img
                      src={buildSceneUrl(scene.index, 512)}
                      alt={scene.titleAr}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <div className="absolute top-2.5 right-2.5 text-[11px] font-semibold text-white/85 tabular-nums-clean">
                      #{scene.id}
                    </div>
                    <div className="absolute top-2.5 left-2.5 text-[11px] font-medium text-amber-200 tabular-nums-clean">
                      {scene.heightMeters} م
                    </div>
                    <div className="absolute right-3 bottom-3 left-3">
                      <div className="font-ruqaa text-[18px] leading-snug text-white">
                        {scene.titleAr}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-white/70">
                        {scene.subtitleAr}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center justify-between border-t border-white/10 px-3 py-2 text-[11.5px]">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onJumpToScene(scene.index);
                      }}
                      className="cursor-pointer font-medium text-white/80 hover:text-white"
                    >
                      {isCurrent ? 'المشهد الحالي' : 'انتقال للمشهد'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenResidence(scene.linkedResidenceId)}
                      className="cursor-pointer font-semibold text-amber-200 hover:underline"
                    >
                      الشقة ($)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
