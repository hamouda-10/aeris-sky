import {
  ArrowRight,
  Calculator,
  Check,
  Compass,
  Eye,
  Heart,
  MapPin,
  Maximize2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  formatUsd,
  Residence,
  ResidenceCategory,
  RESIDENCES,
} from '../data/residences';
import { buildSceneUrl, SCENES } from '../data/scenes';

interface ResidencesDrawerProps {
  open: boolean;
  initialResidenceId?: string | null;
  shortlistIds: string[];
  onToggleShortlist: (id: string) => void;
  onClose: () => void;
  onJumpToScene: (sceneIndex: number) => void;
  onOpenInquiry: (residenceId: string) => void;
  onOpenCalculator: (residenceId: string) => void;
}

type CategoryFilter = 'all' | ResidenceCategory;
type SortMode = 'price-desc' | 'price-asc' | 'area-desc';

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'جميع المساكن (8)' },
  { id: 'penthouse', label: 'بنتهاوس سماوي' },
  { id: 'sky-suite', label: 'أجنحة برج خليفة' },
  { id: 'estate-water', label: 'القصور والواجهة المائية' },
];

export function ResidencesDrawer({
  open,
  initialResidenceId,
  shortlistIds,
  onToggleShortlist,
  onClose,
  onJumpToScene,
  onOpenInquiry,
  onOpenCalculator,
}: ResidencesDrawerProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [minBedrooms, setMinBedrooms] = useState<number>(0);
  const [sortMode, setSortMode] = useState<SortMode>('price-desc');
  const [selectedId, setSelectedId] = useState<string | null>(initialResidenceId ?? null);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);

  useEffect(() => {
    if (open) {
      setSelectedId(initialResidenceId ?? null);
      setActivePhotoIdx(0);
    }
  }, [open, initialResidenceId]);

  useEffect(() => {
    setActivePhotoIdx(0);
  }, [selectedId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filteredResidences = useMemo(() => {
    return RESIDENCES.filter((r) => {
      if (category !== 'all' && r.category !== category) return false;
      if (minBedrooms > 0 && r.bedrooms < minBedrooms) return false;
      return true;
    }).sort((a, b) => {
      if (sortMode === 'price-desc') return b.priceUsd - a.priceUsd;
      if (sortMode === 'price-asc') return a.priceUsd - b.priceUsd;
      return b.areaSqm - a.areaSqm;
    });
  }, [category, minBedrooms, sortMode]);

  const selectedResidence: Residence | null = useMemo(() => {
    if (!selectedId) return null;
    return RESIDENCES.find((r) => r.id === selectedId) ?? null;
  }, [selectedId]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مجموعة شقق برج خليفة الفاخرة للبيع بالدولار"
      className="fixed inset-0 z-40 flex justify-start bg-[#060a14]/70 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-full w-full max-w-[1080px] flex-col border-l border-white/10 bg-[#0c121e]/96 text-white shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-4">
            {selectedResidence && (
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-white/75 transition hover:text-white"
              >
                <ArrowRight className="h-4 w-4" />
                <span>العودة للقائمة</span>
              </button>
            )}
            <div>
              <h2 className="font-ruqaa text-[26px] font-bold leading-none text-white sm:text-[32px]">
                {selectedResidence ? selectedResidence.nameAr : 'شقق برج خليفة السماوية'}
              </h2>
              <p className="mt-1.5 text-[12px] text-white/60">
                {selectedResidence
                  ? `${selectedResidence.towerLocationAr} · ${selectedResidence.floorLabelAr}`
                  : 'مساكن حصرية مطابقة للجولة البصرية الحية — الأسعار بالدولار الأمريكي (USD)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        {selectedResidence ? (
          <div className="luxury-scroll flex-1 overflow-y-auto px-6 py-6 sm:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Gallery Column */}
              <div className="lg:col-span-7">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#111927]">
                  <img
                    src={buildSceneUrl(
                      selectedResidence.gallerySceneIndices[activePhotoIdx] ??
                        selectedResidence.targetSceneIndex,
                      1024,
                    )}
                    alt={selectedResidence.nameAr}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 via-black/35 to-transparent px-5 py-4">
                    <span className="text-[12px] text-white/85">
                      {
                        SCENES[
                          selectedResidence.gallerySceneIndices[activePhotoIdx] ??
                            selectedResidence.targetSceneIndex
                        ]?.titleAr
                      }
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const target =
                          selectedResidence.gallerySceneIndices[activePhotoIdx] ??
                          selectedResidence.targetSceneIndex;
                        onClose();
                        onJumpToScene(target);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-[12px] font-semibold text-[#121418] transition hover:bg-white"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>انتقل لهذا المشهد في الجولة</span>
                    </button>
                  </div>
                </div>

                {/* Thumbnails */}
                <div className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-5">
                  {selectedResidence.gallerySceneIndices.map((sceneIdx, idx) => (
                    <button
                      key={`${selectedResidence.id}-thumb-${sceneIdx}`}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      className={`group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-xl border transition ${
                        idx === activePhotoIdx
                          ? 'border-amber-200 ring-1 ring-amber-200/70'
                          : 'border-white/10 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={buildSceneUrl(sceneIdx, 512)}
                        alt={SCENES[sceneIdx]?.titleAr ?? ''}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>

                {/* Description & Architectural Highlights */}
                <div className="mt-7 border-t border-white/10 pt-6">
                  <h3 className="font-ruqaa text-[22px] text-white">التفاصيل المعمارية</h3>
                  <p className="mt-3 text-[14px] leading-[1.9] text-white/80">
                    {selectedResidence.descriptionAr}
                  </p>

                  <h4 className="mt-6 text-[13px] font-semibold text-white/90">
                    أبرز المزايا الحصرية
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {selectedResidence.highlightsAr.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[13.5px] text-white/80"
                      >
                        <Check className="mt-1 h-4 w-4 shrink-0 text-amber-200" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Price & Specifications Column */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[12px] text-white/55">
                        كود الوحدة {selectedResidence.code} · {selectedResidence.handoverAr}
                      </div>
                      <div
                        dir="ltr"
                        className="mt-2 text-right text-[34px] font-bold tracking-tight text-amber-200 tabular-nums-clean"
                      >
                        {formatUsd(selectedResidence.priceUsd)}
                      </div>
                      <div className="mt-1 text-[12px] text-white/60 tabular-nums-clean">
                        {formatUsd(selectedResidence.priceUsd / selectedResidence.areaSqm)} لكل متر
                        مربع · ملكية حرة 100%
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleShortlist(selectedResidence.id)}
                      aria-label={
                        shortlistIds.includes(selectedResidence.id)
                          ? 'إزالة من المفضلة'
                          : 'حفظ في المفضلة'
                      }
                      className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border transition ${
                        shortlistIds.includes(selectedResidence.id)
                          ? 'border-amber-200/70 bg-amber-200/15 text-amber-200'
                          : 'border-white/15 text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Heart
                        className="h-4.5 w-4.5"
                        fill={shortlistIds.includes(selectedResidence.id) ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  {/* Specs Table */}
                  <dl className="mt-6 divide-y divide-white/10 border-t border-b border-white/10 text-[13px]">
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-white/60">المساحة الإجمالية</dt>
                      <dd className="font-semibold text-white tabular-nums-clean">
                        {selectedResidence.areaSqm.toLocaleString('en-US')} م²
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-white/60">غرف النوم والحمامات</dt>
                      <dd className="font-semibold text-white tabular-nums-clean">
                        {selectedResidence.bedrooms} غرف · {selectedResidence.bathrooms} حمامات
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-white/60">الطابق والموقع</dt>
                      <dd className="font-medium text-white">{selectedResidence.floorLabelAr}</dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-white/60">الإطلالة</dt>
                      <dd className="text-left font-medium text-white">
                        {selectedResidence.orientationAr}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-white/60">العائد الإيجاري المتوقع</dt>
                      <dd className="font-semibold text-amber-200 tabular-nums-clean">
                        {selectedResidence.annualYieldPercent}% سنوياً بالدولار
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-white/60">الإقامة الذهبية (10 سنوات)</dt>
                      <dd className="font-semibold text-white">مشمولة للمالك والعائلة</dd>
                    </div>
                  </dl>

                  <div className="mt-5 text-[12.5px] leading-relaxed text-white/70">
                    <span className="font-semibold text-white">خطة الدفع: </span>
                    {selectedResidence.paymentPlanSummaryAr}
                  </div>

                  {/* Primary & Secondary CTAs */}
                  <div className="mt-6 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenInquiry(selectedResidence.id)}
                      className="w-full cursor-pointer rounded-xl bg-white px-5 py-3.5 text-[14px] font-semibold text-[#121418] transition hover:bg-amber-100"
                    >
                      طلب شراء أو حجز معاينة خاصة
                    </button>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenCalculator(selectedResidence.id)}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-3 text-[12.5px] font-medium text-white transition hover:bg-white/12"
                      >
                        <Calculator className="h-4 w-4 text-amber-200" />
                        <span>حاسبة التملك ($)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToScene(selectedResidence.targetSceneIndex);
                        }}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-3 text-[12.5px] font-medium text-white transition hover:bg-white/12"
                      >
                        <Compass className="h-4 w-4 text-amber-200" />
                        <span>معاينة بالجولة</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Filter & Sort Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4 sm:px-8">
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-white/[0.05] p-1">
                {CATEGORY_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategory(tab.id)}
                    className={`cursor-pointer rounded-lg px-3.5 py-2 text-[12.5px] font-medium whitespace-nowrap transition ${
                      category === tab.id
                        ? 'bg-white text-[#121418]'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="عدد غرف النوم"
                  value={minBedrooms}
                  onChange={(e) => setMinBedrooms(Number(e.target.value))}
                  className="cursor-pointer rounded-lg border border-white/15 bg-[#121a2a] px-3 py-2 text-[12.5px] text-white focus:border-amber-200 focus:outline-none"
                >
                  <option value={0}>جميع الغرف</option>
                  <option value={3}>3 غرف نوم فأكثر</option>
                  <option value={4}>4 غرف نوم فأكثر</option>
                  <option value={5}>5 غرف نوم فأكثر</option>
                </select>

                <select
                  aria-label="ترتيب الوحدات"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="cursor-pointer rounded-lg border border-white/15 bg-[#121a2a] px-3 py-2 text-[12.5px] text-white focus:border-amber-200 focus:outline-none"
                >
                  <option value="price-desc">السعر: الأعلى أولاً</option>
                  <option value="price-asc">السعر: الأقل أولاً</option>
                  <option value="area-desc">المساحة: الأكبر أولاً</option>
                </select>
              </div>
            </div>

            {/* Residences Grid */}
            <div className="luxury-scroll flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              {filteredResidences.length === 0 ? (
                <div className="py-16 text-center text-white/65">
                  <p className="text-[15px]">لا توجد وحدات تطابق معايير التصفية الحالية.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('all');
                      setMinBedrooms(0);
                    }}
                    className="mt-4 cursor-pointer text-[13px] text-amber-200 underline underline-offset-4"
                  >
                    إعادة عرض جميع المساكن
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {filteredResidences.map((unit) => {
                    const isSaved = shortlistIds.includes(unit.id);
                    return (
                      <article
                        key={unit.id}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:border-white/25 hover:bg-white/[0.055]"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#101826]">
                          <img
                            src={buildSceneUrl(unit.targetSceneIndex, 1024)}
                            alt={unit.nameAr}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c121e]/90 via-transparent to-black/25" />

                          <button
                            type="button"
                            onClick={() => onToggleShortlist(unit.id)}
                            aria-label={isSaved ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                            className={`absolute top-3.5 left-3.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full backdrop-blur-md transition ${
                              isSaved
                                ? 'bg-amber-200 text-[#121418]'
                                : 'bg-black/45 text-white hover:bg-black/70'
                            }`}
                          >
                            <Heart className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                          </button>

                          <div className="absolute right-4 bottom-3.5 left-4 flex items-end justify-between gap-2">
                            <span className="text-[11.5px] text-white/80">
                              {unit.categoryLabelAr} · {unit.handoverAr}
                            </span>
                            <span
                              dir="ltr"
                              className="text-[20px] font-bold text-amber-200 tabular-nums-clean drop-shadow"
                            >
                              {formatUsd(unit.priceUsd)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col p-5">
                          <h3 className="font-ruqaa text-[23px] font-bold leading-snug text-white">
                            {unit.nameAr}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-white/65">
                            {unit.subtitleAr}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-3.5 text-[12px] text-white/75 tabular-nums-clean">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-amber-200/80" />
                              {unit.floorLabelAr}
                            </span>
                            <span aria-hidden="true" className="text-white/30">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Maximize2 className="h-3.5 w-3.5 text-amber-200/80" />
                              {unit.areaSqm.toLocaleString('en-US')} م²
                            </span>
                            <span aria-hidden="true" className="text-white/30">
                              ·
                            </span>
                            <span>{unit.bedrooms} غرف نوم</span>
                          </div>

                          <div className="mt-5 flex items-center gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => setSelectedId(unit.id)}
                              className="flex-1 cursor-pointer rounded-xl bg-white px-4 py-2.5 text-[13px] font-semibold text-[#121418] transition hover:bg-amber-100"
                            >
                              التفاصيل والشراء
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onJumpToScene(unit.targetSceneIndex);
                              }}
                              className="cursor-pointer rounded-xl border border-white/15 px-3.5 py-2.5 text-[12.5px] font-medium text-white/90 transition hover:bg-white/10"
                            >
                              معاينة بالجولة
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
