import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  Link as LinkIcon,
  Trash2,
  Lock,
  Search,
  Menu,
  ArrowUp,
  ArrowDown,
  Plus,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
} from 'lucide-react';
import { HeaderCategory, NavLinkItem, ProductItem, SiteContent } from '../data/siteContent';

interface PinModalProps {
  open: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (pin: string) => void;
}

export const PinModal: React.FC<PinModalProps> = ({ open, error, onClose, onSubmit }) => {
  const [pin, setPin] = useState('');

  useEffect(() => {
    if (open) setPin('');
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(pin.trim());
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#1E293B]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div className="w-full max-w-sm bg-white border border-[#E6E0D6] rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-[#D95D39]" aria-hidden="true" />
            <h2 id="pin-modal-title" className="font-display text-xl text-[#1E293B]">
              Vstop v Admin način
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#526071] hover:text-[#1E293B] rounded"
            aria-label="Zapri okno"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-2.5 text-sm text-[#526071]">
          Vnesite PIN kodo za neposredno urejanje besedil, fotografij in SEO nastavitev.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="admin-pin-input" className="block text-xs font-medium text-[#1E293B] mb-1.5">
              Geslo / PIN koda
            </label>
            <input
              id="admin-pin-input"
              type="password"
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
              className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-center tracking-[0.25em] text-lg font-medium text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
            />
          </div>
          {error && <p className="text-xs font-medium text-[#B42318]">{error}</p>}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#526071] hover:bg-[#F3EFE8] transition-colors"
            >
              Prekliči
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] text-white text-sm font-medium transition-colors"
            >
              Potrdi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ImageModalProps {
  open: boolean;
  targetLabel: string;
  currentUrl: string;
  onClose: () => void;
  onSave: (nextUrl: string) => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({
  open,
  targetLabel,
  currentUrl,
  onClose,
  onSave,
}) => {
  const [urlInput, setUrlInput] = useState(currentUrl);
  const [error, setError] = useState('');
  const [loadingFile, setLoadingFile] = useState(false);

  useEffect(() => {
    if (open) {
      setUrlInput(currentUrl);
      setError('');
    }
  }, [open, currentUrl]);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Prosimo, izberite slikovno datoteko (JPG, PNG, WebP).');
      return;
    }

    setLoadingFile(true);
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      // Compress large raster images so localStorage does not exceed browser quota
      if (dataUrl && file.size > 450 * 1024 && file.type !== 'image/svg+xml') {
        const img = new Image();
        img.onload = () => {
          const maxWidth = 1400;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            setUrlInput(canvas.toDataURL('image/jpeg', 0.84));
          } else {
            setUrlInput(dataUrl);
          }
          setLoadingFile(false);
        };
        img.onerror = () => {
          setUrlInput(dataUrl);
          setLoadingFile(false);
        };
        img.src = dataUrl;
      } else {
        setUrlInput(dataUrl);
        setLoadingFile(false);
      }
    };
    reader.onerror = () => {
      setError('Branje datoteke ni uspelo.');
      setLoadingFile(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#1E293B]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-[#E6E0D6] rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="image-modal-title" className="font-display text-xl text-[#1E293B]">
              Zamenjaj sliko
            </h2>
            <p className="mt-1 text-xs text-[#526071]">{targetLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#526071] hover:text-[#1E293B] rounded"
            aria-label="Zapri okno"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="replace-image-url"
              className="flex items-center gap-1.5 text-xs font-medium text-[#1E293B] mb-1.5"
            >
              <LinkIcon className="w-3.5 h-3.5 text-[#D95D39]" aria-hidden="true" />
              <span>URL naslov slike</span>
            </label>
            <input
              id="replace-image-url"
              type="url"
              value={urlInput.startsWith('data:') ? '' : urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://vasa-domena.si/slika.jpg"
              className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
            />
          </div>

          <div className="relative">
            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#D95D39]/50 bg-[#FAF9F6] px-4 py-6 text-center cursor-pointer hover:bg-[#F3EFE8] transition-colors">
              <Upload className="w-5 h-5 text-[#D95D39]" aria-hidden="true" />
              <span className="text-sm font-medium text-[#1E293B]">
                {loadingFile ? 'Nalaganje in optimizacija slike ...' : 'Ali naložite sliko iz računalnika'}
              </span>
              <span className="text-xs text-[#526071]">
                JPG, PNG ali WebP · večje fotografije se samodejno optimizirajo
              </span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
            </label>
          </div>

          {urlInput && (
            <div className="rounded-xl overflow-hidden border border-[#E6E0D6] bg-[#F3EFE8] aspect-[16/9]">
              <img
                src={urlInput}
                alt="Predogled izbrane slike"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {error && <p className="text-xs font-medium text-[#B42318]">{error}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6E0D6]">
            {urlInput ? (
              <button
                type="button"
                onClick={() => setUrlInput('')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B42318] hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Odstrani sliko</span>
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium text-[#526071] hover:bg-[#F3EFE8] transition-colors"
              >
                Prekliči
              </button>
              <button
                type="button"
                disabled={loadingFile}
                onClick={() => {
                  onSave(urlInput.trim());
                  onClose();
                }}
                className="px-4 py-2 rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] disabled:opacity-60 text-white text-sm font-medium transition-colors"
              >
                Uporabi sliko
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SeoModalProps {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
  onSave: (title: string, description: string) => void;
}

export const SeoModal: React.FC<SeoModalProps> = ({ open, title, description, onClose, onSave }) => {
  const [nextTitle, setNextTitle] = useState(title);
  const [nextDesc, setNextDesc] = useState(description);

  useEffect(() => {
    if (open) {
      setNextTitle(title);
      setNextDesc(description);
    }
  }, [open, title, description]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#1E293B]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="seo-modal-title"
    >
      <div className="w-full max-w-xl bg-white border border-[#E6E0D6] rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Search className="w-5 h-5 text-[#D95D39]" aria-hidden="true" />
            <h2 id="seo-modal-title" className="font-display text-xl text-[#1E293B]">
              SEO naslov in opis strani
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#526071] hover:text-[#1E293B] rounded"
            aria-label="Zapri okno"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="seo-title-input" className="block text-xs font-medium text-[#1E293B] mb-1.5">
              Naslov strani (&lt;title&gt;) · {nextTitle.length} znakov
            </label>
            <input
              id="seo-title-input"
              type="text"
              value={nextTitle}
              onChange={(e) => setNextTitle(e.target.value)}
              className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
            />
          </div>
          <div>
            <label htmlFor="seo-desc-input" className="block text-xs font-medium text-[#1E293B] mb-1.5">
              Meta opis (&lt;meta name=&quot;description&quot;&gt;) · {nextDesc.length} znakov
            </label>
            <textarea
              id="seo-desc-input"
              rows={3}
              value={nextDesc}
              onChange={(e) => setNextDesc(e.target.value)}
              className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
            />
          </div>

          <div className="rounded-xl bg-[#FAF9F6] border border-[#E6E0D6] p-4">
            <div className="text-[11px] text-[#526071] mb-1">Predogled v iskalniku Google</div>
            <div className="text-sm font-medium text-[#1a0dab] line-clamp-1">{nextTitle || 'Naslov strani'}</div>
            <div className="text-xs text-[#006621] mt-0.5">https://infraviva.si</div>
            <div className="text-xs text-[#4d5156] mt-1 line-clamp-2">{nextDesc || 'Opis strani'}</div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#526071] hover:bg-[#F3EFE8] transition-colors"
            >
              Prekliči
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(nextTitle.trim(), nextDesc.trim());
                onClose();
              }}
              className="px-4 py-2 rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] text-white text-sm font-medium transition-colors"
            >
              Uporabi SEO podatke
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ConfirmResetModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ConfirmResetModal: React.FC<ConfirmResetModalProps> = ({ open, onClose, onConfirm }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#1E293B]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-sm bg-white border border-[#E6E0D6] rounded-2xl p-6 shadow-xl">
        <h2 className="font-display text-xl text-[#1E293B]">Ponastavitev vsebine</h2>
        <p className="mt-2 text-sm text-[#526071]">
          Ali res želite povrniti vsa besedila, slike in SEO nastavitve na privzeto stanje?
        </p>
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#526071] hover:bg-[#F3EFE8] transition-colors"
          >
            Prekliči
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 rounded-lg bg-[#B42318] hover:bg-[#912018] text-white text-sm font-medium transition-colors"
          >
            Ponastavi
          </button>
        </div>
      </div>
    </div>
  );
};

interface MenuModalProps {
  open: boolean;
  navigation: SiteContent['navigation'];
  quickPhoneLabel: string;
  quickPhoneHref: string;
  products: ProductItem[];
  onClose: () => void;
  onSave: (payload: {
    navigation: SiteContent['navigation'];
    quickPhoneLabel: string;
    quickPhoneHref: string;
    products: ProductItem[];
  }) => void;
}

export const MenuModal: React.FC<MenuModalProps> = ({
  open,
  navigation,
  quickPhoneLabel,
  quickPhoneHref,
  products,
  onClose,
  onSave,
}) => {
  const [offerLabel, setOfferLabel] = useState(navigation.offerMenuLabel);
  const [overviewLabel, setOverviewLabel] = useState(navigation.offerOverviewLabel);
  const [categories, setCategories] = useState<HeaderCategory[]>(navigation.categories);
  const [links, setLinks] = useState<NavLinkItem[]>(navigation.links);
  const [phoneLabel, setPhoneLabel] = useState(quickPhoneLabel);
  const [phoneHref, setPhoneHref] = useState(quickPhoneHref);
  const [productList, setProductList] = useState<ProductItem[]>(products);

  useEffect(() => {
    if (open) {
      setOfferLabel(navigation.offerMenuLabel);
      setOverviewLabel(navigation.offerOverviewLabel);
      setCategories(navigation.categories.map((c) => ({ ...c })));
      setLinks(navigation.links.map((l) => ({ ...l })));
      setPhoneLabel(quickPhoneLabel);
      setPhoneHref(quickPhoneHref);
      setProductList(products.map((p) => ({ ...p })));
    }
  }, [open, navigation, quickPhoneLabel, quickPhoneHref, products]);

  if (!open) return null;

  const moveItem = <T,>(arr: T[], from: number, to: number): T[] => {
    if (to < 0 || to >= arr.length) return arr;
    const copy = [...arr];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    return copy;
  };

  const handleAddLink = () => {
    setLinks((prev) => [
      ...prev,
      {
        id: `nav-${Date.now()}`,
        label: 'Nova povezava',
        target: '#kontakt',
        visible: true,
      },
    ]);
  };

  const handleSave = () => {
    const cleanedLinks = links
      .map((l) => ({
        ...l,
        label: l.label.trim() || 'Povezava',
        target: l.target.trim() || '#vrh',
      }));
    const cleanedCategories = categories.map((c) => ({
      ...c,
      label: c.label.trim() || 'Kategorija',
    }));
    const reindexedProducts = productList.map((p, idx) => ({
      ...p,
      index: String(idx + 1).padStart(2, '0'),
      navLabel: p.navLabel.trim() || p.shortTitle,
    }));

    onSave({
      navigation: {
        offerMenuLabel: offerLabel.trim() || 'Ponudba',
        offerOverviewLabel: overviewLabel.trim() || 'Pregled vseh programov',
        categories: cleanedCategories,
        links: cleanedLinks,
      },
      quickPhoneLabel: phoneLabel.trim() || '040 583 018',
      quickPhoneHref: phoneHref.trim() || 'tel:+38640583018',
      products: reindexedProducts,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#1E293B]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-white border border-[#E6E0D6] rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E6E0D6] flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <Menu className="w-5 h-5 text-[#D95D39]" aria-hidden="true" />
            <div>
              <h2 id="menu-modal-title" className="font-display text-xl text-[#1E293B]">
                Urejanje navigacijskega menija
              </h2>
              <p className="text-xs text-[#526071] mt-0.5">
                Preimenujte, preuredite, skrijte ali dodajte postavke v glavi strani in spustnem meniju.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#526071] hover:text-[#1E293B] rounded"
            aria-label="Zapri okno"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-7">
          {/* Section 1: Dropdown trigger & phone button */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1E293B] mb-1.5">
                Ime spustnega menija
              </label>
              <input
                type="text"
                value={offerLabel}
                onChange={(e) => setOfferLabel(e.target.value)}
                className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1E293B] mb-1.5">
                Povezava nad seznamom v meniju
              </label>
              <input
                type="text"
                value={overviewLabel}
                onChange={(e) => setOverviewLabel(e.target.value)}
                className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1E293B] mb-1.5">
                Gumb za hitri klic (besedilo)
              </label>
              <input
                type="text"
                value={phoneLabel}
                onChange={(e) => setPhoneLabel(e.target.value)}
                className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1E293B] tabular-nums focus:outline-none focus:border-[#D95D39]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1E293B] mb-1.5">
                Gumb za hitri klic (povezava)
              </label>
              <input
                type="text"
                value={phoneHref}
                onChange={(e) => setPhoneHref(e.target.value)}
                placeholder="tel:+38640583018"
                className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
              />
            </div>
          </div>

          {/* Section 1b: 5 Main Header Categories */}
          <div>
            <h3 className="text-sm font-semibold text-[#1E293B] mb-1">
              Glavne kategorije v naslovni vrstici
            </h3>
            <p className="text-xs text-[#526071] mb-3">
              Uredite imena, vrstni red ali vidnost glavnih kategorij v spodnji vrstici glave.
            </p>
            <div className="space-y-2">
              {categories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className={`p-2.5 rounded-xl border border-[#E6E0D6] flex items-center gap-2.5 ${
                    cat.visible === false ? 'bg-[#F3EFE8]/60 opacity-75' : 'bg-[#FAF9F6]'
                  }`}
                >
                  <span className="text-xs font-semibold text-[#D95D39] tabular-nums w-5 shrink-0">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={cat.label}
                    onChange={(e) =>
                      setCategories((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, label: e.target.value } : item
                        )
                      )
                    }
                    className="flex-1 rounded-lg border border-[#E6E0D6] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setCategories((prev) => moveItem(prev, idx, idx - 1))}
                      disabled={idx === 0}
                      className="p-1.5 rounded hover:bg-white disabled:opacity-35 text-[#526071]"
                      title="Premakni gor"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategories((prev) => moveItem(prev, idx, idx + 1))}
                      disabled={idx === categories.length - 1}
                      className="p-1.5 rounded hover:bg-white disabled:opacity-35 text-[#526071]"
                      title="Premakni dol"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCategories((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, visible: item.visible === false } : item
                          )
                        )
                      }
                      className="p-1.5 rounded hover:bg-white text-[#526071]"
                      title={cat.visible === false ? 'Prikaži kategorijo' : 'Skrij kategorijo'}
                    >
                      {cat.visible === false ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Top-level utility navigation links */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-semibold text-[#1E293B]">
                Pomožne povezave (desno zgoraj)
              </h3>
              <button
                type="button"
                onClick={handleAddLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D95D39] text-[#D95D39] hover:bg-[#D95D39] hover:text-white text-xs font-medium transition-colors"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dodaj povezavo</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {links.map((link, idx) => (
                <div
                  key={link.id}
                  className={`p-3 rounded-xl border border-[#E6E0D6] flex flex-col sm:flex-row sm:items-center gap-2.5 ${
                    link.visible === false ? 'bg-[#F3EFE8]/60 opacity-75' : 'bg-[#FAF9F6]'
                  }`}
                >
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) =>
                      setLinks((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                      )
                    }
                    placeholder="Naziv"
                    className="flex-1 rounded-lg border border-[#E6E0D6] bg-white px-3 py-1.5 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
                  />
                  <input
                    type="text"
                    value={link.target}
                    onChange={(e) =>
                      setLinks((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, target: e.target.value } : item))
                      )
                    }
                    placeholder="#kontakt ali https://..."
                    className="sm:w-44 rounded-lg border border-[#E6E0D6] bg-white px-3 py-1.5 text-xs text-[#526071] focus:outline-none focus:border-[#D95D39]"
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setLinks((prev) => moveItem(prev, idx, idx - 1))}
                      disabled={idx === 0}
                      className="p-1.5 rounded hover:bg-white disabled:opacity-35 text-[#526071]"
                      title="Premakni gor"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLinks((prev) => moveItem(prev, idx, idx + 1))}
                      disabled={idx === links.length - 1}
                      className="p-1.5 rounded hover:bg-white disabled:opacity-35 text-[#526071]"
                      title="Premakni dol"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLinks((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, visible: item.visible === false } : item
                          )
                        )
                      }
                      className="p-1.5 rounded hover:bg-white text-[#526071]"
                      title={link.visible === false ? 'Prikaži povezavo' : 'Skrij povezavo'}
                    >
                      {link.visible === false ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLinks((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded hover:bg-white text-[#B42318]"
                      title="Odstrani povezavo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Offer dropdown items (7 subpages) */}
          <div>
            <h3 className="text-sm font-semibold text-[#1E293B] mb-1">
              Postavke v spustnem meniju »{offerLabel || 'Ponudba'}«
            </h3>
            <p className="text-xs text-[#526071] mb-3">
              Sprememba imena ali vrstnega reda se posodobi tudi na naslovni strani in na podstraneh.
            </p>
            <div className="space-y-2">
              {productList.map((product, idx) => (
                <div
                  key={product.id}
                  className="p-2.5 rounded-xl border border-[#E6E0D6] bg-[#FAF9F6] flex items-center gap-2.5"
                >
                  <span className="text-xs font-semibold text-[#D95D39] tabular-nums w-6 shrink-0">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <input
                    type="text"
                    value={product.navLabel}
                    onChange={(e) =>
                      setProductList((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, navLabel: e.target.value } : item
                        )
                      )
                    }
                    className="flex-1 rounded-lg border border-[#E6E0D6] bg-white px-3 py-1.5 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setProductList((prev) => moveItem(prev, idx, idx - 1))}
                      disabled={idx === 0}
                      className="p-1.5 rounded hover:bg-white disabled:opacity-35 text-[#526071]"
                      title="Premakni gor"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductList((prev) => moveItem(prev, idx, idx + 1))}
                      disabled={idx === productList.length - 1}
                      className="p-1.5 rounded hover:bg-white disabled:opacity-35 text-[#526071]"
                      title="Premakni dol"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#E6E0D6] bg-[#FAF9F6] flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#526071] hover:bg-[#F3EFE8] transition-colors"
          >
            Prekliči
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] text-white text-sm font-medium transition-colors"
          >
            Uporabi spremembe menija
          </button>
        </div>
      </div>
    </div>
  );
};

interface PasswordModalProps {
  open: boolean;
  currentPin: string;
  onClose: () => void;
  onSave: (nextPin: string) => void;
}

export const PasswordModal: React.FC<PasswordModalProps> = ({
  open,
  currentPin,
  onClose,
  onSave,
}) => {
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setOldPin('');
      setNewPin('');
      setConfirmPin('');
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (oldPin.trim() !== currentPin) {
      setError('Trenutno geslo / PIN koda ne drži.');
      return;
    }
    const cleaned = newPin.trim();
    if (cleaned.length < 4) {
      setError('Novo geslo / PIN koda mora vsebovati vsaj 4 znake.');
      return;
    }
    if (cleaned !== confirmPin.trim()) {
      setError('Novo geslo in potrditev se ne ujemata.');
      return;
    }
    onSave(cleaned);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#1E293B]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="password-modal-title"
    >
      <div className="w-full max-w-sm bg-white border border-[#E6E0D6] rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-[#D95D39]" aria-hidden="true" />
            <h2 id="password-modal-title" className="font-display text-xl text-[#1E293B]">
              Spremeni geslo / PIN
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#526071] hover:text-[#1E293B] rounded"
            aria-label="Zapri okno"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-2 text-xs text-[#526071]">
          Novo geslo se shrani v brskalnik in vključi tudi v izvoženo HTML datoteko.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#1E293B] mb-1">
              Trenutno geslo / PIN
            </label>
            <input
              type="password"
              value={oldPin}
              onChange={(e) => setOldPin(e.target.value)}
              className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1E293B] mb-1">
              Novo geslo / PIN (vsaj 4 znaki)
            </label>
            <input
              type="password"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1E293B] mb-1">
              Potrdi novo geslo / PIN
            </label>
            <input
              type="password"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value)}
              className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
            />
          </div>

          {error && <p className="text-xs font-medium text-[#B42318]">{error}</p>}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#526071] hover:bg-[#F3EFE8] transition-colors"
            >
              Prekliči
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] text-white text-sm font-medium transition-colors"
            >
              Shrani geslo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface EmailModalProps {
  open: boolean;
  currentEmail: string;
  onClose: () => void;
  onSave: (nextEmail: string) => void;
}

export const EmailModal: React.FC<EmailModalProps> = ({
  open,
  currentEmail,
  onClose,
  onSave,
}) => {
  const [nextEmail, setNextEmail] = useState(currentEmail);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setNextEmail(currentEmail);
      setError('');
    }
  }, [open, currentEmail]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleaned = nextEmail.trim();
    if (!cleaned || cleaned.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Prosimo, vnesite veljaven e-poštni naslov.');
      return;
    }
    onSave(cleaned);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#1E293B]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-[#E6E0D6] rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-[#D95D39]" aria-hidden="true" />
            <h2 id="email-modal-title" className="font-display text-xl text-[#1E293B]">
              E-pošta za povpraševanja
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#526071] hover:text-[#1E293B] rounded"
            aria-label="Zapri okno"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-[#526071]">
          Novi naslov se posodobi v kontaktni sekciji, nogi strani, v obrazcu za povpraševanje
          (prek FormSubmit in e-poštnega programa) ter v izvoženi HTML datoteki.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="admin-email-input" className="block text-xs font-medium text-[#1E293B] mb-1.5">
              Prejemni e-poštni naslov
            </label>
            <input
              id="admin-email-input"
              type="email"
              autoFocus
              required
              value={nextEmail}
              onChange={(e) => setNextEmail(e.target.value)}
              placeholder="vas.naslov@domena.si"
              className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]"
            />
          </div>

          <div className="rounded-xl bg-[#FAF9F6] border border-[#E6E0D6] p-3.5 text-xs leading-relaxed text-[#526071] space-y-1.5">
            <p>
              <strong className="text-[#1E293B]">Enkratna potrditev:</strong> Če naslov spremenite,
              ob prvem naslednjem povpraševanju na nov naslov prispe povezava za potrditev.
            </p>
            <p>
              <strong className="text-[#1E293B]">Za vse obiskovalce na živi strani:</strong> Po
              spremembi prenesite posodobljeno HTML datoteko ali posodobite nastavitev{' '}
              <span className="font-medium text-[#1E293B]">INQUIRY_TO_EMAIL</span> na strežniku
              (če uporabljate lastni SMTP/Resend).
            </p>
          </div>

          {error && <p className="text-xs font-medium text-[#B42318]">{error}</p>}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#526071] hover:bg-[#F3EFE8] transition-colors"
            >
              Prekliči
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] text-white text-sm font-medium transition-colors"
            >
              Shrani e-pošto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
