import { Heart, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatUsd, getResidenceById, RESIDENCES } from '../data/residences';
import { buildSceneUrl } from '../data/scenes';

interface CalculatorModalProps {
  open: boolean;
  initialResidenceId?: string | null;
  shortlistIds: string[];
  onToggleShortlist: (id: string) => void;
  onClose: () => void;
  onOpenInquiry: (residenceId: string, planSummary: string) => void;
  onOpenResidence: (residenceId: string) => void;
}

type PlanMode = 'cash' | 'developer' | 'mortgage';

export function CalculatorModal({
  open,
  initialResidenceId,
  shortlistIds,
  onToggleShortlist,
  onClose,
  onOpenInquiry,
  onOpenResidence,
}: CalculatorModalProps) {
  const [activeTab, setActiveTab] = useState<'calculator' | 'shortlist'>('calculator');
  const [residenceId, setResidenceId] = useState<string>(
    initialResidenceId ?? RESIDENCES[0].id,
  );
  const [planMode, setPlanMode] = useState<PlanMode>('developer');
  const [downPaymentPct, setDownPaymentPct] = useState<number>(25);
  const [loanYears, setLoanYears] = useState<number>(15);
  const [interestRate, setInterestRate] = useState<number>(4.75);

  useEffect(() => {
    if (open) {
      if (initialResidenceId) {
        setResidenceId(initialResidenceId);
        setActiveTab('calculator');
      }
    }
  }, [open, initialResidenceId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const unit = useMemo(() => getResidenceById(residenceId), [residenceId]);

  const calc = useMemo(() => {
    const basePrice = unit.priceUsd;
    const cashDiscount = planMode === 'cash' ? basePrice * 0.04 : 0;
    const netPrice = basePrice - cashDiscount;
    const dldFee = netPrice * 0.04; // Dubai Land Department 4%
    const annualService = unit.areaSqm * unit.serviceChargeUsdPerSqm;
    const grossAnnualRent = netPrice * (unit.annualYieldPercent / 100);
    const netAnnualRent = grossAnnualRent - annualService;

    let downPaymentUsd = netPrice;
    let monthlyPaymentUsd = 0;
    let handoverPaymentUsd = 0;

    if (planMode === 'developer') {
      downPaymentUsd = netPrice * 0.2;
      const constructionPortion = netPrice * 0.4;
      monthlyPaymentUsd = constructionPortion / 24;
      handoverPaymentUsd = netPrice * 0.4;
    } else if (planMode === 'mortgage') {
      downPaymentUsd = netPrice * (downPaymentPct / 100);
      const principal = netPrice - downPaymentUsd;
      const r = interestRate / 100 / 12;
      const n = loanYears * 12;
      monthlyPaymentUsd =
        r > 0 ? (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1) : principal / n;
    }

    const planSummaryText =
      planMode === 'cash'
        ? `دفع نقدي فوري بالدولار (صافي ${formatUsd(netPrice)} بعد خصم 4%)`
        : planMode === 'developer'
          ? `خطة المطور 20/40/40 — دفعة أولى ${formatUsd(downPaymentUsd)} بدون فوائد`
          : `تمويل دولي بالدولار — دفعة أولى ${downPaymentPct}% لمدة ${loanYears} سنة (${formatUsd(monthlyPaymentUsd)} شهرياً)`;

    return {
      cashDiscount,
      netPrice,
      dldFee,
      annualService,
      netAnnualRent,
      downPaymentUsd,
      monthlyPaymentUsd,
      handoverPaymentUsd,
      planSummaryText,
    };
  }, [unit, planMode, downPaymentPct, loanYears, interestRate]);

  const savedResidences = useMemo(
    () => RESIDENCES.filter((r) => shortlistIds.includes(r.id)),
    [shortlistIds],
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="حاسبة التملك بالدولار والوحدات المحفوظة"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#060a14]/75 p-4 backdrop-blur-md sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-[960px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0c121e]/96 text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-8">
          <div>
            <h2 className="font-ruqaa text-[28px] font-bold leading-none text-white sm:text-[32px]">
              حاسبة التملك والاستثمار بالدولار
            </h2>
            <p className="mt-1.5 text-[12.5px] text-white/60">
              تقدير فوري لخطط الدفع بالدولار الأمريكي والعائد الإيجاري في برج خليفة
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الحاسبة"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-2 border-b border-white/10 px-6 py-3.5 sm:px-8">
          <div className="inline-flex rounded-xl bg-white/[0.05] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('calculator')}
              className={`cursor-pointer rounded-lg px-4 py-2 text-[13px] font-medium transition ${
                activeTab === 'calculator'
                  ? 'bg-white text-[#121418]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              حاسبة التملك بالدولار ($)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('shortlist')}
              className={`cursor-pointer rounded-lg px-4 py-2 text-[13px] font-medium transition ${
                activeTab === 'shortlist'
                  ? 'bg-white text-[#121418]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              الوحدات المحفوظة ({savedResidences.length})
            </button>
          </div>
        </div>

        <div className="luxury-scroll flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          {activeTab === 'calculator' ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Controls */}
              <div className="space-y-6 lg:col-span-6">
                <div>
                  <label
                    htmlFor="calc-unit-select"
                    className="block text-[13px] font-medium text-white/80"
                  >
                    اختر المسكن في برج خليفة
                  </label>
                  <select
                    id="calc-unit-select"
                    value={residenceId}
                    onChange={(e) => setResidenceId(e.target.value)}
                    className="mt-2 w-full cursor-pointer rounded-xl border border-white/15 bg-[#121a2a] px-4 py-3 text-[13.5px] text-white focus:border-amber-200 focus:outline-none"
                  >
                    {RESIDENCES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nameAr} — {formatUsd(r.priceUsd)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Plan Mode Buttons */}
                <div>
                  <span className="block text-[13px] font-medium text-white/80">
                    طريقة السداد المفضلة
                  </span>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {[
                      { id: 'cash' as const, label: 'نقدي (خصم 4%)' },
                      { id: 'developer' as const, label: 'خطة المطور 20/40/40' },
                      { id: 'mortgage' as const, label: 'تمويل دولي ($)' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPlanMode(opt.id)}
                        className={`cursor-pointer rounded-xl border px-3 py-2.5 text-[12.5px] font-medium transition ${
                          planMode === opt.id
                            ? 'border-amber-200 bg-amber-200/15 text-amber-200'
                            : 'border-white/15 bg-white/[0.03] text-white/75 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {planMode === 'mortgage' && (
                  <div className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                    <div>
                      <div className="flex justify-between text-[13px]">
                        <span className="text-white/75">نسبة الدفعة الأولى</span>
                        <span className="font-semibold text-amber-200 tabular-nums-clean">
                          {downPaymentPct}% ({formatUsd(calc.downPaymentUsd)})
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={60}
                        step={5}
                        value={downPaymentPct}
                        onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                        className="mt-2.5 w-full accent-amber-200"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[13px]">
                        <span className="text-white/75">مدة التمويل</span>
                        <span className="font-semibold text-white tabular-nums-clean">
                          {loanYears} سنة
                        </span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={25}
                        step={1}
                        value={loanYears}
                        onChange={(e) => setLoanYears(Number(e.target.value))}
                        className="mt-2.5 w-full accent-amber-200"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[13px]">
                        <span className="text-white/75">معدل الفائدة السنوي (USD)</span>
                        <span className="font-semibold text-white tabular-nums-clean">
                          {interestRate.toFixed(2)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={4.0}
                        max={7.5}
                        step={0.25}
                        value={interestRate}
                        onChange={(e) => setInterestRate(Number(e.target.value))}
                        className="mt-2.5 w-full accent-amber-200"
                      />
                    </div>
                  </div>
                )}

                {/* Selected Unit Mini Card */}
                <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                  <img
                    src={buildSceneUrl(unit.targetSceneIndex, 512)}
                    alt={unit.nameAr}
                    referrerPolicy="no-referrer"
                    className="h-16 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-ruqaa truncate text-[19px] text-white">{unit.nameAr}</div>
                    <div className="mt-0.5 text-[12px] text-white/60">
                      {unit.floorLabelAr} · {unit.areaSqm.toLocaleString('en-US')} م²
                    </div>
                  </div>
                </div>
              </div>

              {/* Results Summary */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                  <div className="text-[12px] text-white/60">القيمة الصافية للتملك بالدولار</div>
                  <div
                    dir="ltr"
                    className="mt-1.5 text-right text-[34px] font-bold text-amber-200 tabular-nums-clean"
                  >
                    {formatUsd(calc.netPrice)}
                  </div>
                  {calc.cashDiscount > 0 && (
                    <div className="mt-1 text-[12.5px] text-emerald-300 tabular-nums-clean">
                      توفير فوري بقيمة {formatUsd(calc.cashDiscount)} عند السداد النقدي
                    </div>
                  )}

                  <dl className="mt-5 divide-y divide-white/10 border-t border-b border-white/10 text-[13px]">
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-white/65">الدفعة الأولى المستحقة</dt>
                      <dd dir="ltr" className="font-semibold text-white tabular-nums-clean">
                        {formatUsd(calc.downPaymentUsd)}
                      </dd>
                    </div>

                    {planMode !== 'cash' && (
                      <div className="flex items-center justify-between py-3">
                        <dt className="text-white/65">
                          {planMode === 'developer'
                            ? 'القسط الشهري (24 شهراً بدون فوائد)'
                            : 'القسط الشهري التقديري'}
                        </dt>
                        <dd dir="ltr" className="font-semibold text-amber-200 tabular-nums-clean">
                          {formatUsd(calc.monthlyPaymentUsd)} / mo
                        </dd>
                      </div>
                    )}

                    {planMode === 'developer' && (
                      <div className="flex items-center justify-between py-3">
                        <dt className="text-white/65">دفعة الاستلام (40%)</dt>
                        <dd dir="ltr" className="font-semibold text-white tabular-nums-clean">
                          {formatUsd(calc.handoverPaymentUsd)}
                        </dd>
                      </div>
                    )}

                    <div className="flex items-center justify-between py-3">
                      <dt className="text-white/65">رسوم دائرة الأراضي والأملاك (4%)</dt>
                      <dd dir="ltr" className="font-medium text-white/90 tabular-nums-clean">
                        {formatUsd(calc.dldFee)}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between py-3">
                      <dt className="text-white/65">صافي الدخل الإيجاري السنوي المتوقع</dt>
                      <dd dir="ltr" className="font-semibold text-emerald-300 tabular-nums-clean">
                        {formatUsd(calc.netAnnualRent)} / yr
                      </dd>
                    </div>

                    <div className="flex items-center justify-between py-3">
                      <dt className="text-white/65">أهلية الإقامة الذهبية (10 سنوات)</dt>
                      <dd className="font-semibold text-white">مؤهل تلقائياً</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() => onOpenInquiry(unit.id, calc.planSummaryText)}
                    className="mt-6 w-full cursor-pointer rounded-xl bg-white px-5 py-3.5 text-[14px] font-semibold text-[#121418] transition hover:bg-amber-100"
                  >
                    اعتماد هذه الخطة وطلب عرض شراء رسمي
                  </button>
                </div>
              </div>
            </div>
          ) : savedResidences.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Heart className="h-9 w-9 text-white/25" />
              <h3 className="font-ruqaa mt-4 text-[24px] text-white">قائمتك المفضلة فارغة حالياً</h3>
              <p className="mt-2 max-w-md text-[13px] text-white/60">
                يمكنك حفظ شقق برج خليفة التي تثير اهتمامك أثناء تصفح المجموعة لمقارنة أسعارها بالدولار
                وطلب معاينة مجمعة لها.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenResidence(RESIDENCES[0].id);
                }}
                className="mt-6 cursor-pointer rounded-xl bg-white px-5 py-2.5 text-[13px] font-semibold text-[#121418] transition hover:bg-amber-100"
              >
                استعراض شقق برج خليفة
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {savedResidences.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <img
                    src={buildSceneUrl(item.targetSceneIndex, 512)}
                    alt={item.nameAr}
                    referrerPolicy="no-referrer"
                    className="h-20 w-24 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-ruqaa truncate text-[20px] text-white">{item.nameAr}</div>
                    <div
                      dir="ltr"
                      className="mt-0.5 text-right text-[16px] font-bold text-amber-200 tabular-nums-clean"
                    >
                      {formatUsd(item.priceUsd)}
                    </div>
                    <div className="mt-1 text-[11.5px] text-white/60">
                      {item.bedrooms} غرف · {item.areaSqm.toLocaleString('en-US')} م²
                    </div>
                    <div className="mt-2.5 flex items-center gap-3 text-[12px]">
                      <button
                        type="button"
                        onClick={() => onOpenResidence(item.id)}
                        className="cursor-pointer font-semibold text-white underline underline-offset-4 hover:text-amber-200"
                      >
                        عرض التفاصيل
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenInquiry(item.id, item.paymentPlanSummaryAr)}
                        className="cursor-pointer text-amber-200 hover:underline"
                      >
                        حجز فوري
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleShortlist(item.id)}
                        aria-label="حذف من المفضلة"
                        className="mr-auto cursor-pointer text-white/45 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
