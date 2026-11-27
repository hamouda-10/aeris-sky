import { CheckCircle2, Clock, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { formatUsd, getResidenceById, RESIDENCES } from '../data/residences';
import { buildSceneUrl } from '../data/scenes';

export interface SavedInquiry {
  reference: string;
  residenceId: string;
  residenceNameAr: string;
  priceUsd: number;
  requestType: string;
  fullName: string;
  email: string;
  phone: string;
  paymentMethod: string;
  notes: string;
  createdAt: string;
}

interface InquiryModalProps {
  open: boolean;
  initialResidenceId?: string | null;
  initialPlanNote?: string;
  savedInquiries: SavedInquiry[];
  onSubmitInquiry: (inquiry: SavedInquiry) => void;
  onClose: () => void;
}

const REQUEST_TYPES = [
  'طلب شراء مباشر بالدولار الأمريكي',
  'حجز معاينة خاصة في برج خليفة',
  'جولة فيديو حية للمستثمرين الدوليين',
];

const PAYMENT_METHODS = [
  'تحويل بنكي دولي بالدولار (USD Escrow)',
  'خطة المطور 20/40/40 بدون فوائد',
  'تمويل عقاري دولي بالدولار',
];

export function InquiryModal({
  open,
  initialResidenceId,
  initialPlanNote,
  savedInquiries,
  onSubmitInquiry,
  onClose,
}: InquiryModalProps) {
  const [residenceId, setResidenceId] = useState<string>(
    initialResidenceId ?? RESIDENCES[0].id,
  );
  const [requestType, setRequestType] = useState<string>(REQUEST_TYPES[0]);
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [notes, setNotes] = useState<string>(initialPlanNote ?? '');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [confirmed, setConfirmed] = useState<SavedInquiry | null>(null);

  useEffect(() => {
    if (open) {
      if (initialResidenceId) setResidenceId(initialResidenceId);
      if (initialPlanNote) setNotes(initialPlanNote);
      setErrorMsg('');
      setConfirmed(null);
    }
  }, [open, initialResidenceId, initialPlanNote]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const selectedUnit = getResidenceById(residenceId);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg('يرجى إدخال الاسم الكامل، البريد الإلكتروني، ورقم الهاتف أو الواتساب.');
      return;
    }

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const record: SavedInquiry = {
      reference: `AERIS-BK-${randomDigits}`,
      residenceId: selectedUnit.id,
      residenceNameAr: selectedUnit.nameAr,
      priceUsd: selectedUnit.priceUsd,
      requestType,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      paymentMethod,
      notes: notes.trim(),
      createdAt: new Date().toLocaleString('ar-AE', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    };

    onSubmitInquiry(record);
    setConfirmed(record);
    setErrorMsg('');
    setFullName('');
    setEmail('');
    setPhone('');
    setNotes('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مكتب المبيعات الخاصة والحجز في برج خليفة"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#060a14]/75 p-4 backdrop-blur-md sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-[820px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0c121e]/96 text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-8">
          <div>
            <h2 className="font-ruqaa text-[28px] font-bold leading-none text-white sm:text-[32px]">
              مكتب المبيعات الخاصة — برج خليفة
            </h2>
            <p className="mt-1.5 text-[12.5px] text-white/60">
              تواصل مباشر مع مستشار المبيعات السماوية لحجز وحدتك أو إتمام الشراء بالدولار الأمريكي
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الحجز"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="luxury-scroll flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          {confirmed ? (
            <div className="rounded-2xl border border-amber-200/35 bg-white/[0.04] p-7 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-amber-200" />
              <h3 className="font-ruqaa mt-4 text-[28px] text-white">
                تم تسجيل طلبك الموثّق بنجاح
              </h3>
              <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-white/75">
                سيتواصل معك مستشار مبيعات أيريس برج خليفة خلال ساعتين لتنسيق ملف التملك بالدولار أو
                المعاينة الخاصة.
              </p>

              <div className="mx-auto mt-6 max-w-md divide-y divide-white/10 rounded-xl border border-white/10 bg-black/25 px-5 py-2 text-right text-[13px]">
                <div className="flex justify-between py-2.5">
                  <span className="text-white/60">رقم المرجع</span>
                  <span dir="ltr" className="font-mono font-semibold text-amber-200">
                    {confirmed.reference}
                  </span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-white/60">الوحدة المختارة</span>
                  <span className="font-semibold text-white">{confirmed.residenceNameAr}</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-white/60">القيمة</span>
                  <span dir="ltr" className="font-semibold text-amber-200 tabular-nums-clean">
                    {formatUsd(confirmed.priceUsd)}
                  </span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-white/60">نوع الطلب</span>
                  <span className="text-white">{confirmed.requestType}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-xl bg-white px-6 py-3 text-[13.5px] font-semibold text-[#121418] transition hover:bg-amber-100"
                >
                  العودة إلى الجولة الحية
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmed(null)}
                  className="cursor-pointer rounded-xl border border-white/15 px-5 py-3 text-[13px] font-medium text-white/85 transition hover:bg-white/10"
                >
                  تسجيل طلب لوحدة أخرى
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Unit Preview Strip */}
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <img
                  src={buildSceneUrl(selectedUnit.targetSceneIndex, 512)}
                  alt={selectedUnit.nameAr}
                  referrerPolicy="no-referrer"
                  className="h-16 w-20 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="inquiry-unit-select"
                    className="block text-[11.5px] text-white/55"
                  >
                    الوحدة السكنية المطلوبة
                  </label>
                  <select
                    id="inquiry-unit-select"
                    value={residenceId}
                    onChange={(e) => setResidenceId(e.target.value)}
                    className="mt-1 w-full cursor-pointer rounded-lg border border-white/15 bg-[#121a2a] px-3 py-2 text-[13.5px] font-medium text-white focus:border-amber-200 focus:outline-none"
                  >
                    {RESIDENCES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nameAr} ({r.code}) — {formatUsd(r.priceUsd)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="text-left">
                  <div className="text-[11px] text-white/55">السعر الرسمي</div>
                  <div
                    dir="ltr"
                    className="text-[20px] font-bold text-amber-200 tabular-nums-clean"
                  >
                    {formatUsd(selectedUnit.priceUsd)}
                  </div>
                </div>
              </div>

              {/* Request Type */}
              <div>
                <span className="block text-[13px] font-medium text-white/80">نوع الطلب</span>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {REQUEST_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setRequestType(type)}
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 text-[12px] font-medium transition ${
                        requestType === type
                          ? 'border-amber-200 bg-amber-200/15 text-amber-200'
                          : 'border-white/15 bg-white/[0.03] text-white/75 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact Fields */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-name" className="block text-[12.5px] text-white/75">
                    الاسم الكامل *
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: عبدالله آل مكتوم"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-[13.5px] text-white placeholder:text-white/30 focus:border-amber-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-phone" className="block text-[12.5px] text-white/75">
                    رقم الهاتف / واتساب *
                  </label>
                  <input
                    id="inq-phone"
                    type="tel"
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+971 50 000 0000"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-right text-[13.5px] text-white placeholder:text-white/30 focus:border-amber-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-email" className="block text-[12.5px] text-white/75">
                    البريد الإلكتروني *
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-right text-[13.5px] text-white placeholder:text-white/30 focus:border-amber-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-payment" className="block text-[12.5px] text-white/75">
                    آلية السداد بالدولار
                  </label>
                  <select
                    id="inq-payment"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1.5 w-full cursor-pointer rounded-xl border border-white/15 bg-[#121a2a] px-4 py-3 text-[13.5px] text-white focus:border-amber-200 focus:outline-none"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="inq-notes" className="block text-[12.5px] text-white/75">
                  ملاحظات إضافية أو موعد المعاينة المفضل
                </label>
                <textarea
                  id="inq-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أذكر أي متطلبات خاصة بالتأثيث أو موعد زيارتك لدبي..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-[13.5px] text-white placeholder:text-white/30 focus:border-amber-200 focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p className="text-[13px] font-medium text-rose-300" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <span className="text-[11.5px] text-white/50">
                  سرية تامة للمستثمرين · معاملات موثّقة عبر حساب ضمان دائرة الأراضي بدبي
                </span>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-white px-7 py-3.5 text-[14px] font-semibold text-[#121418] transition hover:bg-amber-100"
                >
                  تأكيد إرسال الطلب
                </button>
              </div>
            </form>
          )}

          {/* Previous Submitted Reservations */}
          {savedInquiries.length > 0 && (
            <div className="mt-8 border-t border-white/10 pt-6">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-white/80">
                <Clock className="h-4 w-4 text-amber-200" />
                <span>طلباتك المسجّلة مؤخراً ({savedInquiries.length})</span>
              </div>
              <div className="mt-3 space-y-2.5">
                {savedInquiries.slice(0, 4).map((inq) => (
                  <div
                    key={inq.reference}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-[12.5px]"
                  >
                    <div>
                      <span className="font-semibold text-white">{inq.residenceNameAr}</span>
                      <span className="mx-2 text-white/35">·</span>
                      <span className="text-white/65">{inq.requestType}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span dir="ltr" className="font-mono text-amber-200">
                        {inq.reference}
                      </span>
                      <span className="text-white/45">{inq.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
