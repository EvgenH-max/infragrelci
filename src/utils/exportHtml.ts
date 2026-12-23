import { SiteContent, ProductItem } from '../data/siteContent';

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(str: string): string {
  return escapeHtml(str);
}

function renderLogoHtml(logoImage: string, brandName: string, className: string): string {
  if (logoImage) {
    return `<img src="${escapeAttr(logoImage)}" alt="${escapeAttr(brandName)}" referrerpolicy="no-referrer" class="${className}" />`;
  }
  return `<span class="font-display font-semibold tracking-tight text-[#1E293B]">${escapeHtml(brandName)}</span>`;
}

export function generateStandaloneHtml(content: SiteContent): string {
  const safeJson = JSON.stringify(content).replace(/</g, '\\u003c');
  const pinEscaped = escapeAttr(content.adminPin);

  const visibleCategories = content.navigation.categories.filter((c) => c.visible !== false);

  const desktopCategoryBar = visibleCategories
    .map((cat, idx) => {
      const catItems = cat.group ? content.productsSection.items.filter((p) => p.group === cat.group) : [];
      const alignRight = idx >= visibleCategories.length - 2 ? 'right-0' : 'left-0';
      if (cat.directProductId) {
        return `<a href="#/ponudba/${escapeAttr(cat.directProductId)}" data-route="product" data-product-id="${escapeAttr(cat.directProductId)}" class="py-2.5 text-[10.5px] lg:text-[11px] 2xl:text-[11.5px] font-semibold tracking-[0.025em] text-[#1E293B] hover:text-[#D95D39] whitespace-nowrap shrink-0">${escapeHtml(cat.label)}</a>`;
      }
      const itemsHtml = catItems
        .map(
          (p) =>
            `<a href="#/ponudba/${escapeAttr(p.id)}" data-route="product" data-product-id="${escapeAttr(p.id)}" class="block px-4 py-2.5 text-[13px] text-[#1E293B] hover:bg-[#FAF9F6] hover:text-[#D95D39] transition-colors"><span class="text-xs font-semibold text-[#D95D39] tabular-nums mr-2">${escapeHtml(p.index)}.</span>${escapeHtml(p.navLabel)}</a>`
        )
        .join('\n');
      return `<div class="relative group">
        <button type="button" class="py-2.5 inline-flex items-center gap-1 text-[10.5px] lg:text-[11px] 2xl:text-[11.5px] font-semibold tracking-[0.025em] text-[#1E293B] hover:text-[#D95D39] whitespace-nowrap shrink-0">
          <span>${escapeHtml(cat.label)}</span><span aria-hidden="true">▾</span>
        </button>
        <div class="hidden group-hover:block absolute ${alignRight} top-full pt-1 w-[310px] lg:w-[370px] max-w-[calc(100vw-2rem)] z-50">
          <div class="bg-white border border-[#E6E0D6] rounded-xl shadow-xl py-2">
            ${itemsHtml}
          </div>
        </div>
      </div>`;
    })
    .join('\n');

  const mobileCategoryNav = visibleCategories
    .map((cat) => {
      if (cat.directProductId) {
        return `<a href="#/ponudba/${escapeAttr(cat.directProductId)}" data-route="product" data-product-id="${escapeAttr(cat.directProductId)}" class="mobile-link flex items-center min-h-[44px] py-2.5 px-3 rounded-lg text-xs font-semibold tracking-[0.03em] text-[#1E293B] hover:bg-[#FAF9F6]">${escapeHtml(cat.label)}</a>`;
      }
      const catItems = cat.group ? content.productsSection.items.filter((p) => p.group === cat.group) : [];
      return `<div>
        <div class="text-[11px] font-semibold tracking-[0.04em] text-[#D95D39] px-3 mb-1.5">${escapeHtml(cat.label)}</div>
        <div class="pl-2 border-l border-[#E6E0D6] ml-3 space-y-0.5">
          ${catItems
            .map(
              (p) =>
                `<a href="#/ponudba/${escapeAttr(p.id)}" data-route="product" data-product-id="${escapeAttr(p.id)}" class="mobile-link flex items-center min-h-[44px] py-2.5 px-3 rounded-lg text-sm text-[#526071] hover:text-[#1E293B] hover:bg-[#FAF9F6]"><span class="text-xs font-semibold text-[#D95D39] tabular-nums mr-2 shrink-0">${escapeHtml(p.index)}.</span><span class="leading-snug">${escapeHtml(p.navLabel)}</span></a>`
            )
            .join('\n')}
        </div>
      </div>`;
    })
    .join('\n');

  const desktopTopLinks = content.navigation.links
    .filter((l) => l.visible !== false)
    .map((l) => {
      const isExt = /^https?:\/\//i.test(l.target);
      const section = !isExt && !l.target.startsWith('#/ponudba/') ? l.target.replace(/^#\/?/, '') : '';
      return isExt
        ? `<a href="${escapeAttr(l.target)}" target="_blank" rel="noopener noreferrer" class="hover:text-[#1E293B] whitespace-nowrap">${escapeHtml(l.label)}</a>`
        : `<a href="${escapeAttr(l.target)}" data-route="home" ${section ? `data-section="${escapeAttr(section)}"` : ''} class="hover:text-[#1E293B] whitespace-nowrap">${escapeHtml(l.label)}</a>`;
    })
    .join('\n');

  const mobileTopLinks = content.navigation.links
    .filter((l) => l.visible !== false)
    .map((l) => {
      const isExt = /^https?:\/\//i.test(l.target);
      const section = !isExt && !l.target.startsWith('#/ponudba/') ? l.target.replace(/^#\/?/, '') : '';
      return isExt
        ? `<a href="${escapeAttr(l.target)}" target="_blank" rel="noopener noreferrer" class="mobile-link flex items-center min-h-[44px] py-2.5 px-2 rounded-lg text-sm font-medium text-[#1E293B] hover:bg-[#FAF9F6]">${escapeHtml(l.label)}</a>`
        : `<a href="${escapeAttr(l.target)}" data-route="home" ${section ? `data-section="${escapeAttr(section)}"` : ''} class="mobile-link flex items-center min-h-[44px] py-2.5 px-2 rounded-lg text-sm font-medium text-[#1E293B] hover:bg-[#FAF9F6]">${escapeHtml(l.label)}</a>`;
    })
    .join('\n');

  const principleCards = content.hero.principles
    .map(
      (p, idx) => `<div class="${idx > 0 ? 'pt-5 sm:pt-0 lg:pl-7 border-t sm:border-t-0 lg:border-l border-[#E6E0D6]' : ''}">
        <div class="font-display text-2xl text-[#1E293B] tabular-nums" data-edit>${escapeHtml(p.value)}</div>
        <div class="mt-1 text-sm font-semibold text-[#1E293B]" data-edit>${escapeHtml(p.label)}</div>
        <div class="mt-0.5 text-xs text-[#526071]" data-edit>${escapeHtml(p.detail)}</div>
      </div>`
    )
    .join('\n');

  const heroSlides = [
    ...(content.hero.image
      ? [
          {
            image: content.hero.image,
            alt: content.hero.imageAlt,
            label: 'Infra Viva',
            title: content.hero.headline,
            subtitle: content.hero.subheadline,
            href: '#ponudba',
          },
        ]
      : []),
    ...content.productsSection.items
      .filter((p) => Boolean(p.image))
      .map((p) => ({
        image: p.image,
        alt: p.imageAlt,
        label: p.category.split('·')[0].trim(),
        title: p.shortTitle,
        subtitle: p.subtitle,
        href: `#/ponudba/${p.id}`,
      })),
  ];

  const heroSlidesHtml = heroSlides
    .map(
      (s, i) =>
        `<img src="${escapeAttr(s.image)}" alt="${escapeAttr(s.alt)}" referrerpolicy="no-referrer" data-slide-img="${i}" data-label="${escapeAttr(s.label)}" data-title="${escapeAttr(s.title)}" data-subtitle="${escapeAttr(s.subtitle)}" data-href="${escapeAttr(s.href)}" class="absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${i === 0 ? 'opacity-100 scale-100 z-[1]' : 'opacity-0 scale-[1.03] z-0 pointer-events-none'}" />`
    )
    .join('\n');

  const heroSegmentsHtml = heroSlides
    .map(
      (s, i) =>
        `<button type="button" data-slide-dot="${i}" aria-label="Prikaži sliko: ${escapeAttr(s.title)}" class="py-1.5 flex-1"><span class="block h-[3px] w-full rounded-full transition-colors ${i === 0 ? 'bg-[#D95D39]' : 'bg-white/40'}"></span></button>`
    )
    .join('\n');

  const renderProductCard = (p: ProductItem, idx: number) => {
    const isFeatured = Boolean(p.featured);
    const highlights = p.highlights
      .map(
        (h) =>
          `<li class="flex items-start gap-2.5 text-sm text-[#526071]"><span class="mt-2 h-1.5 w-1.5 rounded-full bg-[#D95D39] shrink-0"></span><span data-edit>${escapeHtml(h)}</span></li>`
      )
      .join('\n');

    const imgHtml = p.image
      ? `<img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.imageAlt)}" referrerpolicy="no-referrer" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />`
      : `<div class="w-full h-full flex items-center justify-center bg-[#F3EFE8] text-xs text-[#526071]">${escapeHtml(p.shortTitle)}</div>`;

    if (isFeatured) {
      const reverse = idx % 2 === 1 ? 'lg:flex-row-reverse' : '';
      return `<article class="group card-lift flex flex-col ${reverse} lg:flex-row items-stretch bg-white border border-[#E6E0D6] rounded-2xl overflow-hidden">
        <a href="#/ponudba/${escapeAttr(p.id)}" data-route="product" data-product-id="${escapeAttr(p.id)}" class="lg:w-1/2 min-h-[260px] aspect-[4/3] lg:aspect-auto relative overflow-hidden bg-[#F3EFE8] block" data-image-slot="product-${escapeAttr(p.id)}">
          ${imgHtml}
        </a>
        <div class="lg:w-1/2 p-7 lg:p-12 flex flex-col justify-between">
          <div>
            <div class="text-xs text-[#526071] tabular-nums">
              <span class="font-semibold text-[#D95D39]">${escapeHtml(p.index)}.</span>
              <span class="mx-2" aria-hidden="true">·</span>
              <span data-edit>${escapeHtml(p.category)}</span>
            </div>
            <h3 class="mt-3 font-display text-2xl sm:text-3xl text-[#1E293B] tracking-tight" data-edit>${escapeHtml(p.title)}</h3>
            <p class="mt-2 text-base font-medium text-[#1E293B]/80" data-edit>${escapeHtml(p.subtitle)}</p>
            <p class="mt-4 text-[15px] leading-relaxed text-[#526071]" data-edit>${escapeHtml(p.description)}</p>
            <ul class="mt-6 space-y-2.5">${highlights}</ul>
          </div>
          <div class="mt-8 pt-6 border-t border-[#E6E0D6] flex flex-wrap items-center gap-4">
            <a href="#/ponudba/${escapeAttr(p.id)}" data-route="product" data-product-id="${escapeAttr(p.id)}" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D95D39] text-white text-sm font-medium hover:bg-[#BF4A28] transition-colors">
              <span>${escapeHtml(content.productsSection.ctaLabel)}</span><span aria-hidden="true">→</span>
            </a>
            <button type="button" data-select-product="${escapeAttr(p.title)}" class="inquiry-trigger text-sm font-medium text-[#526071] hover:text-[#1E293B] underline underline-offset-4">Povpraševanje</button>
          </div>
        </div>
      </article>`;
    }

    return `<article class="group card-lift flex flex-col bg-white border border-[#E6E0D6] rounded-2xl overflow-hidden">
      <a href="#/ponudba/${escapeAttr(p.id)}" data-route="product" data-product-id="${escapeAttr(p.id)}" class="aspect-[4/3] relative overflow-hidden bg-[#F3EFE8] block" data-image-slot="product-${escapeAttr(p.id)}">
        ${imgHtml}
      </a>
      <div class="p-6 sm:p-8 flex-1 flex flex-col justify-between">
        <div>
          <div class="text-xs text-[#526071] tabular-nums">
            <span class="font-semibold text-[#D95D39]">${escapeHtml(p.index)}.</span>
            <span class="mx-2" aria-hidden="true">·</span>
            <span data-edit>${escapeHtml(p.category)}</span>
          </div>
          <h3 class="mt-2.5 font-display text-2xl text-[#1E293B] tracking-tight" data-edit>${escapeHtml(p.title)}</h3>
          <p class="mt-1.5 text-sm font-medium text-[#1E293B]/80" data-edit>${escapeHtml(p.subtitle)}</p>
          <p class="mt-3 text-sm leading-relaxed text-[#526071]" data-edit>${escapeHtml(p.description)}</p>
          <ul class="mt-5 space-y-2">${highlights}</ul>
        </div>
        <div class="mt-6 pt-5 border-t border-[#E6E0D6] flex flex-wrap items-center gap-4">
          <a href="#/ponudba/${escapeAttr(p.id)}" data-route="product" data-product-id="${escapeAttr(p.id)}" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D95D39] text-[#D95D39] hover:bg-[#D95D39] hover:text-white text-sm font-medium transition-colors">
            <span>${escapeHtml(content.productsSection.ctaLabel)}</span><span aria-hidden="true">→</span>
          </a>
          <button type="button" data-select-product="${escapeAttr(p.title)}" class="inquiry-trigger text-sm font-medium text-[#526071] hover:text-[#1E293B] underline underline-offset-4">Povpraševanje</button>
        </div>
      </div>
    </article>`;
  };

  const featuredProductCards = content.productsSection.items
    .filter((p) => p.featured)
    .map((p, idx) => renderProductCard(p, idx))
    .join('\n');

  const gridProductCards = content.productsSection.items
    .filter((p) => !p.featured)
    .map((p, idx) => renderProductCard(p, idx))
    .join('\n');

  const subpagesHtml = content.productsSection.items
    .map((p, idx) => {
      const prev =
        idx > 0 ? content.productsSection.items[idx - 1] : content.productsSection.items[content.productsSection.items.length - 1];
      const next =
        idx < content.productsSection.items.length - 1 ? content.productsSection.items[idx + 1] : content.productsSection.items[0];
      const specsRows = p.specs
        .map(
          (s) =>
            `<div class="py-2.5 first:pt-0 last:pb-0"><dt class="text-xs font-medium text-[#526071]">${escapeHtml(s.label)}</dt><dd class="mt-0.5 text-sm font-medium text-[#1E293B]" data-edit>${escapeHtml(s.value)}</dd></div>`
        )
        .join('');
      const heaterComponentsBlock =
        p.group === 'grelci' || p.id === 'nadgradnja-finskih-savn'
          ? `<div class="py-12 bg-white border-b border-[#E6E0D6]">
              <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="text-xs font-medium text-[#D95D39]">Komponente za vgraditev in samogradnjo · ne kot končni izdelek</div>
                <h2 class="mt-2 font-display text-2xl sm:text-3xl text-[#1E293B]">Nakup posameznih grelcev različnih dimenzij</h2>
                <div class="mt-6 divide-y divide-[#E6E0D6] border border-[#E6E0D6] rounded-2xl overflow-hidden bg-[#FAF9F6]">
                  ${content.heaterComponents
                    .map(
                      (hc) => `<div class="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div class="font-display text-lg text-[#1E293B]">${escapeHtml(hc.name)}</div>
                          <div class="text-xs sm:text-sm text-[#526071] tabular-nums">${escapeHtml(hc.dimensions)} · ${escapeHtml(String(hc.powerW))} W · ${escapeHtml(hc.mounting)}</div>
                        </div>
                        <div class="text-sm font-medium text-[#1E293B] tabular-nums">${hc.priceEur ? `${hc.priceEur.toFixed(2)} € / kos` : 'Cena po ponudbi'}</div>
                      </div>`
                    )
                    .join('')}
                </div>
              </div>
            </div>`
          : '';
      return `<section id="subpage-${escapeAttr(p.id)}" class="subpage-view hidden">
        <div class="border-b border-[#E6E0D6] bg-[#F3EFE8]/55">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
            <div class="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#526071]">
              <a href="#/" data-route="home" class="font-medium text-[#1E293B] hover:text-[#D95D39]">← Domov</a>
              <span>/</span>
              <a href="#ponudba" data-route="home" data-section="ponudba" class="hover:text-[#D95D39]">Ponudba</a>
              <span>/</span>
              <span class="text-[#D95D39] font-medium tabular-nums">${escapeHtml(p.index)}. ${escapeHtml(p.shortTitle)}</span>
            </div>
            <a href="#/" data-route="home">${renderLogoHtml(content.brand.logoImage, content.brand.name, 'h-8 w-auto max-w-[160px] object-contain')}</a>
          </div>
        </div>
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div class="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E6E0D6] bg-[#F3EFE8] aspect-[4/3] lg:aspect-auto">
            ${p.image ? `<img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.imageAlt)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />` : ''}
          </div>
          <div class="lg:col-span-6 flex flex-col justify-center">
            <div class="text-xs text-[#526071] tabular-nums"><span class="font-semibold text-[#D95D39]">${escapeHtml(p.index)}.</span> · <span data-edit>${escapeHtml(p.category)}</span></div>
            <h1 class="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] tracking-tight text-[#1E293B]" data-edit>${escapeHtml(p.title)}</h1>
            <p class="mt-3 text-lg font-medium text-[#1E293B]/80" data-edit>${escapeHtml(p.subtitle)}</p>
            <p class="mt-5 text-[15.5px] leading-relaxed text-[#526071]" data-edit>${escapeHtml(p.longDescription)}</p>
            <div class="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-3.5">
              <button type="button" data-select-product="${escapeAttr(p.title)}" class="inquiry-trigger w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-lg bg-[#D95D39] text-white text-sm font-medium hover:bg-[#BF4A28]">Povpraševanje za ta program →</button>
              <a href="${escapeAttr(content.contact.phoneHref)}" class="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 min-h-[46px] rounded-lg border border-[#E6E0D6] bg-white text-sm font-medium tabular-nums">${escapeHtml(content.contact.phoneDisplay)}</a>
            </div>
          </div>
        </div>
        <div class="py-12 bg-[#F3EFE8]/60 border-y border-[#E6E0D6]">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-3 gap-8">
            <div class="bg-white border border-[#E6E0D6] rounded-2xl p-6"><h2 class="font-display text-xl">Ključne prednosti</h2><ul class="mt-4 space-y-2.5 text-sm text-[#526071]">${p.highlights.map((h) => `<li data-edit>• ${escapeHtml(h)}</li>`).join('')}</ul></div>
            <div class="bg-white border border-[#E6E0D6] rounded-2xl p-6"><h2 class="font-display text-xl">Komu je namenjeno</h2><ul class="mt-4 space-y-2.5 text-sm text-[#526071]">${p.idealFor.map((h) => `<li data-edit>• ${escapeHtml(h)}</li>`).join('')}</ul></div>
            <div class="bg-white border border-[#E6E0D6] rounded-2xl p-6"><h2 class="font-display text-xl">Značilnosti izvedbe</h2><dl class="mt-4 divide-y divide-[#E6E0D6]">${specsRows}</dl></div>
          </div>
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid sm:grid-cols-2 gap-4">
            <a href="#/ponudba/${escapeAttr(prev.id)}" data-route="product" data-product-id="${escapeAttr(prev.id)}" class="p-5 rounded-xl bg-white border border-[#E6E0D6] hover:border-[#D95D39]/50"><div class="text-xs text-[#526071]">← Prejšnji program</div><div class="mt-1 font-display text-lg">${escapeHtml(prev.index)}. ${escapeHtml(prev.shortTitle)}</div></a>
            <a href="#/ponudba/${escapeAttr(next.id)}" data-route="product" data-product-id="${escapeAttr(next.id)}" class="p-5 rounded-xl bg-white border border-[#E6E0D6] hover:border-[#D95D39]/50 sm:text-right"><div class="text-xs text-[#526071]">Naslednji program →</div><div class="mt-1 font-display text-lg">${escapeHtml(next.index)}. ${escapeHtml(next.shortTitle)}</div></a>
          </div>
        </div>
        ${heaterComponentsBlock}
      </section>`;
    })
    .join('\n');

  const sciencePillars = content.scienceSection.pillars
    .map(
      (pillar) => `<div class="pt-6 border-t border-[#E6E0D6]">
        <div class="flex items-baseline justify-between gap-4">
          <span class="text-xs font-medium text-[#526071] tabular-nums">${escapeHtml(pillar.index)}.</span>
          <div class="font-display text-2xl text-[#D95D39] tabular-nums">${escapeHtml(pillar.metric)} <span class="text-sm font-sans text-[#526071]">${escapeHtml(pillar.metricUnit)}</span></div>
        </div>
        <h3 class="mt-3 font-display text-xl text-[#1E293B]" data-edit>${escapeHtml(pillar.title)}</h3>
        <p class="mt-2.5 text-sm leading-relaxed text-[#526071]" data-edit>${escapeHtml(pillar.description)}</p>
      </div>`
    )
    .join('\n');

  const selectOptions = content.productsSection.items
    .map((p) => `<option value="${escapeAttr(p.title)}">${escapeHtml(p.index)}. ${escapeHtml(p.title)}</option>`)
    .join('\n');

  const sectionLogo = renderLogoHtml(
    content.brand.logoImage,
    content.brand.name,
    'h-6 sm:h-7 w-auto max-w-[120px] object-contain opacity-90'
  );

  return `<!doctype html>
<html lang="sl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${escapeHtml(content.seo.title)}</title>
  <meta name="description" content="${escapeAttr(content.seo.description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="sl_SI" />
  <meta property="og:title" content="${escapeAttr(content.seo.title)}" />
  <meta property="og:description" content="${escapeAttr(content.seo.description)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    html { scroll-behavior: smooth; font-family: 'DM Sans', sans-serif; background: #FAF9F6; color: #1E293B; overflow-x: clip; -webkit-text-size-adjust: 100%; }
    body { overflow-x: clip; min-height: 100dvh; }
    button, a { -webkit-tap-highlight-color: transparent; }
    .font-display { font-family: 'Fraunces', Georgia, serif; }
    .tabular-nums { font-variant-numeric: tabular-nums; }
    .card-lift { transition: transform 240ms cubic-bezier(.16,1,.3,1), box-shadow 240ms ease, border-color 240ms ease; }
    .card-lift:hover { transform: translateY(-3px); box-shadow: 0 18px 38px -18px rgba(30,41,59,0.16); border-color: rgba(217,93,57,0.4); }
    .admin-active [data-edit] { outline: 1.5px dashed rgba(217,93,57,0.5); outline-offset: 3px; border-radius: 4px; }
    .admin-active [data-edit]:focus { outline: 2px solid #D95D39; background: rgba(255,255,255,0.9); }
  </style>
</head>
<body class="bg-[#FAF9F6] text-[#1E293B] antialiased">
  <div id="admin-bar" class="hidden relative lg:sticky lg:top-0 z-50 bg-[#1E293B] text-white px-3 sm:px-4 py-2.5 text-sm">
    <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
      <div class="font-medium">Admin način aktiven</div>
      <div class="flex flex-wrap items-center gap-2">
        <button id="btn-email" type="button" class="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-medium">E-pošta</button>
        <button id="btn-seo" type="button" class="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-medium">SEO nastavitve</button>
        <button id="btn-save" type="button" class="px-3 py-1.5 rounded bg-[#D95D39] hover:bg-[#BF4A28] text-xs font-medium">Shrani spremembe</button>
        <button id="btn-export" type="button" class="px-3 py-1.5 rounded bg-white text-[#1E293B] hover:bg-[#F3EFE8] text-xs font-medium">Izvozi posodobljeno HTML kodo</button>
        <button id="btn-exit-admin" type="button" class="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-medium">Izhod</button>
      </div>
    </div>
  </div>

  <header class="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur border-b border-[#E6E0D6]">
    <div class="max-w-7xl mx-auto px-3 min-[390px]:px-4 sm:px-6 lg:px-8 min-h-[68px] sm:min-h-[84px] lg:min-h-[92px] py-2 flex items-center justify-between gap-2 min-[390px]:gap-3 sm:gap-4 lg:gap-8">
      <a href="#/" data-route="home" class="inline-flex items-center whitespace-nowrap shrink-0" title="${escapeAttr(content.brand.name)}">
        ${renderLogoHtml(content.brand.logoImage, content.brand.name, 'h-10 min-[390px]:h-11 sm:h-[60px] md:h-[58px] lg:h-[72px] xl:h-[76px] w-auto max-w-[138px] min-[390px]:max-w-[162px] sm:max-w-[230px] md:max-w-[200px] lg:max-w-[260px] xl:max-w-[290px] object-contain')}
      </a>
      <div class="flex items-center gap-3 md:gap-4 lg:gap-7 shrink-0">
        <nav class="hidden md:flex items-center gap-4 lg:gap-7 text-[13px] lg:text-sm font-medium text-[#526071]">
          ${desktopTopLinks}
        </nav>
        <div class="flex items-center gap-1.5 min-[390px]:gap-2 shrink-0">
          <a href="${escapeAttr(content.brand.quickPhoneHref)}" class="inline-flex items-center px-2.5 min-[390px]:px-3.5 py-2 sm:px-4.5 sm:py-2.5 min-h-[40px] sm:min-h-[42px] rounded-lg bg-[#D95D39] text-white text-xs sm:text-sm font-medium hover:bg-[#BF4A28] transition-colors whitespace-nowrap tabular-nums">${escapeHtml(content.brand.quickPhoneLabel)}</a>
          <button id="mobile-menu-btn" type="button" class="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E6E0D6] bg-white text-[#1E293B] shrink-0" aria-label="Odpri meni">☰</button>
        </div>
      </div>
    </div>
    <nav class="hidden md:block border-t border-[#E6E0D6]/85 bg-[#F3EFE8]/60" aria-label="Ponudba po kategorijah">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap xl:flex-nowrap items-center justify-center xl:justify-between gap-x-4 2xl:gap-x-6 gap-y-0.5 py-1 min-h-[46px]">
        ${desktopCategoryBar}
      </div>
    </nav>
    <div id="mobile-menu" class="hidden md:hidden border-t border-[#E6E0D6] bg-white max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain shadow-lg px-4 py-5 pb-8 space-y-5">
      ${mobileCategoryNav}
      <div class="pt-4 border-t border-[#E6E0D6] flex flex-col gap-1 px-1">
        <a href="#/" data-route="home" class="mobile-link flex items-center min-h-[44px] py-2.5 px-2 rounded-lg text-sm font-medium text-[#1E293B] hover:bg-[#FAF9F6]">Domov</a>
        ${mobileTopLinks}
      </div>
    </div>
  </header>

  <main id="vrh">
    <div id="home-view">
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-12 sm:pt-10 sm:pb-14 lg:pt-16 lg:pb-20">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div class="lg:col-span-6 min-w-0 flex flex-col justify-center">
            <h1 class="font-display text-[clamp(1.85rem,4.1vw,3.5rem)] leading-[1.08] tracking-tight text-[#1E293B]" data-edit>${escapeHtml(content.hero.headline)}</h1>
            <p class="mt-4 sm:mt-5 font-display text-lg sm:text-2xl leading-snug text-[#D95D39] max-w-xl" data-edit>${escapeHtml(content.hero.subheadline)}</p>
            <div class="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
              <a href="#ponudba" class="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 min-h-[46px] rounded-lg bg-[#D95D39] text-white text-sm font-medium hover:bg-[#BF4A28] transition-colors">${escapeHtml(content.hero.primaryCta)}</a>
              <a href="#kontakt" class="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 min-h-[46px] rounded-lg border border-[#E6E0D6] bg-white text-[#1E293B] text-sm font-medium hover:border-[#1E293B]/40 transition-colors">${escapeHtml(content.hero.secondaryCta)}</a>
            </div>
          </div>
          <div class="lg:col-span-6 min-w-0">
            <div id="hero-slideshow" class="relative w-full min-h-[260px] sm:min-h-[320px] aspect-[16/10] lg:aspect-auto lg:h-full rounded-2xl overflow-hidden bg-[#F3EFE8] border border-[#E6E0D6] select-none" data-image-slot="hero">
              ${heroSlidesHtml}
              <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#1E293B]/85 via-[#1E293B]/35 to-transparent z-[2]"></div>
              <div class="absolute inset-x-0 bottom-0 z-[4] p-3.5 sm:p-5">
                <a id="slide-link" href="${escapeAttr(heroSlides[0]?.href ?? '#ponudba')}" class="block w-full text-left group">
                  <div id="slide-label" class="text-[11px] font-medium tracking-wide text-[#F7C5B4] truncate">${escapeHtml(heroSlides[0]?.label ?? '')}</div>
                  <div id="slide-title" class="mt-0.5 font-display text-lg sm:text-xl leading-tight text-white truncate group-hover:underline underline-offset-4 decoration-[#D95D39]">${escapeHtml(heroSlides[0]?.title ?? '')}</div>
                  <p id="slide-subtitle" class="hidden sm:block mt-1 text-xs text-white/85 truncate max-w-xl">${escapeHtml(heroSlides[0]?.subtitle ?? '')}</p>
                </a>
                <div class="mt-3 flex items-center gap-1.5">${heroSegmentsHtml}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="mt-12 pt-8 border-t border-[#E6E0D6] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">${principleCards}</div>
      </section>

      <section id="circle" class="scroll-mt-24 py-12 sm:py-16 lg:py-24 bg-white border-t border-[#E6E0D6]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div class="lg:col-span-7 min-w-0 space-y-6">
            <div>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">${sectionLogo}<span aria-hidden="true" class="hidden sm:inline text-[#E6E0D6]">|</span><div class="text-xs text-[#D95D39] font-medium" data-edit>${escapeHtml(content.circleSection.kicker)}</div></div>
              <h2 class="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl text-[#1E293B] tracking-tight" data-edit>${escapeHtml(content.circleSection.heading)}</h2>
            </div>
            <div class="space-y-4 text-[15.5px] leading-relaxed text-[#526071] max-w-2xl">
              <p data-edit>${escapeHtml(content.circleSection.paragraph1)}</p>
              <p data-edit class="text-[#1E293B]/90">${escapeHtml(content.circleSection.paragraph2)}</p>
            </div>
            <div class="pt-4 border-t border-[#E6E0D6]">
              <h3 class="font-display text-2xl text-[#1E293B]" data-edit>${escapeHtml(content.circleSection.reasonsTitle)}</h3>
              <ul class="mt-5 space-y-4">
                ${content.circleSection.reasons
                  .map(
                    (r) =>
                      `<li class="flex items-start gap-3 text-[15px] leading-relaxed text-[#526071]"><span class="mt-2 h-1.5 w-1.5 rounded-full bg-[#D95D39] shrink-0"></span><p><strong class="text-[#1E293B]" data-edit>${escapeHtml(r.title)}:</strong> <span data-edit>${escapeHtml(r.description)}</span></p></li>`
                  )
                  .join('\n')}
              </ul>
            </div>
          </div>
          <div class="lg:col-span-5 min-w-0 space-y-6">
            <div class="w-full rounded-2xl overflow-hidden border border-[#E6E0D6] bg-[#F3EFE8] aspect-[4/3]">
              <img src="${escapeAttr(content.productsSection.items[0].image)}" alt="${escapeAttr(content.productsSection.items[0].imageAlt)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />
            </div>
            <div class="w-full rounded-2xl bg-[#FAF9F6] border border-[#E6E0D6] p-5 sm:p-7">
              <h3 class="font-display text-xl text-[#1E293B]" data-edit>${escapeHtml(content.circleSection.whereTitle)}</h3>
              <p class="mt-2.5 text-[15px] leading-relaxed text-[#526071]" data-edit>${escapeHtml(content.circleSection.whereBody)}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="ponudba" class="scroll-mt-24 py-16 lg:py-24 bg-[#F3EFE8]/60 border-y border-[#E6E0D6]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="max-w-2xl">
            <div class="flex items-center gap-3">${sectionLogo}<span aria-hidden="true" class="text-[#E6E0D6]">|</span><div class="text-xs text-[#D95D39] font-medium" data-edit>${escapeHtml(content.productsSection.kicker)}</div></div>
            <h2 class="mt-3 font-display text-3xl sm:text-4xl text-[#1E293B] tracking-tight" data-edit>${escapeHtml(content.productsSection.heading)}</h2>
            <p class="mt-4 text-base leading-relaxed text-[#526071]" data-edit>${escapeHtml(content.productsSection.intro)}</p>
          </div>
          <div class="mt-12 space-y-8">${featuredProductCards}</div>
          <div class="mt-8 grid md:grid-cols-2 gap-8">${gridProductCards}</div>
        </div>
      </section>

      <section id="znanost" class="scroll-mt-24 py-16 lg:py-24">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="max-w-2xl">
            <div class="flex items-center gap-3">${sectionLogo}<span aria-hidden="true" class="text-[#E6E0D6]">|</span><div class="text-xs text-[#D95D39] font-medium" data-edit>${escapeHtml(content.scienceSection.kicker)}</div></div>
            <h2 class="mt-3 font-display text-3xl sm:text-4xl text-[#1E293B] tracking-tight" data-edit>${escapeHtml(content.scienceSection.heading)}</h2>
            <p class="mt-4 text-base leading-relaxed text-[#526071]" data-edit>${escapeHtml(content.scienceSection.intro)}</p>
          </div>
          <div class="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">${sciencePillars}</div>
        </div>
      </section>

      <section id="o-nas" class="scroll-mt-24 py-14 lg:py-20 bg-[#F3EFE8]/60 border-y border-[#E6E0D6]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-start">
          <div class="lg:col-span-7">
            <div class="flex items-center gap-3">${sectionLogo}<span aria-hidden="true" class="text-[#E6E0D6]">|</span><div class="text-xs text-[#D95D39] font-medium" data-edit>${escapeHtml(content.aboutSection.kicker)}</div></div>
            <h2 class="mt-3 font-display text-3xl text-[#1E293B]" data-edit>${escapeHtml(content.aboutSection.heading)}</h2>
            <p class="mt-4 text-base leading-relaxed text-[#526071] max-w-2xl" data-edit>${escapeHtml(content.aboutSection.body)}</p>
          </div>
          <div class="lg:col-span-5 bg-white border border-[#E6E0D6] rounded-2xl p-6 sm:p-7">
            <h3 class="font-display text-lg text-[#1E293B]" data-edit>${escapeHtml(content.aboutSection.noteTitle)}</h3>
            <p class="mt-2 text-sm leading-relaxed text-[#526071]" data-edit>${escapeHtml(content.aboutSection.noteBody)}</p>
          </div>
        </div>
      </section>
    </div>

    ${subpagesHtml}

    <section id="kontakt" class="scroll-mt-24 py-16 lg:py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12">
        <div class="lg:col-span-5">
          <div class="flex items-center gap-3">${sectionLogo}<span aria-hidden="true" class="text-[#E6E0D6]">|</span><div class="text-xs text-[#D95D39] font-medium" data-edit>${escapeHtml(content.contact.kicker)}</div></div>
          <h2 class="mt-3 font-display text-3xl sm:text-4xl text-[#1E293B]" data-edit>${escapeHtml(content.contact.heading)}</h2>
          <p class="mt-4 text-base leading-relaxed text-[#526071]" data-edit>${escapeHtml(content.contact.intro)}</p>
          <div class="mt-8 pt-6 border-t border-[#E6E0D6] space-y-3 text-sm text-[#1E293B]">
            <div class="font-semibold" data-edit>${escapeHtml(content.contact.company)}</div>
            <div class="text-[#526071]" data-edit>${escapeHtml(content.contact.address)}</div>
            <div class="text-[#526071]" data-edit>${escapeHtml(content.contact.person)}</div>
            <div class="pt-2"><a href="${escapeAttr(content.contact.phoneHref)}" class="text-[#D95D39] font-semibold tabular-nums hover:underline">${escapeHtml(content.contact.phoneDisplay)}</a></div>
            <div><a data-email-link href="mailto:${escapeAttr(content.contact.email)}" class="text-[#1E293B] hover:text-[#D95D39] underline underline-offset-4">${escapeHtml(content.contact.email)}</a></div>
            <div class="text-xs text-[#526071] pt-1" data-edit>${escapeHtml(content.contact.hours)}</div>
          </div>
        </div>
        <div class="lg:col-span-7 bg-white border border-[#E6E0D6] rounded-2xl p-6 sm:p-8">
          <form id="inquiry-form" class="space-y-5" novalidate>
            <div>
              <label for="f-product" class="block text-sm font-medium text-[#1E293B] mb-1.5">Izbrani izdelek / program</label>
              <select id="f-product" class="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39]">${selectOptions}</select>
            </div>
            <div class="grid sm:grid-cols-2 gap-4">
              <div><label for="f-name" class="block text-sm font-medium text-[#1E293B] mb-1.5">Ime in priimek *</label><input id="f-name" type="text" required class="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#D95D39]" /></div>
              <div><label for="f-phone" class="block text-sm font-medium text-[#1E293B] mb-1.5">Telefon</label><input id="f-phone" type="tel" class="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#D95D39]" /></div>
            </div>
            <div><label for="f-email" class="block text-sm font-medium text-[#1E293B] mb-1.5">E-poštni naslov *</label><input id="f-email" type="email" required class="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#D95D39]" /></div>
            <div><label for="f-msg" class="block text-sm font-medium text-[#1E293B] mb-1.5">Sporočilo / želje</label><textarea id="f-msg" rows="4" class="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#D95D39]"></textarea></div>
            <div id="form-error" class="hidden text-sm text-[#B42318]"></div>
            <div id="form-success" class="hidden rounded-lg bg-[#F3EFE8] p-4 text-sm text-[#1E293B]"></div>
            <button type="submit" class="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#D95D39] text-white text-sm font-medium hover:bg-[#BF4A28] transition-colors">Pošlji povpraševanje</button>
          </form>
        </div>
      </div>
    </section>
  </main>

  <footer class="border-t border-[#E6E0D6] py-8 bg-[#FAF9F6]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#526071]">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <a href="#/" data-route="home" class="inline-flex items-center shrink-0" title="${escapeAttr(content.brand.name)}">
          ${renderLogoHtml(content.brand.logoImage, content.brand.name, 'h-11 sm:h-12 w-auto max-w-[200px] object-contain')}
        </a>
        <span aria-hidden="true" class="hidden sm:inline text-[#E6E0D6]">|</span>
        <div>© ${new Date().getFullYear()} <span id="footer-admin-trigger" class="select-none">${escapeHtml(content.contact.company)}</span> · ${escapeHtml(content.contact.address)} · <span class="text-[#D95D39] font-medium" data-edit>${escapeHtml(content.brand.motto)}</span> · ${escapeHtml(content.contact.footerNote)}</div>
      </div>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
        <a href="${escapeAttr(content.contact.phoneHref)}" class="min-h-[40px] inline-flex items-center hover:text-[#1E293B] tabular-nums">${escapeHtml(content.contact.phoneDisplay)}</a>
        <a data-email-link href="mailto:${escapeAttr(content.contact.email)}" class="min-h-[40px] inline-flex items-center hover:text-[#1E293B]">${escapeHtml(content.contact.email)}</a>
      </div>
    </div>
  </footer>

  <script>
    (function () {
      const ADMIN_PIN = "${pinEscaped}";
      const SITE_DATA = ${safeJson};
      let clickTimes = [];

      function showRoute() {
        const hash = window.location.hash;
        const home = document.getElementById('home-view');
        const subpages = document.querySelectorAll('.subpage-view');
        if (hash.startsWith('#/ponudba/')) {
          const id = hash.replace('#/ponudba/', '').split('?')[0];
          const target = document.getElementById('subpage-' + id);
          if (target) {
            home?.classList.add('hidden');
            subpages.forEach((s) => s.classList.add('hidden'));
            target.classList.remove('hidden');
            const prod = SITE_DATA.productsSection.items.find((x) => x.id === id);
            if (prod) {
              document.title = prod.title + ' | Infra Viva';
              const sel = document.getElementById('f-product');
              if (sel) sel.value = prod.title;
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
        }
        home?.classList.remove('hidden');
        subpages.forEach((s) => s.classList.add('hidden'));
        document.title = SITE_DATA.seo.title;
      }

      window.addEventListener('hashchange', showRoute);
      showRoute();

      document.querySelectorAll('[data-route="home"]').forEach((link) => {
        link.addEventListener('click', (e) => {
          const section = link.getAttribute('data-section');
          if (section) {
            e.preventDefault();
            window.location.hash = '';
            showRoute();
            setTimeout(() => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' }), 60);
          }
        });
      });

      const mobileBtn = document.getElementById('mobile-menu-btn');
      const mobileMenu = document.getElementById('mobile-menu');
      if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
        mobileMenu.querySelectorAll('.mobile-link').forEach((el) =>
          el.addEventListener('click', () => mobileMenu.classList.add('hidden'))
        );
      }

      document.querySelectorAll('.inquiry-trigger').forEach((btn) => {
        btn.addEventListener('click', () => {
          const title = btn.getAttribute('data-select-product');
          const select = document.getElementById('f-product');
          if (select && title) select.value = title;
          document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
        });
      });

      const form = document.getElementById('inquiry-form');
      if (form) {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const name = document.getElementById('f-name').value.trim();
          const email = document.getElementById('f-email').value.trim();
          const product = document.getElementById('f-product').value;
          const phone = document.getElementById('f-phone').value.trim();
          const msg = document.getElementById('f-msg').value.trim();
          const err = document.getElementById('form-error');
          const ok = document.getElementById('form-success');
          const btn = form.querySelector('button[type="submit"]');
          err.classList.add('hidden');
          ok.classList.add('hidden');
          if (!name || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
            err.textContent = 'Prosimo, vnesite ime ter veljaven e-poštni naslov.';
            err.classList.remove('hidden');
            return;
          }
          const origLabel = btn ? btn.textContent : '';
          if (btn) { btn.disabled = true; btn.textContent = 'Pošiljanje…'; }
          const domEmailEl = document.querySelector('[data-email-link]');
          const domEmail = domEmailEl && domEmailEl.textContent ? domEmailEl.textContent.trim() : '';
          const targetEmail = (domEmail && /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(domEmail) ? domEmail : '') || (SITE_DATA.contact && SITE_DATA.contact.email ? String(SITE_DATA.contact.email).trim() : '') || 'bozo.vugrinec@siol.net';
          const subject = encodeURIComponent('Povpraševanje: ' + product);
          const body = encodeURIComponent('Ime: ' + name + '\\nTelefon: ' + phone + '\\nE-pošta: ' + email + '\\nIzdelek: ' + product + '\\n\\n' + msg);
          try {
            const res = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(targetEmail), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({
                _subject: 'Povpraševanje Infra Viva: ' + product,
                _replyto: email,
                _template: 'table',
                _captcha: 'false',
                'Izdelek / program': product,
                'Ime in priimek': name,
                Telefon: phone || 'ni navedeno',
                'E-pošta': email,
                Sporočilo: msg || '(brez dodatnega sporočila)'
              })
            });
            if (res.ok) {
              const data = await res.json();
              const msgLower = String(data.message || '').toLowerCase();
              if (data.success === true || data.success === 'true') {
                ok.textContent = 'Hvala! Vaše povpraševanje je bilo uspešno poslano na ' + targetEmail + '.';
                ok.classList.remove('hidden');
                form.reset();
                return;
              }
              if (msgLower.includes('activat') || msgLower.includes('confirm')) {
                ok.textContent = 'Za prvo neposredno pošiljanje je bilo na ' + targetEmail + ' poslano potrditveno sporočilo. Po enkratni potrditvi bodo prihodnja povpraševanja prispela samodejno. Za takojšnjo oddajo ';
                const link = document.createElement('a');
                link.className = 'underline font-medium text-[#D95D39]';
                link.href = 'mailto:' + targetEmail + '?subject=' + subject + '&body=' + body;
                link.textContent = 'kliknite tukaj';
                ok.appendChild(link);
                ok.appendChild(document.createTextNode('.'));
                ok.classList.remove('hidden');
                return;
              }
            }
          } catch {}
          finally {
            if (btn) { btn.disabled = false; btn.textContent = origLabel; }
          }
          ok.textContent = 'Povpraševanje je pripravljeno za pošiljanje. ';
          const fallbackLink = document.createElement('a');
          fallbackLink.className = 'underline font-medium text-[#D95D39]';
          fallbackLink.href = 'mailto:' + targetEmail + '?subject=' + subject + '&body=' + body;
          fallbackLink.textContent = 'Kliknite tukaj za oddajo na ' + targetEmail;
          ok.appendChild(fallbackLink);
          ok.appendChild(document.createTextNode('.'));
          ok.classList.remove('hidden');
        });
      }

      const footerAdminTrigger = document.getElementById('footer-admin-trigger');
      if (footerAdminTrigger) {
        footerAdminTrigger.addEventListener('click', () => {
          const now = Date.now();
          clickTimes = clickTimes.filter((t) => now - t < 1500);
          clickTimes.push(now);
          if (clickTimes.length >= 3) {
            clickTimes = [];
            const pin = window.prompt('Vnesite Admin PIN kodo:');
            if (pin === ADMIN_PIN) toggleAdmin(true);
          }
        });
      }

      function toggleAdmin(state) {
        document.body.classList.toggle('admin-active', state);
        document.getElementById('admin-bar')?.classList.toggle('hidden', !state);
        document.querySelectorAll('[data-edit]').forEach((el) => {
          el.setAttribute('contenteditable', state ? 'true' : 'false');
        });
      }

      document.getElementById('btn-exit-admin')?.addEventListener('click', () => toggleAdmin(false));
      document.getElementById('btn-email')?.addEventListener('click', () => {
        const current = (SITE_DATA.contact && SITE_DATA.contact.email) || '';
        const next = window.prompt('Prejemni e-poštni naslov za povpraševanja:', current);
        if (next === null) return;
        const cleaned = next.trim();
        if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(cleaned)) {
          window.alert('Prosimo, vnesite veljaven e-poštni naslov.');
          return;
        }
        SITE_DATA.contact.email = cleaned;
        document.querySelectorAll('[data-email-link]').forEach((a) => {
          a.setAttribute('href', 'mailto:' + cleaned);
          a.textContent = cleaned;
        });
        window.alert('E-poštni naslov je posodobljen na ' + cleaned + '. Ne pozabite shraniti ali izvoziti HTML.');
      });
      document.getElementById('btn-seo')?.addEventListener('click', () => {
        const t = window.prompt('SEO naslov strani (<title>):', document.title);
        if (t !== null && t.trim()) document.title = t.trim();
        const meta = document.querySelector('meta[name="description"]');
        const d = window.prompt('SEO opis (<meta name="description">):', meta ? meta.content : '');
        if (meta && d !== null) meta.setAttribute('content', d.trim());
      });
      document.getElementById('btn-save')?.addEventListener('click', () => {
        localStorage.setItem('infraviva_exported_html', document.documentElement.outerHTML);
        window.alert('Spremembe so shranjene v lokalni pomnilnik brskalnika.');
      });
      document.getElementById('btn-export')?.addEventListener('click', () => {
        toggleAdmin(false);
        const blob = new Blob(['<!doctype html>\\n' + document.documentElement.outerHTML], { type: 'text/html;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'infraviva-posodobljeno.html';
        a.click();
        URL.revokeObjectURL(a.href);
      });
      const slideImgs = Array.from(document.querySelectorAll('[data-slide-img]'));
      const slideDots = Array.from(document.querySelectorAll('[data-slide-dot]'));
      if (slideImgs.length > 1) {
        let idx = 0;
        const setSlide = (nextIdx) => {
          idx = (nextIdx + slideImgs.length) % slideImgs.length;
          slideImgs.forEach((img, i) => {
            img.classList.toggle('opacity-100', i === idx);
            img.classList.toggle('scale-100', i === idx);
            img.classList.toggle('z-[1]', i === idx);
            img.classList.toggle('opacity-0', i !== idx);
            img.classList.toggle('scale-[1.03]', i !== idx);
            img.classList.toggle('z-0', i !== idx);
            img.classList.toggle('pointer-events-none', i !== idx);
          });
          slideDots.forEach((dot, i) => {
            const bar = dot.querySelector('span');
            if (bar) {
              bar.classList.toggle('bg-[#D95D39]', i === idx);
              bar.classList.toggle('bg-white/40', i !== idx);
            }
          });
          const active = slideImgs[idx];
          const link = document.getElementById('slide-link');
          const lbl = document.getElementById('slide-label');
          const ttl = document.getElementById('slide-title');
          const sub = document.getElementById('slide-subtitle');
          if (link) link.setAttribute('href', active.getAttribute('data-href') || '#ponudba');
          if (lbl) lbl.textContent = active.getAttribute('data-label') || '';
          if (ttl) ttl.textContent = active.getAttribute('data-title') || '';
          if (sub) sub.textContent = active.getAttribute('data-subtitle') || '';
        };
        slideDots.forEach((dot, i) => dot.addEventListener('click', () => setSlide(i)));
        let timer = setInterval(() => setSlide(idx + 1), 4800);
        const box = document.getElementById('hero-slideshow');
        box?.addEventListener('mouseenter', () => { clearInterval(timer); });
        box?.addEventListener('mouseleave', () => { timer = setInterval(() => setSlide(idx + 1), 4800); });
      }
    })();
  </script>
</body>
</html>`;
}
