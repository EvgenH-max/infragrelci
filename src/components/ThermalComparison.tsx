import React, { useEffect, useRef, useState } from 'react';

export const ThermalComparison: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setActive(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="mt-12 sm:mt-14 rounded-2xl bg-white border border-[#E6E0D6] p-5 sm:p-8 lg:p-10"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6E0D6]">
        <div>
          <h3 className="font-display text-2xl text-[#1E293B]">
            Primerjava temperaturne obremenitve telesa
          </h3>
          <p className="mt-1.5 text-sm text-[#526071]">
            Zakaj nežno območje 28–38 °C omogoča daljše, mirnejše in bolj dostopno segrevanje doma.
          </p>
        </div>
        <div className="text-xs text-[#526071] tabular-nums">
          Razpon ambientne temperature zraka (°C)
        </div>
      </div>

      <div className="mt-8 space-y-7">
        {/* Infra Viva row */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
            <span className="text-sm font-semibold text-[#1E293B]">
              Infra Viva — termoneutralna IR cona
            </span>
            <span className="text-sm font-semibold text-[#D95D39] tabular-nums">
              28–38 °C · brez pregrevanja dihal
            </span>
          </div>
          <div className="relative h-8 w-full rounded-lg bg-[#F3EFE8] overflow-hidden">
            <div
              className="h-full rounded-lg bg-[#D95D39] transition-transform duration-700 ease-out origin-left"
              style={{
                marginLeft: '25%',
                width: '13%',
                transform: active ? 'scaleX(1)' : 'scaleX(0.08)',
              }}
              aria-hidden="true"
            />
            <div
              className="absolute inset-y-0 border-l border-dashed border-[#1E293B]/20"
              style={{ left: '50%' }}
              aria-hidden="true"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 sm:gap-x-6 gap-y-1 text-xs text-[#526071]">
            <span>Svež zrak v prostoru</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>Mirnejši srčni utrip</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>Primerno za redno domačo uporabo</span>
          </div>
        </div>

        {/* Classic sauna row */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
            <span className="text-sm font-medium text-[#526071]">
              Klasična vroča savna
            </span>
            <span className="text-sm font-medium text-[#526071] tabular-nums">
              80–100 °C · visoka toplotna obremenitev
            </span>
          </div>
          <div className="relative h-8 w-full rounded-lg bg-[#F3EFE8] overflow-hidden">
            <div
              className="h-full rounded-lg bg-[#1E293B]/45 transition-transform duration-700 ease-out delay-150 origin-left"
              style={{
                marginLeft: '72%',
                width: '22%',
                transform: active ? 'scaleX(1)' : 'scaleX(0.08)',
              }}
              aria-hidden="true"
            />
            <div
              className="absolute inset-y-0 border-l border-dashed border-[#1E293B]/20"
              style={{ left: '50%' }}
              aria-hidden="true"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 sm:gap-x-6 gap-y-1 text-xs text-[#526071]">
            <span>Zaprta vroča kabina</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>Močno obremenjuje srce in ožilje</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>Pogosto neprimerno za občutljivejše uporabnike</span>
          </div>
        </div>

        {/* Scale */}
        <div className="pt-2 border-t border-[#E6E0D6] flex justify-between text-[11px] text-[#526071] tabular-nums">
          <span>0 °C</span>
          <span>25 °C</span>
          <span>50 °C</span>
          <span>75 °C</span>
          <span>100 °C</span>
        </div>
      </div>
    </div>
  );
};
