import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ArrowRight,
  Download,
  Save,
  LogOut,
  Search,
  RotateCcw,
  ImagePlus,
  Check,
  Menu,
  KeyRound,
  Mail,
} from 'lucide-react';
import {
  DEFAULT_SITE_CONTENT,
  SiteContent,
  ProductItem,
  ProductGroup,
  loadSiteContent,
  saveSiteContent,
  clearSiteContent,
} from './data/siteContent';
import { generateStandaloneHtml } from './utils/exportHtml';
import { Header } from './components/Header';
import { BrandMark } from './components/BrandMark';
import { Reveal } from './components/Reveal';
import { EditableText } from './components/EditableText';
import { ProductMedia } from './components/ProductMedia';
import { ProductSubpage } from './components/ProductSubpage';
import { ThermalComparison } from './components/ThermalComparison';
import { ContactSection } from './components/ContactSection';
import {
  PinModal,
  ImageModal,
  SeoModal,
  ConfirmResetModal,
  MenuModal,
  PasswordModal,
  EmailModal,
} from './components/AdminModals';

type ImageTarget =
  | { kind: 'hero'; label: string; currentUrl: string }
  | { kind: 'logo'; label: string; currentUrl: string }
  | { kind: 'product'; productId: string; label: string; currentUrl: string };

type OfferFilter = 'all' | ProductGroup;

function parseActiveProductFromHash(products: ProductItem[]): string | null {
  const hash = window.location.hash;
  if (hash.startsWith('#/ponudba/')) {
    const slug = hash.replace('#/ponudba/', '').split('?')[0].trim();
    if (products.some((p) => p.id === slug)) return slug;
  }
  return null;
}

