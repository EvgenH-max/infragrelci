import React, { useState } from 'react';
import { Minus, Plus, Trash2, ArrowRight, Flame } from 'lucide-react';
import { HeaterComponentItem } from '../data/siteContent';

interface HeaterComponentsSectionProps {
  items: HeaterComponentItem[];
  isAdmin: boolean;
  onUpdateItems: (nextItems: HeaterComponentItem[]) => void;
  onSubmitSelection: (summaryMessage: string) => void;
}

export const HeaterComponentsSection: React.FC<HeaterComponentsSectionProps> = ({
  items,
  isAdmin,
  onUpdateItems,
  onSubmitSelection,
}) => {
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const setQty = (id: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const selectedEntries = items
    .map((item) => ({ item, qty: quantities[item.id] ?? 0 }))
    .filter((entry) => entry.qty > 0);

  const totalPieces = selectedEntries.reduce((sum, e) => sum + e.qty, 0);
  const totalPowerW = selectedEntries.reduce((sum, e) => sum + e.qty * (e.item.powerW || 0), 0);
  const allSelectedHavePrices =
    selectedEntries.length > 0 && selectedEntries.every((e) => typeof e.item.priceEur === 'number' && e.item.priceEur > 0);
  const totalEur = allSelectedHavePrices
    ? selectedEntries.reduce((sum, e) => sum + e.qty * (e.item.priceEur ?? 0), 0)
    : null;

  const handleOrderClick = () => {
    if (selectedEntries.length === 0) return;
    const lines = selectedEntries.map(({ item, qty }) => {
      const priceText =
        typeof item.priceEur === 'number' && item.priceEur > 0
          ? ` · ${(item.priceEur * qty).toFixed(2)} €`
          : '';
      return `- ${qty}× ${item.name} (${item.dimensions}, ${item.powerW} W)${priceText}`;
    });
    const footer =
      totalEur !== null
        ? `\nSkupaj: ${totalPieces} kosov · ${totalPowerW} W · orientacijsko ${totalEur.toFixed(2)} €`
        : `\nSkupaj: ${totalPieces} kosov · skupna moč ~${totalPowerW} W`;

    const summary = `Zanima me nakup posameznih IR grelcev (komponente za vgraditev / samogradnjo):\n${lines.join('\n')}${footer}\n\nProsim za ponudbo, dobavni rok in nasvet glede postavitve.`;
    onSubmitSelection(summary);
  };

  const handleUpdateField = (
    id: string,
    patch: Partial<HeaterComponentItem>
  ) => {
    onUpdateItems(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleAddRow = () => {
    onUpdateItems([
      ...items,
      {
        id: `hc-${Date.now()}`,
        name: 'Nov IR grelec',
        dimensions: '600 × 180 × 65 mm',
        powerW: 350,
        mounting: 'Vgradni element za savno',
      },
    ]);
  };

  const handleDeleteRow = (id: string) => {
    onUpdateItems(items.filter((item) => item.id !== id));
    setQuantities((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  return (
    <section className="py-12 lg:py-16 border-b border-[#E6E0D6] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E6E0D6]">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#D95D39]">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Komponente za vgraditev in samogradnjo · ne kot končni izdelek</span>
            </div>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl text-[#1E293B] tracking-tight">
              Nakup posameznih grelcev različnih dimenzij
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#526071]">
              Izberite želene dimenzije in število posameznih vgradnih IR grelnih elementov (medicinski ABC, keramični LavaTech, w IRA) za nadgradnjo obstoječe finske savne ali lasten projekt. Pripravimo vam ponudbo in tehnični nasvet za pravilno vgradnjo.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={handleAddRow}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D95D39] text-[#D95D39] hover:bg-[#D95D39] hover:text-white text-xs font-medium transition-colors whitespace-nowrap self-start md:self-auto"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Dodaj dimenzijo grelca</span>
            </button>
          )}
        </div>

        <div className="mt-6 divide-y divide-[#E6E0D6] border border-[#E6E0D6] rounded-2xl overflow-hidden bg-[#FAF9F6]">
          {items.map((item) => {
            const qty = quantities[item.id] ?? 0;
            return (
              <div
                key={item.id}
                className={`p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5 transition-colors ${
                  qty > 0 ? 'bg-white' : 'bg-[#FAF9F6]'
                }`}
              >
                {isAdmin ? (
                  <div className="flex-1 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[#526071] mb-1">
                        Naziv grelca
                      </label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleUpdateField(item.id, { name: e.target.value })}
                        className="w-full rounded-lg border border-[#E6E0D6] bg-white px-3 py-1.5 text-sm text-[#1E293B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#526071] mb-1">
                        Dimenzije
                      </label>
                      <input
                        type="text"
                        value={item.dimensions}
                        onChange={(e) => handleUpdateField(item.id, { dimensions: e.target.value })}
                        className="w-full rounded-lg border border-[#E6E0D6] bg-white px-3 py-1.5 text-sm text-[#1E293B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#526071] mb-1">
                        Moč (W)
                      </label>
                      <input
                        type="number"
                        min={50}
                        step={10}
                        value={item.powerW}
                        onChange={(e) =>
                          handleUpdateField(item.id, { powerW: Number(e.target.value) || 0 })
                        }
                        className="w-full rounded-lg border border-[#E6E0D6] bg-white px-3 py-1.5 text-sm text-[#1E293B] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#526071] mb-1">
                        Cena (€, neobvezno)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        placeholder="Po ponudbi"
                        value={item.priceEur ?? ''}
                        onChange={(e) =>
                          handleUpdateField(item.id, {
                            priceEur: e.target.value === '' ? undefined : Number(e.target.value),
                          })
                        }
                        className="w-full rounded-lg border border-[#E6E0D6] bg-white px-3 py-1.5 text-sm text-[#1E293B] tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-4">
                      <label className="block text-[11px] font-medium text-[#526071] mb-1">
                        Opis / način vgradnje
                      </label>
                      <input
                        type="text"
                        value={item.mounting}
                        onChange={(e) => handleUpdateField(item.id, { mounting: e.target.value })}
                        className="w-full rounded-lg border border-[#E6E0D6] bg-white px-3 py-1.5 text-xs text-[#526071]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-lg text-[#1E293B]">{item.name}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#526071] tabular-nums">
                      <span className="font-medium text-[#1E293B]">{item.dimensions}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.powerW} W</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.mounting}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between lg:justify-end gap-5 shrink-0">
                  {!isAdmin && (
                    <div className="text-sm font-medium text-[#1E293B] tabular-nums whitespace-nowrap">
                      {typeof item.priceEur === 'number' && item.priceEur > 0
                        ? `${item.priceEur.toFixed(2)} € / kos`
                        : 'Cena po ponudbi'}
                    </div>
                  )}

                  <div className="inline-flex items-center gap-1 rounded-lg border border-[#E6E0D6] bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setQty(item.id, -1)}
                      disabled={qty === 0}
                      className="w-10 h-10 rounded-md inline-flex items-center justify-center text-[#1E293B] hover:bg-[#F3EFE8] disabled:opacity-35 transition-colors"
                      aria-label={`Zmanjšaj količino za ${item.name}`}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-[#1E293B] tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(item.id, 1)}
                      className="w-10 h-10 rounded-md inline-flex items-center justify-center text-[#1E293B] hover:bg-[#F3EFE8] transition-colors"
                      aria-label={`Povečaj količino za ${item.name}`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDeleteRow(item.id)}
                      className="p-2 rounded-lg text-[#B42318] hover:bg-[#F3EFE8] transition-colors"
                      title="Odstrani to dimenzijo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Action Bar */}
        <div className="mt-6 rounded-2xl bg-[#F3EFE8] border border-[#E6E0D6] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-[#1E293B] tabular-nums">
            {totalPieces === 0 ? (
              <span className="text-[#526071]">
                Izberite količino posameznih grelcev z gumboma <strong>+</strong> in <strong>−</strong> za pripravo seznama.
              </span>
            ) : (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  Izbrano: <strong>{totalPieces} {totalPieces === 1 ? 'grelec' : totalPieces < 5 ? 'grelci' : 'grelcev'}</strong>
                </span>
                <span aria-hidden="true" className="text-[#526071]">·</span>
                <span>
                  Skupna moč: <strong>~{totalPowerW} W</strong>
                </span>
                {totalEur !== null && (
                  <>
                    <span aria-hidden="true" className="text-[#526071]">·</span>
                    <span>
                      Orientacijsko: <strong>{totalEur.toFixed(2)} €</strong>
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={totalPieces === 0}
            onClick={handleOrderClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 min-h-[46px] rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] disabled:bg-[#D95D39]/45 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors text-center whitespace-normal sm:whitespace-nowrap shrink-0"
          >
            <span>Povpraševanje / naročilo izbranih grelcev</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
