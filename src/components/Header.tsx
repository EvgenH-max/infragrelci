import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Menu, X, Phone } from 'lucide-react';
import { ProductItem, SiteContent, NavLinkItem, HeaderCategory } from '../data/siteContent';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  brandName: string;
  logoImage: string;
  quickPhoneLabel: string;
  quickPhoneHref: string;
  navigation: SiteContent['navigation'];
  products: ProductItem[];
  activeProductId: string | null;
  isAdmin: boolean;
  adminBarOffset: boolean;
  onGoHome: (sectionId?: string) => void;
  onOpenProductPage: (productId: string) => void;
  onEditLogoImage: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  brandName,
  logoImage,
  quickPhoneLabel,
  quickPhoneHref,
  navigation,
  products,
  activeProductId,
  isAdmin,
  adminBarOffset,
  onGoHome,
  onOpenProductPage,
  onEditLogoImage,
}) => {
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navBarRef.current && !navBarRef.current.contains(event.target as Node)) {
        setOpenCategoryId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const visibleLinks = navigation.links.filter((link) => link.visible !== false);
  const visibleCategories = navigation.categories.filter((cat) => cat.visible !== false);

  const getCategoryProducts = (cat: HeaderCategory) =>
    cat.group ? products.filter((p) => p.group === cat.group) : [];

  const isCategoryActive = (cat: HeaderCategory) => {
    if (!activeProductId) return false;
    if (cat.directProductId) return activeProductId === cat.directProductId;
    if (cat.group) return products.some((p) => p.id === activeProductId && p.group === cat.group);
    return false;
  };

  const handleProductPick = (productId: string) => {
    setOpenCategoryId(null);
    setMobileOpen(false);
    onOpenProductPage(productId);
  };

  const handleNavLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, link: NavLinkItem) => {
    const target = (link.target || '').trim();
    if (target.startsWith('#/ponudba/')) {
      e.preventDefault();
      setMobileOpen(false);
      setOpenCategoryId(null);
      onOpenProductPage(target.replace('#/ponudba/', ''));
      return;
    }
    if (target.startsWith('#') || !/^https?:\/\//i.test(target)) {
      e.preventDefault();
      setMobileOpen(false);
      setOpenCategoryId(null);
      const section = target.replace(/^#\/?/, '').trim();
      onGoHome(section || undefined);
    } else {
      setMobileOpen(false);
      setOpenCategoryId(null);
    }
  };

  const handleSectionLink = (e: React.MouseEvent<HTMLAnchorElement>, sectionId?: string) => {
    e.preventDefault();
    setMobileOpen(false);
    setOpenCategoryId(null);
    onGoHome(sectionId);
  };

  return (
    <header
      className={`z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E6E0D6] transition-colors ${
        adminBarOffset ? 'sticky top-0 lg:top-[44px]' : 'sticky top-0'
      }`}
    >
      {/* Top row: 2x Logo, Utility Links, Phone CTA */}
      <div className="max-w-7xl mx-auto px-3 min-[390px]:px-4 sm:px-6 lg:px-8 min-h-[68px] sm:min-h-[84px] lg:min-h-[92px] py-2 flex items-center justify-between gap-2 min-[390px]:gap-3 sm:gap-4 lg:gap-8">
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#/"
            onClick={(e) => handleSectionLink(e)}
            className="inline-flex items-center hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 select-none focus-visible:outline-2 focus-visible:outline-[#D95D39] focus-visible:outline-offset-4 rounded"
            title={`${brandName} — Domov`}
          >
            <BrandMark src={logoImage} brandName={brandName} size="header-2x" />
          </a>
          {isAdmin && (
            <button
              type="button"
              onClick={onEditLogoImage}
              className="px-2 py-1 text-[11px] font-medium text-[#D95D39] border border-[#D95D39]/50 rounded hover:bg-[#D95D39]/10 transition-colors whitespace-nowrap shrink-0"
            >
              Logo
            </button>
          )}
        </div>

        {/* Utility Links + CTA */}
        <div className="flex items-center gap-3 md:gap-4 lg:gap-7 shrink-0">
          <nav
            className="hidden md:flex items-center gap-4 lg:gap-7 text-[13px] lg:text-sm font-medium text-[#526071]"
            aria-label="Hitra navigacija"
          >
            {visibleLinks.map((link) => {
              const isExternal = /^https?:\/\//i.test(link.target);
              return (
                <a
                  key={link.id}
                  href={link.target || '#vrh'}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  onClick={(e) => handleNavLinkClick(e, link)}
                  className="hover:text-[#1E293B] transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-[#D95D39]/60"
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 min-[390px]:gap-2 shrink-0">
            <a
              href={quickPhoneHref}
              className="inline-flex items-center gap-1.5 min-[390px]:gap-2 px-2.5 min-[390px]:px-3.5 py-2 sm:px-4.5 sm:py-2.5 min-h-[40px] sm:min-h-[42px] rounded-lg bg-[#D95D39] text-white text-xs sm:text-sm font-medium hover:bg-[#BF4A28] transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-[#1E293B] focus-visible:outline-offset-2"
              aria-label={`Pokličite ${quickPhoneLabel}`}
            >
              <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{quickPhoneLabel}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E6E0D6] bg-white text-[#1E293B] hover:border-[#1E293B]/40 transition-colors shrink-0"
              aria-label={mobileOpen ? 'Zapri meni' : 'Odpri meni'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Category Bar: Exact 5 Requested Categories */}
      <nav
        ref={navBarRef}
        aria-label="Ponudba po kategorijah"
        className="hidden md:block border-t border-[#E6E0D6]/85 bg-[#F3EFE8]/60"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap xl:flex-nowrap items-center justify-center xl:justify-between gap-x-4 2xl:gap-x-6 gap-y-0.5 py-1 min-h-[46px]">
          {visibleCategories.map((cat, idx) => {
            const catItems = getCategoryProducts(cat);
            const hasDropdown = catItems.length > 0 && !cat.directProductId;
            const isOpen = openCategoryId === cat.id;
            const active = isCategoryActive(cat);
            const alignRight = idx >= visibleCategories.length - 2;

            if (!hasDropdown && cat.directProductId) {
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleProductPick(cat.directProductId as string)}
                  className={`py-2.5 text-[10.5px] lg:text-[11px] 2xl:text-[11.5px] font-semibold tracking-[0.025em] text-left leading-tight transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D95D39] rounded ${
                    active ? 'text-[#D95D39]' : 'text-[#1E293B] hover:text-[#D95D39]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            }

            return (
              <div
                key={cat.id}
                className="relative"
                onMouseEnter={() => setOpenCategoryId(cat.id)}
                onMouseLeave={() => setOpenCategoryId((curr) => (curr === cat.id ? null : curr))}
              >
                <button
                  type="button"
                  onClick={() => setOpenCategoryId((curr) => (curr === cat.id ? null : cat.id))}
                  aria-expanded={isOpen}
                  className={`inline-flex items-center gap-1 py-2.5 text-[10.5px] lg:text-[11px] 2xl:text-[11.5px] font-semibold tracking-[0.025em] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D95D39] rounded ${
                    active || isOpen ? 'text-[#D95D39]' : 'text-[#1E293B] hover:text-[#D95D39]'
                  }`}
                >
                  <span>{cat.label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    className={`absolute top-full pt-1 z-50 ${
                      alignRight ? 'right-0' : 'left-0'
                    }`}
                  >
                    <div className="w-[310px] lg:w-[370px] max-w-[calc(100vw-2rem)] bg-white border border-[#E6E0D6] rounded-xl shadow-[0_18px_42px_rgba(30,41,59,0.12)] py-2 animate-page-enter">
                      {catItems.map((item) => {
                        const isItemActive = item.id === activeProductId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleProductPick(item.id)}
                            className={`w-full text-left px-4 py-2.5 transition-colors flex items-baseline gap-2.5 group ${
                              isItemActive ? 'bg-[#F3EFE8]' : 'hover:bg-[#FAF9F6]'
                            }`}
                          >
                            <span className="text-xs font-semibold text-[#D95D39] tabular-nums shrink-0">
                              {item.index}.
                            </span>
                            <span
                              className={`text-[13px] leading-snug transition-colors ${
                                isItemActive
                                  ? 'text-[#D95D39] font-semibold'
                                  : 'text-[#1E293B] group-hover:text-[#D95D39]'
                              }`}
                            >
                              {item.navLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      {/* Mobile Drawer: All 5 categories & 10 dedicated subpages */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E6E0D6] bg-white max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain animate-page-enter shadow-lg">
          <div className="px-4 py-5 pb-8 space-y-5">
            {visibleCategories.map((cat) => {
              const catItems = getCategoryProducts(cat);
              if (cat.directProductId) {
                const active = activeProductId === cat.directProductId;
                return (
                  <div key={cat.id} className="pt-1">
                    <button
                      type="button"
                      onClick={() => handleProductPick(cat.directProductId as string)}
                      className={`w-full text-left py-3 px-3 min-h-[44px] rounded-lg text-xs font-semibold tracking-[0.03em] flex items-center ${
                        active ? 'bg-[#F3EFE8] text-[#D95D39]' : 'text-[#1E293B] hover:bg-[#FAF9F6]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  </div>
                );
              }
              return (
                <div key={cat.id}>
                  <div className="text-[11px] font-semibold tracking-[0.04em] text-[#D95D39] px-3 mb-1.5">
                    {cat.label}
                  </div>
                  <div className="space-y-0.5 pl-2 border-l border-[#E6E0D6] ml-3">
                    {catItems.map((item) => {
                      const isActive = item.id === activeProductId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleProductPick(item.id)}
                          className={`w-full text-left py-2.5 px-3 min-h-[44px] rounded-lg flex items-center gap-2.5 text-sm ${
                            isActive
                              ? 'bg-[#F3EFE8] text-[#D95D39] font-semibold'
                              : 'hover:bg-[#FAF9F6] text-[#1E293B]'
                          }`}
                        >
                          <span className="text-xs font-semibold text-[#D95D39] tabular-nums shrink-0">
                            {item.index}.
                          </span>
                          <span className="leading-snug">{item.navLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div className="pt-4 border-t border-[#E6E0D6] flex flex-col gap-1 px-1">
              <a
                href="#/"
                onClick={(e) => handleSectionLink(e)}
                className="text-sm font-medium text-[#1E293B] py-2.5 px-2 min-h-[44px] flex items-center rounded-lg hover:bg-[#FAF9F6]"
              >
                Domov
              </a>
              {visibleLinks.map((link) => {
                const isExternal = /^https?:\/\//i.test(link.target);
                return (
                  <a
                    key={link.id}
                    href={link.target || '#vrh'}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    onClick={(e) => handleNavLinkClick(e, link)}
                    className="text-sm font-medium text-[#1E293B] py-2.5 px-2 min-h-[44px] flex items-center rounded-lg hover:bg-[#FAF9F6]"
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
