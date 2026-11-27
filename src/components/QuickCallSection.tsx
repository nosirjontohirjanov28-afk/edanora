import React, { useState } from 'react';
import { Phone, PhoneCall, CheckCircle2, Clock } from 'lucide-react';
import { STORE_INFO } from '../data/flowers';

interface CallbackRecord {
  id: string;
  phone: string;
  note: string;
  time: string;
}

export const QuickCallSection: React.FC = () => {
  const [phoneInput, setPhoneInput] = useState('+998 ');
  const [noteInput, setNoteInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<CallbackRecord | null>(null);

  const digitsOnly = phoneInput.replace(/\D/g, '');
  const isValidPhone = digitsOnly.length >= 9;
  const dialHref = isValidPhone ? `tel:+${digitsOnly}` : STORE_INFO.phoneHref;

  const handleRequestCall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPhone) {
      setErrorMsg("Iltimos, to'liq telefon raqamingizni kiriting (masalan: +998 93 266 17 77).");
      return;
    }
    setErrorMsg('');

    const record: CallbackRecord = {
      id: `CALL-${Date.now().toString().slice(-4)}`,
      phone: phoneInput.trim(),
      note: noteInput.trim(),
      time: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
    };

    try {
      const existing = JSON.parse(localStorage.getItem('uychi_callback_requests') || '[]');
      localStorage.setItem('uychi_callback_requests', JSON.stringify([record, ...existing].slice(0, 10)));
    } catch {
      // ignore storage errors
    }

    setSubmittedRecord(record);
    setNoteInput('');
  };

  return (
    <section
      id="quick-call-section"
      className="mt-12 bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 lg:p-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Direct Call Info */}
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-medium text-rose-800">24/7 Tezkor aloqa · Namangan viloyati</p>
          <h2 className="font-serif-floral text-2xl sm:text-3xl font-bold text-stone-900 leading-tight">
            Telefon raqamingizni yozing yoki bir zumda qo'ng'iroq qiling
          </h2>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            Qaysi gulni tanlashga ikkilanyapsizmi yoki tunda shoshilinch yetkazib berish kerakmi?
            Raqamingizni yozib qoldiring — floristimiz sizga qo'ng'iroq qiladi, yoki quyidagi
            raqamga to'g'ridan-to'g'ri qo'ng'iroq qiling.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <a
              href={STORE_INFO.phoneHref}
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-sm sm:text-base font-semibold transition-colors tabular-nums"
            >
              <PhoneCall className="w-4 h-4 text-rose-300" />
              <span>Qo'ng'iroq: {STORE_INFO.phoneDisplay}</span>
            </a>

            <div className="flex items-center gap-1.5 text-xs text-stone-500">
              <Clock className="w-4 h-4 text-emerald-700" />
              <span>Tun-u kun 24/7 javob beramiz</span>
            </div>
          </div>
        </div>

        {/* Right: Interactive Phone Input & Instant Call Action */}
        <div className="lg:col-span-6 bg-stone-50 rounded-2xl border border-stone-200/80 p-5 sm:p-6">
          {submittedRecord ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-stone-900">
                    So'rovingiz qabul qilindi ({submittedRecord.id})
                  </h3>
                  <p className="text-sm text-stone-600 mt-1">
                    Raqamingiz <strong className="tabular-nums">{submittedRecord.phone}</strong>{' '}
                    floristimizga yuborildi. 2–5 daqiqa ichida{' '}
                    <strong className="tabular-nums">{STORE_INFO.phoneDisplay}</strong> dan
                    bog'lanamiz.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={STORE_INFO.phoneHref}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs sm:text-sm font-semibold transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4" />
                  <span>O'zim hozir qo'ng'iroq qilaman</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRecord(null);
                    setPhoneInput('+998 ');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                >
                  Boshqa raqam yuborish
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRequestCall} className="space-y-3.5">
              <div>
                <label
                  htmlFor="quick-callback-phone"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  Telefon raqamingizni kiriting:
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="quick-callback-phone"
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => {
                      setPhoneInput(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="+998 93 266 17 77"
                    className="flex-1 bg-white border border-stone-200 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 font-medium tabular-nums outline-none"
                  />
                  {isValidPhone && (
                    <a
                      href={dialHref}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                      title="Kiritilgan raqamga qo'ng'iroq qilish"
                    >
                      <Phone className="w-4 h-4" />
                      <span>Terish</span>
                    </a>
                  )}
                </div>
                {errorMsg && <p className="text-xs text-rose-700 mt-1.5 font-medium">{errorMsg}</p>}
              </div>

              <div>
                <label
                  htmlFor="quick-callback-note"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  Qaysi gul yoki tuman? (ixtiyoriy)
                </label>
                <input
                  id="quick-callback-note"
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Masalan: 15 ta Jumila atirgul, Uychi markaziga"
                  className="w-full bg-white border border-stone-200 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 outline-none placeholder:text-stone-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="flex-1 py-3 px-5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Menga qo'ng'iroq qiling
                </button>
                <a
                  href={STORE_INFO.phoneHref}
                  className="py-3 px-4 rounded-xl bg-white border border-stone-200 hover:border-stone-300 text-stone-800 text-sm font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 tabular-nums"
                >
                  <Phone className="w-4 h-4 text-rose-700" />
                  <span>Do'konga qo'ng'iroq</span>
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
