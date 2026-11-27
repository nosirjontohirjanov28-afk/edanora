import React, { useState } from 'react';

type CareTab = 'atirgul' | 'piyon' | 'vetka' | 'lola';

export const FlowerCareGuide: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CareTab>('atirgul');

  const tips: Record<CareTab, { title: string; points: string[] }> = {
    atirgul: {
      title: 'Jumila, Qizil va Oq Atirgullarni uzoq saqlash (14 kungacha)',
      points: [
        "Poyasini o'tkir pichoq bilan 45 gradus burchak ostida kesing — tomirlari suvni yaxshi tortadi.",
        "Vazadagi suvga tegadigan barcha pastki barglarni olib tashlang, aks holda suv tez ayniydi.",
        "To'g'ridan-to'g'ri issiq pechka yoki quyosh nuri tushadigan derazadan uzoqroqda saqlang.",
        'Har kuni suvini salqin toza suvga almashtirib turing.',
      ],
    },
    piyon: {
      title: 'Piyon va Katalina gullari uchun parvarish (10–12 kungacha)',
      points: [
        "Piyon g'unchasi yopiq bo'lsa, iliqroq suvga qo'ysangiz 1–2 kunda to'liq ochiladi.",
        "Ochilgandan so'ng salqinroq xonaga olsangiz yaproqlari uzoq vaqt to'kilmaydi.",
        'Katalina gullarining poya uchini har 2 kunda 1 sm qirqing.',
        'Kengroq vazadan foydalaning, shunda gullar bir-birini siqib qo‘ymaydi.',
      ],
    },
    vetka: {
      title: 'Ramashka, Gifsofila, Gvazdika, Xrizantema va Astrameriya (16–21 kun)',
      points: [
        "Xrizantema va gvazdika suvni ko'p ichadi, shuning uchun suv sathini tez-tez tekshiring.",
        'Ramashka vetkasining mayda barglari suvga tushmasligiga e’tibor bering.',
        'Gifsofila 3 haftagacha yangi turadi, keyinchalik suvsiz quritib dekor sifatida saqlash mumkin.',
        'Astrameriyaning so‘ligan gulkosalarini olib tashlasangiz, qolgan g‘unchalari tezroq ochiladi.',
      ],
    },
    lola: {
      title: 'Tabiiy Lolalar uchun maxsus parvarish (10–12 kungacha)',
      points: [
        "Lolalar muzdek sovuq suvni yoqtiradi. Vazaga har kuni 2–3 dona muz bo'lagi soling.",
        "Vazada ko'p suv bo'lishi shart emas (6–8 sm yetarli), poyasini to'g'ri burchakda kesing.",
        "Lolalar vazada ham bo'yiga o'sadi va yorug'lik tomonga egiladi.",
        'Mevalar (olma, banan) yoniga qo‘ymang — etilen gazi gullarni tez so‘litadi.',
      ],
    },
  };

  const current = tips[activeTab];

  return (
    <section
      id="flower-care-section"
      className="mt-12 bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 lg:p-10"
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-6">
          <p className="text-xs font-medium text-emerald-800 mb-1.5">Florist tavsiyalari</p>
          <h2 className="font-serif-floral text-2xl sm:text-3xl font-bold text-stone-900">
            Tabiiy gullar uyingizda uzoq turishi uchun
          </h2>
          <p className="text-stone-500 text-xs sm:text-sm mt-1.5">
            Har bir tabiiy gul turi o'ziga xos parvarishni yoqtiradi
          </p>
        </div>

        {/* Clean Segmented Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {[
            { id: 'atirgul' as CareTab, label: 'Jumila & Atirgullar' },
            { id: 'piyon' as CareTab, label: 'Piyon & Katalina' },
            { id: 'vetka' as CareTab, label: 'Ramashka, Gifsofila, Xrizantema' },
            { id: 'lola' as CareTab, label: 'Lolalar' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6 rounded-2xl bg-stone-50 border border-stone-200/70">
          <h3 className="font-serif-floral font-bold text-base sm:text-lg text-stone-900 mb-4">
            {current.title}
          </h3>

          <ul className="space-y-3 text-xs sm:text-sm text-stone-700">
            {current.points.map((pt, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-800 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                  {idx + 1}
                </span>
                <span className="leading-relaxed pt-0.5">{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