export default function App() {
  const [content, setContent] = useState<SiteContent>(() => loadSiteContent());
  const [activeProductId, setActiveProductId] = useState<string | null>(() =>
    parseActiveProductFromHash(loadSiteContent().productsSection.items)
  );
  const [offerFilter, setOfferFilter] = useState<OfferFilter>('all');
  const [selectedProduct, setSelectedProduct] = useState<string>(
    () => loadSiteContent().productsSection.items[0].title
  );

  // Hidden Admin mode state (unlocked by 3 rapid clicks on "Libo d.o.o." in footer)
  const [isAdmin, setIsAdmin] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinError, setPinError] = useState('');
  const [seoModalOpen, setSeoModalOpen] = useState(false);
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [imageTarget, setImageTarget] = useState<ImageTarget | null>(null);
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);
  const footerClickTimestampsRef = useRef<number[]>([]);

  const handleFooterAdminClick = () => {
    const now = Date.now();
    const recent = footerClickTimestampsRef.current.filter((ts) => now - ts <= 1500);
    recent.push(now);
    footerClickTimestampsRef.current = recent;

    if (recent.length >= 3) {
      footerClickTimestampsRef.current = [];
      setPinError('');
      setPinModalOpen(true);
    }
  };

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    window.setTimeout(() => setToast(null), 3600);
  }, []);

  // Sync browser hash navigation (Back / Forward)
  useEffect(() => {
    const onHashChange = () => {
      const matched = parseActiveProductFromHash(content.productsSection.items);
      setActiveProductId(matched);
      if (matched) {
        const prod = content.productsSection.items.find((p) => p.id === matched);
        if (prod) setSelectedProduct(prod.title);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [content.productsSection.items]);

  // Keep live document SEO <title> and <meta name="description"> synced
  useEffect(() => {
    const activeProd = activeProductId
      ? content.productsSection.items.find((p) => p.id === activeProductId)
      : null;
    const nextTitle = activeProd
      ? `${activeProd.title} | Infra Viva`
      : content.seo.title;
    document.title = nextTitle;

    const nextDesc = activeProd ? activeProd.description : content.seo.description;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', nextDesc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', nextTitle);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', nextDesc);
  }, [activeProductId, content.productsSection.items, content.seo.title, content.seo.description]);

  // Navigation helpers
  const handleOpenProductPage = (productId: string) => {
    const prod = content.productsSection.items.find((p) => p.id === productId);
    if (!prod) return;
    setSelectedProduct(prod.title);
    setActiveProductId(productId);
    window.history.pushState(null, '', `#/ponudba/${productId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = (sectionId?: string) => {
    const wasOnSubpage = Boolean(activeProductId);
    setActiveProductId(null);
    window.history.pushState(null, '', sectionId ? `#${sectionId}` : '#/');

    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const delay = wasOnSubpage ? 90 : 0;
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, delay);
  };

  const handleQuickInquiry = (productTitle: string) => {
    setSelectedProduct(productTitle);
    document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Content updaters
  const updateProduct = (id: string, patch: Partial<ProductItem>) => {
    setContent((prev) => ({
      ...prev,
      productsSection: {
        ...prev.productsSection,
        items: prev.productsSection.items.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      },
    }));
  };

  // Admin handlers
  const handlePinSubmit = (enteredPin: string) => {
    if (enteredPin === content.adminPin) {
      setIsAdmin(true);
      setPinModalOpen(false);
      setPinError('');
      showToast('Admin način je aktiviran. Besedila in slike lahko urejate neposredno.');
    } else {
      setPinError('Napačno geslo / PIN koda. Poskusite znova.');
    }
  };

  const handleSaveChanges = () => {
    const result = saveSiteContent(content);
    if (result.ok) {
      showToast('Vse spremembe so shranjene v vaš brskalnik.');
    } else {
      showToast(result.error || 'Napaka pri shranjevanju.', true);
    }
  };

  const handleExportHtml = () => {
    const html = generateStandaloneHtml(content);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'infraviva-posodobljeno.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Datoteka infraviva-posodobljeno.html je prenesena.');
  };

  const handleReset = () => {
    clearSiteContent();
    const fresh = structuredClone(DEFAULT_SITE_CONTENT);
    setContent(fresh);
    setSelectedProduct(fresh.productsSection.items[0].title);
    showToast('Vsebina je bila povrnjena na privzeto stanje.');
  };

  const handleSaveImageTarget = (nextUrl: string) => {
    if (!imageTarget) return;
    if (imageTarget.kind === 'hero') {
      setContent((prev) => ({ ...prev, hero: { ...prev.hero, image: nextUrl } }));
    } else if (imageTarget.kind === 'logo') {
      setContent((prev) => ({ ...prev, brand: { ...prev.brand, logoImage: nextUrl } }));
    } else {
      updateProduct(imageTarget.productId, { image: nextUrl });
    }
    showToast('Slika posodobljena. Ne pozabite klikniti »Shrani spremembe«.');
  };

  const activeProduct = activeProductId
    ? content.productsSection.items.find((p) => p.id === activeProductId) ?? null
    : null;

  const filteredProducts =
    offerFilter === 'all'
      ? content.productsSection.items
      : content.productsSection.items.filter((item) => item.group === offerFilter);

  const featuredProducts = filteredProducts.filter((p) => p.featured);
  const gridProducts = filteredProducts.filter((p) => !p.featured);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1E293B]">
      {/* Hidden Admin Top Bar */}
      {isAdmin && (
        <div className="relative lg:sticky lg:top-0 z-50 bg-[#1E293B] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-[44px] py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="text-xs sm:text-sm font-medium flex items-center gap-2 whitespace-nowrap">
              <span className="font-semibold text-[#F4A68E]">Admin način aktiven</span>
              <span className="hidden sm:inline text-white/60">·</span>
              <span className="hidden sm:inline text-xs text-white/75">
                Kliknite besedila za urejanje ali »Zamenjaj sliko«
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMenuModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors whitespace-nowrap"
              >
                <Menu className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Meni</span>
              </button>
              <button
                type="button"
                onClick={() => setSeoModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                <span>SEO</span>
              </button>
              <button
                type="button"
                onClick={() => setEmailModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>E-pošta</span>
              </button>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors whitespace-nowrap"
              >
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Geslo</span>
              </button>
              <button
                type="button"
                onClick={handleSaveChanges}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#D95D39] hover:bg-[#BF4A28] text-xs font-medium transition-colors whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Shrani spremembe</span>
              </button>
              <button
                type="button"
                onClick={handleExportHtml}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white text-[#1E293B] hover:bg-[#F3EFE8] text-xs font-medium transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Izvozi posodobljeno HTML kodo</span>
              </button>
              <button
                type="button"
                onClick={() => setResetModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors whitespace-nowrap"
                title="Ponastavi na privzeto"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsAdmin(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Izhod</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header with 2x scaled logo and subpage dropdown */}
      <Header
        brandName={content.brand.name}
        logoImage={content.brand.logoImage}
        quickPhoneLabel={content.brand.quickPhoneLabel}
        quickPhoneHref={content.brand.quickPhoneHref}
        navigation={content.navigation}
        products={content.productsSection.items}
        activeProductId={activeProductId}
        isAdmin={isAdmin}
        adminBarOffset={isAdmin}
        onGoHome={handleGoHome}
        onOpenProductPage={handleOpenProductPage}
        onEditLogoImage={() =>
          setImageTarget({
            kind: 'logo',
            label: 'Logotip v glavi in nogi strani (Infra Viva)',
            currentUrl: content.brand.logoImage,
          })
        }
      />

      <main id="vrh" className="flex-1">
        {activeProduct ? (
          <ProductSubpage
            product={activeProduct}
            allProducts={content.productsSection.items}
            heaterComponents={content.heaterComponents}
            brandName={content.brand.name}
            logoImage={content.brand.logoImage}
            contact={content.contact}
            isAdmin={isAdmin}
            onGoHome={handleGoHome}
            onOpenProductPage={handleOpenProductPage}
            onUpdateProduct={updateProduct}
            onUpdateHeaterComponents={(nextItems) =>
              setContent((prev) => ({ ...prev, heaterComponents: nextItems }))
            }
            onUpdateContact={(patch) =>
              setContent((prev) => ({ ...prev, contact: { ...prev.contact, ...patch } }))
            }
            onReplaceProductImage={(prod) =>
              setImageTarget({
                kind: 'product',
                productId: prod.id,
                label: `${prod.index}. ${prod.title}`,
                currentUrl: prod.image,
              })
            }
            onSelectInquiryProduct={setSelectedProduct}
          />
        ) : (
          <div className="animate-page-enter">
            {/* HERO SECTION */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-12 sm:pt-10 sm:pb-14 lg:pt-14 lg:pb-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 min-w-0 flex flex-col justify-center">
                  <EditableText
                    as="h1"
                    value={content.hero.headline}
                    onChange={(v) => setContent((p) => ({ ...p, hero: { ...p.hero, headline: v } }))}
                    isAdmin={isAdmin}
                    className="font-display text-[clamp(1.85rem,4.1vw,3.5rem)] leading-[1.08] tracking-tight text-[#1E293B]"
                  />
                  <EditableText
                    as="p"
                    multiline
                    value={content.hero.subheadline}
                    onChange={(v) => setContent((p) => ({ ...p, hero: { ...p.hero, subheadline: v } }))}
                    isAdmin={isAdmin}
                    className="mt-4 sm:mt-5 font-display text-lg sm:text-2xl leading-snug text-[#D95D39] max-w-xl"
                  />

                  <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
                    <a
                      href="#ponudba"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] w-full sm:w-auto rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] text-white text-sm font-medium transition-colors whitespace-nowrap group"
                    >
                      <span>{content.hero.primaryCta}</span>
                      <ArrowRight
                        className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>
                    <a
                      href="#kontakt"
                      className="inline-flex items-center justify-center px-5 py-3 min-h-[46px] w-full sm:w-auto rounded-lg border border-[#E6E0D6] bg-white hover:border-[#1E293B]/35 text-[#1E293B] text-sm font-medium transition-colors whitespace-nowrap"
                    >
                      {content.hero.secondaryCta}
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-6 min-w-0">
                  <div className="relative w-full min-h-[220px] sm:min-h-[280px] aspect-[16/10] lg:aspect-auto lg:h-full rounded-2xl overflow-hidden bg-[#EFE9DF] border border-[#E6E0D6] shadow-[0_20px_50px_-24px_rgba(30,41,59,0.2)] group">
                    {content.hero.image ? (
                      <img
                        src={content.hero.image}
                        alt={content.hero.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-sm text-[#526071]">
                        Prostor za glavno fotografijo Infra Viva
                      </div>
                    )}
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() =>
                          setImageTarget({
                            kind: 'hero',
                            label: 'Glavna naslovna fotografija (Hero)',
                            currentUrl: content.hero.image,
                          })
                        }
                        className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E293B]/90 hover:bg-[#1E293B] text-white text-xs font-medium shadow-md backdrop-blur-sm transition-colors"
                      >
                        <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Zamenjaj sliko</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 4-column core principle strip */}
              <Reveal className="mt-12 pt-8 border-t border-[#E6E0D6] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
                {content.hero.principles.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`${
                      idx > 0
                        ? 'pt-5 sm:pt-0 lg:pl-7 border-t sm:border-t-0 lg:border-l border-[#E6E0D6]'
                        : ''
                    }`}
                  >
                    <EditableText
                      as="div"
                      value={item.value}
                      onChange={(v) =>
                        setContent((prev) => ({
                          ...prev,
                          hero: {
                            ...prev.hero,
                            principles: prev.hero.principles.map((p) =>
                              p.id === item.id ? { ...p, value: v } : p
                            ),
                          },
                        }))
                      }
                      isAdmin={isAdmin}
                      className="font-display text-2xl sm:text-[26px] text-[#1E293B] tabular-nums"
                    />
                    <EditableText
                      as="div"
                      value={item.label}
                      onChange={(v) =>
                        setContent((prev) => ({
                          ...prev,
                          hero: {
                            ...prev.hero,
                            principles: prev.hero.principles.map((p) =>
                              p.id === item.id ? { ...p, label: v } : p
                            ),
                          },
                        }))
                      }
                      isAdmin={isAdmin}
                      className="mt-1 text-sm font-semibold text-[#1E293B]"
                    />
                    <EditableText
                      as="p"
                      value={item.detail}
                      onChange={(v) =>
                        setContent((prev) => ({
                          ...prev,
                          hero: {
                            ...prev.hero,
                            principles: prev.hero.principles.map((p) =>
                              p.id === item.id ? { ...p, detail: v } : p
                            ),
                          },
                        }))
                      }
                      isAdmin={isAdmin}
                      className="mt-0.5 text-xs leading-relaxed text-[#526071]"
                    />
                  </div>
                ))}
              </Reveal>
            </section>

            {/* DEDICATED SPOTLIGHT — INFRA VIVA CIRCLE: Infrardeča kabina brez sten */}
            <section
              id="circle"
              className="scroll-mt-24 lg:scroll-mt-36 py-12 sm:py-16 lg:py-24 bg-white border-t border-[#E6E0D6]"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
                  <div className="lg:col-span-7 min-w-0 space-y-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <BrandMark
                          src={content.brand.logoImage}
                          brandName={content.brand.name}
                          size="section-sm"
                        />
                        <span aria-hidden="true" className="hidden sm:inline text-[#E6E0D6]">
                          |
                        </span>
                        <EditableText
                          as="div"
                          value={content.circleSection.kicker}
                          onChange={(v) =>
                            setContent((p) => ({
                              ...p,
                              circleSection: { ...p.circleSection, kicker: v },
                            }))
                          }
                          isAdmin={isAdmin}
                          className="text-xs font-medium text-[#D95D39]"
                        />
                      </div>

                      <EditableText
                        as="h2"
                        value={content.circleSection.heading}
                        onChange={(v) =>
                          setContent((p) => ({
                            ...p,
                            circleSection: { ...p.circleSection, heading: v },
                          }))
                        }
                        isAdmin={isAdmin}
                        className="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl text-[#1E293B] tracking-tight leading-tight"
                      />
                    </div>

                    <div className="space-y-4 text-[15.5px] leading-relaxed text-[#526071] max-w-2xl">
                      <EditableText
                        as="p"
                        multiline
                        value={content.circleSection.paragraph1}
                        onChange={(v) =>
                          setContent((p) => ({
                            ...p,
                            circleSection: { ...p.circleSection, paragraph1: v },
                          }))
                        }
                        isAdmin={isAdmin}
                      />
                      <EditableText
                        as="p"
                        multiline
                        value={content.circleSection.paragraph2}
                        onChange={(v) =>
                          setContent((p) => ({
                            ...p,
                            circleSection: { ...p.circleSection, paragraph2: v },
                          }))
                        }
                        isAdmin={isAdmin}
                        className="text-[#1E293B]/90"
                      />
                    </div>

                    <div className="pt-4 border-t border-[#E6E0D6]">
                      <EditableText
                        as="h3"
                        value={content.circleSection.reasonsTitle}
                        onChange={(v) =>
                          setContent((p) => ({
                            ...p,
                            circleSection: { ...p.circleSection, reasonsTitle: v },
                          }))
                        }
                        isAdmin={isAdmin}
                        className="font-display text-2xl text-[#1E293B]"
                      />

                      <ul className="mt-5 space-y-4">
                        {content.circleSection.reasons.map((reason, idx) => (
                          <li key={reason.id} className="flex items-start gap-3">
                            <Check
                              className="w-4 h-4 text-[#D95D39] mt-1 shrink-0"
                              aria-hidden="true"
                            />
                            <p className="text-[15px] leading-relaxed text-[#526071]">
                              <EditableText
                                as="span"
                                value={reason.title}
                                onChange={(v) =>
                                  setContent((p) => ({
                                    ...p,
                                    circleSection: {
                                      ...p.circleSection,
                                      reasons: p.circleSection.reasons.map((item, i) =>
                                        i === idx ? { ...item, title: v } : item
                                      ),
                                    },
                                  }))
                                }
                                isAdmin={isAdmin}
                                className="font-semibold text-[#1E293B]"
                              />
                              <span className="font-semibold text-[#1E293B]">: </span>
                              <EditableText
                                as="span"
                                value={reason.description}
                                onChange={(v) =>
                                  setContent((p) => ({
                                    ...p,
                                    circleSection: {
                                      ...p.circleSection,
                                      reasons: p.circleSection.reasons.map((item, i) =>
                                        i === idx ? { ...item, description: v } : item
                                      ),
                                    },
                                  }))
                                }
                                isAdmin={isAdmin}
                              />
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 pt-2">
                      <button
                        type="button"
                        onClick={() => handleOpenProductPage('circel-brez-sten')}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] w-full sm:w-auto rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] text-white text-sm font-medium transition-colors text-center leading-snug"
                      >
                        <span>Podrobneje o INFRA VIVA CIRCLE</span>
                        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickInquiry(content.productsSection.items[0].title)
                        }
                        className="inline-flex items-center justify-center px-5 py-3 min-h-[46px] w-full sm:w-auto rounded-lg border border-[#E6E0D6] bg-white hover:border-[#1E293B]/35 text-[#1E293B] text-sm font-medium transition-colors whitespace-nowrap"
                      >
                        Pošlji povpraševanje
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5 min-w-0 space-y-6">
                    <div className="w-full rounded-2xl overflow-hidden border border-[#E6E0D6] bg-[#F3EFE8] aspect-[4/3] shadow-[0_18px_44px_-22px_rgba(30,41,59,0.18)]">
                      <img
                        src={content.productsSection.items[0].image}
                        alt={content.productsSection.items[0].imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="w-full rounded-2xl bg-[#FAF9F6] border border-[#E6E0D6] p-5 sm:p-7">
                      <EditableText
                        as="h3"
                        value={content.circleSection.whereTitle}
                        onChange={(v) =>
                          setContent((p) => ({
                            ...p,
                            circleSection: { ...p.circleSection, whereTitle: v },
                          }))
                        }
                        isAdmin={isAdmin}
                        className="font-display text-xl text-[#1E293B]"
                      />
                      <EditableText
                        as="p"
                        multiline
                        value={content.circleSection.whereBody}
                        onChange={(v) =>
                          setContent((p) => ({
                            ...p,
                            circleSection: { ...p.circleSection, whereBody: v },
                          }))
                        }
                        isAdmin={isAdmin}
                        className="mt-2.5 text-[15px] leading-relaxed text-[#526071]"
                      />
                    </div>
                  </div>
                </Reveal>
              </div>
            </section>

            {/* PRODUCTS SECTION — 5 CATEGORIES / 10 PROGRAMS WITH SUBPAGES */}
            <section
              id="ponudba"
              className="scroll-mt-24 lg:scroll-mt-36 py-12 sm:py-16 lg:py-24 bg-[#F3EFE8]/65 border-y border-[#E6E0D6]"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                  <div className="max-w-2xl">
                    {/* Single brand logo signature in Offer section */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <BrandMark
                        src={content.brand.logoImage}
                        brandName={content.brand.name}
                        size="section-sm"
                      />
                      <span aria-hidden="true" className="hidden sm:inline text-[#E6E0D6]">
                        |
                      </span>
                      <EditableText
                        as="div"
                        value={content.productsSection.kicker}
                        onChange={(v) =>
                          setContent((p) => ({
                            ...p,
                            productsSection: { ...p.productsSection, kicker: v },
                          }))
                        }
                        isAdmin={isAdmin}
                        className="text-xs font-medium text-[#D95D39]"
                      />
                    </div>

                    <EditableText
                      as="h2"
                      value={content.productsSection.heading}
                      onChange={(v) =>
                        setContent((p) => ({
                          ...p,
                          productsSection: { ...p.productsSection, heading: v },
                        }))
                      }
                      isAdmin={isAdmin}
                      className="mt-3 font-display text-3xl sm:text-4xl text-[#1E293B] tracking-tight"
                    />
                    <EditableText
                      as="p"
                      multiline
                      value={content.productsSection.intro}
                      onChange={(v) =>
                        setContent((p) => ({
                          ...p,
                          productsSection: { ...p.productsSection, intro: v },
                        }))
                      }
                      isAdmin={isAdmin}
                      className="mt-3.5 text-[15px] leading-relaxed text-[#526071]"
                    />
                  </div>

                  {/* Interactive category filter controls matching exact 5 groups */}
                  <div
                    className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1 p-1 rounded-xl bg-white border border-[#E6E0D6] w-full sm:w-auto self-start lg:self-auto"
                    role="tablist"
                    aria-label="Filtriranje ponudbe"
                  >
                    {(
                      [
                        { key: 'all', label: `Vsi (${content.productsSection.items.length})` },
                        {
                          key: 'kabine',
                          label: `Infra kabine (${content.productsSection.items.filter((i) => i.group === 'kabine').length})`,
                        },
                        {
                          key: 'mobi',
                          label: `MOBI grelci (${content.productsSection.items.filter((i) => i.group === 'mobi').length})`,
                        },
                        {
                          key: 'grelci',
                          label: `Infra grelci (${content.productsSection.items.filter((i) => i.group === 'grelci').length})`,
                        },
                        {
                          key: 'nadgradnja',
                          label: `Nadgradnja savn (${content.productsSection.items.filter((i) => i.group === 'nadgradnja').length})`,
                        },
                        {
                          key: 'dodatki',
                          label: `Dodatki (${content.productsSection.items.filter((i) => i.group === 'dodatki').length})`,
                        },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={offerFilter === tab.key}
                        onClick={() => setOfferFilter(tab.key)}
                        className={`px-2.5 sm:px-3 py-1.5 min-h-[40px] flex items-center justify-center text-center leading-tight rounded-lg text-xs font-medium transition-colors ${
                          offerFilter === tab.key
                            ? 'bg-[#D95D39] text-white'
                            : 'text-[#526071] hover:text-[#1E293B] hover:bg-[#FAF9F6]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Flagship Horizontal Showcases */}
                {featuredProducts.length > 0 && (
                  <div className="mt-12 space-y-8">
                    {featuredProducts.map((product, idx) => (
                      <Reveal key={product.id} delayMs={idx * 40}>
                        <article
                          id={`izdelek-${product.id}`}
                          className={`scroll-mt-28 group card-interactive flex flex-col ${
                            idx % 2 === 1 ? 'lg:flex-row-reverse' : 'lg:flex-row'
                          } items-stretch bg-white border border-[#E6E0D6] rounded-2xl overflow-hidden`}
                        >
                          <div
                            role="link"
                            tabIndex={0}
                            onClick={() => handleOpenProductPage(product.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleOpenProductPage(product.id);
                              }
                            }}
                            className="lg:w-1/2 flex text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D95D39]"
                            aria-label={`Odpri podstran ${product.title}`}
                          >
                            <ProductMedia
                              src={product.image}
                              alt={product.imageAlt}
                              label={product.shortTitle}
                              illustrationKey={product.illustrationKey}
                              isAdmin={isAdmin}
                              aspectClass="w-full min-h-[260px] aspect-[4/3] lg:aspect-auto lg:h-full"
                              onReplaceImage={() =>
                                setImageTarget({
                                  kind: 'product',
                                  productId: product.id,
                                  label: `${product.index}. ${product.title}`,
                                  currentUrl: product.image,
                                })
                              }
                            />
                          </div>

                          <div className="lg:w-1/2 p-5 sm:p-9 lg:p-12 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center gap-2 text-xs text-[#526071] tabular-nums">
                                <span className="font-semibold text-[#D95D39]">
                                  {product.index}.
                                </span>
                                <span aria-hidden="true">·</span>
                                <EditableText
                                  value={product.category}
                                  onChange={(v) => updateProduct(product.id, { category: v })}
                                  isAdmin={isAdmin}
                                />
                              </div>

                              <EditableText
                                as="h3"
                                value={product.title}
                                onChange={(v) => updateProduct(product.id, { title: v })}
                                isAdmin={isAdmin}
                                className="mt-3 font-display text-2xl sm:text-3xl text-[#1E293B] tracking-tight"
                              />

                              <EditableText
                                as="p"
                                value={product.subtitle}
                                onChange={(v) => updateProduct(product.id, { subtitle: v })}
                                isAdmin={isAdmin}
                                className="mt-2 text-base font-medium text-[#1E293B]/80"
                              />

                              <EditableText
                                as="p"
                                multiline
                                value={product.description}
                                onChange={(v) => updateProduct(product.id, { description: v })}
                                isAdmin={isAdmin}
                                className="mt-4 text-[15px] leading-relaxed text-[#526071]"
                              />

                              <ul className="mt-6 space-y-2.5">
                                {product.highlights.map((highlight, hIdx) => (
                                  <li
                                    key={hIdx}
                                    className="flex items-start gap-2.5 text-sm text-[#526071]"
                                  >
                                    <Check
                                      className="w-4 h-4 text-[#D95D39] mt-0.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <EditableText
                                      value={highlight}
                                      onChange={(v) =>
                                        updateProduct(product.id, {
                                          highlights: product.highlights.map((item, i) =>
                                            i === hIdx ? v : item
                                          ),
                                        })
                                      }
                                      isAdmin={isAdmin}
                                      className="flex-1"
                                    />
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="mt-7 sm:mt-8 pt-6 border-t border-[#E6E0D6] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
                              <button
                                type="button"
                                onClick={() => handleOpenProductPage(product.id)}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 min-h-[44px] w-full sm:w-auto rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] text-white text-sm font-medium transition-colors"
                              >
                                <span>{content.productsSection.ctaLabel}</span>
                                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickInquiry(product.title)}
                                className="inline-flex items-center justify-center px-5 py-3 sm:py-2.5 min-h-[44px] w-full sm:w-auto rounded-lg border border-[#E6E0D6] bg-white hover:border-[#1E293B]/35 text-[#1E293B] text-sm font-medium transition-colors whitespace-nowrap"
                              >
                                Povpraševanje
                              </button>
                            </div>
                          </div>
                        </article>
                      </Reveal>
                    ))}
                  </div>
                )}

                {/* Balanced 2-Column Grid (expands cleanly when filtering a single item) */}
                {gridProducts.length > 0 && (
                  <div
                    className={`mt-8 grid gap-8 ${
                      gridProducts.length === 1 ? 'md:grid-cols-1 max-w-3xl' : 'md:grid-cols-2'
                    }`}
                  >
                    {gridProducts.map((product, idx) => (
                      <Reveal key={product.id} delayMs={idx * 50} className="flex">
                        <article
                          id={`izdelek-${product.id}`}
                          className="scroll-mt-28 group card-interactive flex flex-col w-full bg-white border border-[#E6E0D6] rounded-2xl overflow-hidden"
                        >
                          <div
                            role="link"
                            tabIndex={0}
                            onClick={() => handleOpenProductPage(product.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleOpenProductPage(product.id);
                              }
                            }}
                            className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D95D39]"
                            aria-label={`Odpri podstran ${product.title}`}
                          >
                            <ProductMedia
                              src={product.image}
                              alt={product.imageAlt}
                              label={product.shortTitle}
                              illustrationKey={product.illustrationKey}
                              isAdmin={isAdmin}
                              aspectClass="aspect-[4/3] w-full"
                              onReplaceImage={() =>
                                setImageTarget({
                                  kind: 'product',
                                  productId: product.id,
                                  label: `${product.index}. ${product.title}`,
                                  currentUrl: product.image,
                                })
                              }
                            />
                          </div>

                          <div className="p-5 sm:p-8 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center gap-2 text-xs text-[#526071] tabular-nums">
                                <span className="font-semibold text-[#D95D39]">
                                  {product.index}.
                                </span>
                                <span aria-hidden="true">·</span>
                                <EditableText
                                  value={product.category}
                                  onChange={(v) => updateProduct(product.id, { category: v })}
                                  isAdmin={isAdmin}
                                />
                              </div>

                              <EditableText
                                as="h3"
                                value={product.title}
                                onChange={(v) => updateProduct(product.id, { title: v })}
                                isAdmin={isAdmin}
                                className="mt-2.5 font-display text-2xl text-[#1E293B] tracking-tight"
                              />

                              <EditableText
                                as="p"
                                value={product.subtitle}
                                onChange={(v) => updateProduct(product.id, { subtitle: v })}
                                isAdmin={isAdmin}
                                className="mt-1.5 text-sm font-medium text-[#1E293B]/80"
                              />

                              <EditableText
                                as="p"
                                multiline
                                value={product.description}
                                onChange={(v) => updateProduct(product.id, { description: v })}
                                isAdmin={isAdmin}
                                className="mt-3.5 text-[14.5px] leading-relaxed text-[#526071]"
                              />

                              <ul className="mt-5 space-y-2">
                                {product.highlights.map((highlight, hIdx) => (
                                  <li
                                    key={hIdx}
                                    className="flex items-start gap-2.5 text-sm text-[#526071]"
                                  >
                                    <Check
                                      className="w-4 h-4 text-[#D95D39] mt-0.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <EditableText
                                      value={highlight}
                                      onChange={(v) =>
                                        updateProduct(product.id, {
                                          highlights: product.highlights.map((item, i) =>
                                            i === hIdx ? v : item
                                          ),
                                        })
                                      }
                                      isAdmin={isAdmin}
                                      className="flex-1"
                                    />
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="mt-6 sm:mt-7 pt-5 border-t border-[#E6E0D6] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
                              <button
                                type="button"
                                onClick={() => handleOpenProductPage(product.id)}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 min-h-[44px] w-full sm:w-auto rounded-lg border border-[#D95D39] text-[#D95D39] hover:bg-[#D95D39] hover:text-white text-sm font-medium transition-colors"
                              >
                                <span>{content.productsSection.ctaLabel}</span>
                                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickInquiry(product.title)}
                                className="inline-flex items-center justify-center px-5 py-3 sm:py-2.5 min-h-[44px] w-full sm:w-auto rounded-lg border border-[#E6E0D6] bg-white hover:border-[#1E293B]/35 text-[#1E293B] text-sm font-medium transition-colors whitespace-nowrap"
                              >
                                Povpraševanje
                              </button>
                            </div>
                          </div>
                        </article>
                      </Reveal>
                    ))}
                  </div>
                )}

                {/* Dynamic 3-step process strip */}
                <Reveal className="mt-14 pt-10 border-t border-[#E6E0D6]">
                  <div className="grid md:grid-cols-3 gap-8">
                    {content.processSteps.map((step) => (
                      <div key={step.index} className="space-y-2">
                        <span className="font-display text-2xl text-[#D95D39] tabular-nums">
                          {step.index}.
                        </span>
                        <h3 className="font-display text-xl text-[#1E293B]">{step.title}</h3>
                        <p className="text-sm leading-relaxed text-[#526071]">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </Reveal>
              </div>
            </section>

            {/* THERMAL SCIENCE SECTION */}
            <section id="znanost" className="scroll-mt-36 py-16 lg:py-24">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Reveal className="max-w-2xl">
                  {/* Single brand logo signature in Science section */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <BrandMark
                      src={content.brand.logoImage}
                      brandName={content.brand.name}
                      size="section-sm"
                    />
                    <span aria-hidden="true" className="hidden sm:inline text-[#E6E0D6]">
                      |
                    </span>
                    <EditableText
                      as="div"
                      value={content.scienceSection.kicker}
                      onChange={(v) =>
                        setContent((p) => ({
                          ...p,
                          scienceSection: { ...p.scienceSection, kicker: v },
                        }))
                      }
                      isAdmin={isAdmin}
                      className="text-xs font-medium text-[#D95D39]"
                    />
                  </div>
                  <EditableText
                    as="h2"
                    value={content.scienceSection.heading}
                    onChange={(v) =>
                      setContent((p) => ({
                        ...p,
                        scienceSection: { ...p.scienceSection, heading: v },
                      }))
                    }
                    isAdmin={isAdmin}
                    className="mt-3 font-display text-3xl sm:text-4xl text-[#1E293B] tracking-tight"
                  />
                  <EditableText
                    as="p"
                    multiline
                    value={content.scienceSection.intro}
                    onChange={(v) =>
                      setContent((p) => ({
                        ...p,
                        scienceSection: { ...p.scienceSection, intro: v },
                      }))
                    }
                    isAdmin={isAdmin}
                    className="mt-4 text-[15px] leading-relaxed text-[#526071]"
                  />
                </Reveal>

                <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-9">
                  {content.scienceSection.pillars.map((pillar, idx) => (
                    <Reveal key={pillar.id} delayMs={idx * 55}>
                      <div className="pt-6 border-t border-[#E6E0D6]">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-xs font-medium text-[#526071] tabular-nums">
                            {pillar.index}.
                          </span>
                          <div className="font-display text-2xl text-[#D95D39] tabular-nums">
                            <EditableText
                              value={pillar.metric}
                              onChange={(v) =>
                                setContent((prev) => ({
                                  ...prev,
                                  scienceSection: {
                                    ...prev.scienceSection,
                                    pillars: prev.scienceSection.pillars.map((item) =>
                                      item.id === pillar.id ? { ...item, metric: v } : item
                                    ),
                                  },
                                }))
                              }
                              isAdmin={isAdmin}
                            />{' '}
                            <span className="font-sans text-xs font-medium text-[#526071]">
                              {pillar.metricUnit}
                            </span>
                          </div>
                        </div>
                        <EditableText
                          as="h3"
                          value={pillar.title}
                          onChange={(v) =>
                            setContent((prev) => ({
                              ...prev,
                              scienceSection: {
                                ...prev.scienceSection,
                                pillars: prev.scienceSection.pillars.map((item) =>
                                  item.id === pillar.id ? { ...item, title: v } : item
                                ),
                              },
                            }))
                          }
                          isAdmin={isAdmin}
                          className="mt-3 font-display text-xl text-[#1E293B]"
                        />
                        <EditableText
                          as="p"
                          multiline
                          value={pillar.description}
                          onChange={(v) =>
                            setContent((prev) => ({
                              ...prev,
                              scienceSection: {
                                ...prev.scienceSection,
                                pillars: prev.scienceSection.pillars.map((item) =>
                                  item.id === pillar.id ? { ...item, description: v } : item
                                ),
                              },
                            }))
                          }
                          isAdmin={isAdmin}
                          className="mt-2.5 text-sm leading-relaxed text-[#526071]"
                        />
                      </div>
                    </Reveal>
                  ))}
                </div>

                <ThermalComparison />
              </div>
            </section>

            {/* ABOUT / ADVISORY SECTION */}
            <section
              id="o-nas"
              className="scroll-mt-36 py-14 lg:py-20 bg-[#F3EFE8]/65 border-y border-[#E6E0D6]"
            >
              <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-7 min-w-0">
                  {/* Single brand logo signature in About section */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <BrandMark
                      src={content.brand.logoImage}
                      brandName={content.brand.name}
                      size="section-sm"
                    />
                    <span aria-hidden="true" className="hidden sm:inline text-[#E6E0D6]">
                      |
                    </span>
                    <EditableText
                      as="div"
                      value={content.aboutSection.kicker}
                      onChange={(v) =>
                        setContent((p) => ({
                          ...p,
                          aboutSection: { ...p.aboutSection, kicker: v },
                        }))
                      }
                      isAdmin={isAdmin}
                      className="text-xs font-medium text-[#D95D39]"
                    />
                  </div>
                  <EditableText
                    as="h2"
                    value={content.aboutSection.heading}
                    onChange={(v) =>
                      setContent((p) => ({
                        ...p,
                        aboutSection: { ...p.aboutSection, heading: v },
                      }))
                    }
                    isAdmin={isAdmin}
                    className="mt-3 font-display text-3xl text-[#1E293B] tracking-tight"
                  />
                  <EditableText
                    as="p"
                    multiline
                    value={content.aboutSection.body}
                    onChange={(v) =>
                      setContent((p) => ({
                        ...p,
                        aboutSection: { ...p.aboutSection, body: v },
                      }))
                    }
                    isAdmin={isAdmin}
                    className="mt-4 text-[15px] leading-relaxed text-[#526071] max-w-2xl"
                  />
                </div>

                <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E6E0D6] p-6 sm:p-8">
                  <EditableText
                    as="h3"
                    value={content.aboutSection.noteTitle}
                    onChange={(v) =>
                      setContent((p) => ({
                        ...p,
                        aboutSection: { ...p.aboutSection, noteTitle: v },
                      }))
                    }
                    isAdmin={isAdmin}
                    className="font-display text-lg text-[#1E293B]"
                  />
                  <EditableText
                    as="p"
                    multiline
                    value={content.aboutSection.noteBody}
                    onChange={(v) =>
                      setContent((p) => ({
                        ...p,
                        aboutSection: { ...p.aboutSection, noteBody: v },
                      }))
                    }
                    isAdmin={isAdmin}
                    className="mt-2.5 text-sm leading-relaxed text-[#526071]"
                  />
                </div>
              </Reveal>
            </section>

            {/* CONTACT & INQUIRY SECTION */}
            <ContactSection
              contact={content.contact}
              products={content.productsSection.items}
              selectedProduct={selectedProduct}
              isAdmin={isAdmin}
              brandName={content.brand.name}
              logoImage={content.brand.logoImage}
              showBrandMark
              onUpdateContact={(patch) =>
                setContent((prev) => ({ ...prev, contact: { ...prev.contact, ...patch } }))
              }
              onSelectProductChange={setSelectedProduct}
            />
          </div>
        )}
      </main>

      {/* QUIET FOOTER — 1x Logo + hidden triple-click Admin trigger on Libo d.o.o. */}
      <footer className="border-t border-[#E6E0D6] bg-[#FAF9F6] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 text-xs text-[#526071]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                handleGoHome();
              }}
              className="inline-flex items-center shrink-0 hover:opacity-85 transition-opacity"
              title={content.brand.name}
            >
              <BrandMark
                src={content.brand.logoImage}
                brandName={content.brand.name}
                size="footer-1x"
              />
            </a>
            <span aria-hidden="true" className="hidden sm:inline text-[#E6E0D6]">
              |
            </span>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                © {new Date().getFullYear()}{' '}
                <span onClick={handleFooterAdminClick} className="select-none">
                  {content.contact.company}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{content.contact.address}</span>
              <span aria-hidden="true">·</span>
              <EditableText
                value={content.brand.motto}
                onChange={(v) =>
                  setContent((prev) => ({
                    ...prev,
                    brand: { ...prev.brand, motto: v },
                  }))
                }
                isAdmin={isAdmin}
                className="font-medium text-[#D95D39]"
              />
              <span aria-hidden="true">·</span>
              <EditableText
                value={content.contact.footerNote}
                onChange={(v) =>
                  setContent((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, footerNote: v },
                  }))
                }
                isAdmin={isAdmin}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={content.contact.phoneHref}
              className="min-h-[40px] inline-flex items-center hover:text-[#1E293B] tabular-nums"
            >
              {content.contact.phoneDisplay}
            </a>
            <a
              href={`mailto:${content.contact.email}`}
              className="min-h-[40px] inline-flex items-center hover:text-[#1E293B]"
            >
              {content.contact.email}
            </a>
          </div>
        </div>
      </footer>

      {/* Admin Modals */}
      <PinModal
        open={pinModalOpen}
        error={pinError}
        onClose={() => {
          setPinModalOpen(false);
          setPinError('');
        }}
        onSubmit={handlePinSubmit}
      />

      <ImageModal
        open={Boolean(imageTarget)}
        targetLabel={imageTarget?.label ?? ''}
        currentUrl={imageTarget?.currentUrl ?? ''}
        onClose={() => setImageTarget(null)}
        onSave={handleSaveImageTarget}
      />

      <MenuModal
        open={menuModalOpen}
        navigation={content.navigation}
        quickPhoneLabel={content.brand.quickPhoneLabel}
        quickPhoneHref={content.brand.quickPhoneHref}
        products={content.productsSection.items}
        onClose={() => setMenuModalOpen(false)}
        onSave={({ navigation, quickPhoneLabel, quickPhoneHref, products }) => {
          setContent((prev) => ({
            ...prev,
            navigation,
            brand: { ...prev.brand, quickPhoneLabel, quickPhoneHref },
            productsSection: { ...prev.productsSection, items: products },
          }));
          showToast('Meni posodobljen. Ne pozabite klikniti »Shrani spremembe«.');
        }}
      />

      <PasswordModal
        open={passwordModalOpen}
        currentPin={content.adminPin}
        onClose={() => setPasswordModalOpen(false)}
        onSave={(nextPin) => {
          const updated = { ...content, adminPin: nextPin };
          setContent(updated);
          const result = saveSiteContent(updated);
          showToast(
            result.ok
              ? 'Admin geslo / PIN je spremenjeno in shranjeno.'
              : 'Geslo spremenjeno (kliknite Shrani spremembe).'
          );
        }}
      />

      <EmailModal
        open={emailModalOpen}
        currentEmail={content.contact.email}
        onClose={() => setEmailModalOpen(false)}
        onSave={(nextEmail) => {
          const updated = {
            ...content,
            contact: { ...content.contact, email: nextEmail },
          };
          setContent(updated);
          const result = saveSiteContent(updated);
          showToast(
            result.ok
              ? `E-pošta posodobljena na ${nextEmail} in shranjena.`
              : `E-pošta posodobljena na ${nextEmail} (kliknite Shrani spremembe).`
          );
        }}
      />

      <SeoModal
        open={seoModalOpen}
        title={content.seo.title}
        description={content.seo.description}
        onClose={() => setSeoModalOpen(false)}
        onSave={(title, description) => {
          setContent((prev) => ({ ...prev, seo: { title, description } }));
          showToast('SEO naslov in opis sta posodobljena.');
        }}
      />

      <ConfirmResetModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirm={handleReset}
      />

      {/* Notification Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[80] max-w-sm rounded-xl px-4 py-3 text-sm font-medium shadow-lg border ${
            toast.isError
              ? 'bg-[#B42318] text-white border-[#B42318]'
              : 'bg-[#1E293B] text-white border-white/10'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
