import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Phone } from 'lucide-react';
import { HeaterComponentItem, ProductItem, SiteContent } from '../data/siteContent';
import { BrandMark } from './BrandMark';
import { EditableText } from './EditableText';
import { ProductMedia } from './ProductMedia';
import { HeaterComponentsSection } from './HeaterComponentsSection';
import { ContactSection } from './ContactSection';
import { Reveal } from './Reveal';

interface ProductSubpageProps {
  product: ProductItem;
  allProducts: ProductItem[];
  heaterComponents: HeaterComponentItem[];
  brandName: string;
  logoImage: string;
  contact: SiteContent['contact'];
  isAdmin: boolean;
  onGoHome: (sectionId?: string) => void;
  onOpenProductPage: (productId: string) => void;
  onUpdateProduct: (id: string, patch: Partial<ProductItem>) => void;
  onUpdateHeaterComponents: (nextItems: HeaterComponentItem[]) => void;
  onUpdateContact: (patch: Partial<SiteContent['contact']>) => void;
  onReplaceProductImage: (product: ProductItem) => void;
  onSelectInquiryProduct: (title: string) => void;
}

export const ProductSubpage: React.FC<ProductSubpageProps> = ({
  product,
  allProducts,
  heaterComponents,
  brandName,
  logoImage,
  contact,
  isAdmin,
  onGoHome,
  onOpenProductPage,
  onUpdateProduct,
  onUpdateHeaterComponents,
  onUpdateContact,
  onReplaceProductImage,
  onSelectInquiryProduct,
}) => {
  const [prefillMessage, setPrefillMessage] = useState('');
  const currentIdx = allProducts.findIndex((item) => item.id === product.id);
  const prevProduct = currentIdx > 0 ? allProducts[currentIdx - 1] : allProducts[allProducts.length - 1];
  const nextProduct = currentIdx < allProducts.length - 1 ? allProducts[currentIdx + 1] : allProducts[0];

  const scrollToForm = () => {
    onSelectInquiryProduct(product.title);
    document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmitHeaterSelection = (summaryMessage: string) => {
    onSelectInquiryProduct(product.title);
    setPrefillMessage(summaryMessage);
    document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div key={product.id} className="animate-page-enter">
      {/* Subpage Breadcrumb + Brand Signature */}
      <section className="border-b border-[#E6E0D6] bg-[#F3EFE8]/55">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#526071]">
            <button
              type="button"
              onClick={() => onGoHome()}
              className="inline-flex items-center gap-1.5 font-medium text-[#1E293B] hover:text-[#D95D39] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Domov</span>
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onGoHome('ponudba')}
              className="hover:text-[#D95D39] transition-colors"
            >
              Ponudba
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#D95D39] font-medium tabular-nums">
              {product.index}. {product.shortTitle}
            </span>
          </div>

          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onGoHome();
            }}
            className="inline-flex items-center hover:opacity-85 transition-opacity shrink-0"
            title={brandName}
          >
            <BrandMark src={logoImage} brandName={brandName} size="subpage" />
          </a>
        </div>
      </section>

      {/* Main Product Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 min-w-0 flex">
            <div className="w-full rounded-2xl overflow-hidden border border-[#E6E0D6] bg-white shadow-[0_14px_38px_-18px_rgba(30,41,59,0.12)] group">
              <ProductMedia
                src={product.image}
                alt={product.imageAlt}
                label={product.shortTitle}
                illustrationKey={product.illustrationKey}
                isAdmin={isAdmin}
                aspectClass="aspect-[4/3] lg:h-full w-full"
                onReplaceImage={() => onReplaceProductImage(product)}
              />
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs text-[#526071] tabular-nums">
              <span className="font-semibold text-[#D95D39]">{product.index}.</span>
              <span aria-hidden="true">·</span>
              <EditableText
                value={product.category}
                onChange={(v) => onUpdateProduct(product.id, { category: v })}
                isAdmin={isAdmin}
              />
            </div>

            <EditableText
              as="h1"
              value={product.title}
              onChange={(v) => onUpdateProduct(product.id, { title: v })}
              isAdmin={isAdmin}
              className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] tracking-tight text-[#1E293B]"
            />

            <EditableText
              as="p"
              value={product.subtitle}
              onChange={(v) => onUpdateProduct(product.id, { subtitle: v })}
              isAdmin={isAdmin}
              className="mt-3 text-lg font-medium text-[#1E293B]/80"
            />

            <EditableText
              as="p"
              multiline
              value={product.longDescription}
              onChange={(v) => onUpdateProduct(product.id, { longDescription: v })}
              isAdmin={isAdmin}
              className="mt-5 text-[15.5px] leading-relaxed text-[#526071]"
            />

            <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
              <button
                type="button"
                onClick={scrollToForm}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] text-white text-sm font-medium transition-colors text-center whitespace-normal sm:whitespace-nowrap"
              >
                <span>Povpraševanje za ta program</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <a
                href={contact.phoneHref}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-lg border border-[#E6E0D6] bg-white hover:border-[#1E293B]/40 text-[#1E293B] text-sm font-medium transition-colors whitespace-nowrap tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#D95D39] shrink-0" aria-hidden="true" />
                <span>{contact.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Details Grid: Advantages, Ideal For, Specs */}
      <section className="py-12 lg:py-16 bg-[#F3EFE8]/60 border-y border-[#E6E0D6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8">
          <Reveal className="lg:col-span-4 bg-white border border-[#E6E0D6] rounded-2xl p-5 sm:p-7">
            <h2 className="font-display text-xl text-[#1E293B]">Ključne prednosti</h2>
            <ul className="mt-4 space-y-3">
              {product.highlights.map((highlight, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#526071]">
                  <Check className="w-4 h-4 text-[#D95D39] mt-0.5 shrink-0" aria-hidden="true" />
                  <EditableText
                    value={highlight}
                    onChange={(v) =>
                      onUpdateProduct(product.id, {
                        highlights: product.highlights.map((h, i) => (i === idx ? v : h)),
                      })
                    }
                    isAdmin={isAdmin}
                    className="flex-1"
                  />
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delayMs={60} className="lg:col-span-4 bg-white border border-[#E6E0D6] rounded-2xl p-5 sm:p-7">
            <h2 className="font-display text-xl text-[#1E293B]">Komu je namenjeno</h2>
            <ul className="mt-4 space-y-3">
              {product.idealFor.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#526071]">
                  <Check className="w-4 h-4 text-[#D95D39] mt-0.5 shrink-0" aria-hidden="true" />
                  <EditableText
                    value={item}
                    onChange={(v) =>
                      onUpdateProduct(product.id, {
                        idealFor: product.idealFor.map((entry, i) => (i === idx ? v : entry)),
                      })
                    }
                    isAdmin={isAdmin}
                    className="flex-1"
                  />
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delayMs={120} className="lg:col-span-4 bg-white border border-[#E6E0D6] rounded-2xl p-5 sm:p-7">
            <h2 className="font-display text-xl text-[#1E293B]">Značilnosti izvedbe</h2>
            <dl className="mt-4 divide-y divide-[#E6E0D6]">
              {product.specs.map((spec, idx) => (
                <div key={idx} className="py-2.5 first:pt-0 last:pb-0">
                  <dt className="text-xs font-medium text-[#526071]">{spec.label}</dt>
                  <dd className="mt-0.5 text-sm font-medium text-[#1E293B]">
                    <EditableText
                      value={spec.value}
                      onChange={(v) =>
                        onUpdateProduct(product.id, {
                          specs: product.specs.map((s, i) =>
                            i === idx ? { ...s, value: v } : s
                          ),
                        })
                      }
                      isAdmin={isAdmin}
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        {/* Next / Previous Subpage Switcher */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 grid sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onOpenProductPage(prevProduct.id)}
            className="text-left p-5 rounded-xl bg-white border border-[#E6E0D6] hover:border-[#D95D39]/50 transition-colors group"
          >
            <div className="text-xs text-[#526071] inline-flex items-center gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Prejšnji program</span>
            </div>
            <div className="mt-1.5 font-display text-lg text-[#1E293B] group-hover:text-[#D95D39] transition-colors">
              {prevProduct.index}. {prevProduct.shortTitle}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenProductPage(nextProduct.id)}
            className="text-left sm:text-right p-5 rounded-xl bg-white border border-[#E6E0D6] hover:border-[#D95D39]/50 transition-colors group"
          >
            <div className="text-xs text-[#526071] inline-flex items-center gap-1.5">
              <span>Naslednji program</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
            <div className="mt-1.5 font-display text-lg text-[#1E293B] group-hover:text-[#D95D39] transition-colors">
              {nextProduct.index}. {nextProduct.shortTitle}
            </div>
          </button>
        </div>
      </section>

      {/* Individual IR heater components configurator on Infra grelci & Nadgradnja finskih savn subpages */}
      {(product.group === 'grelci' || product.id === 'nadgradnja-finskih-savn') && (
        <HeaterComponentsSection
          items={heaterComponents}
          isAdmin={isAdmin}
          onUpdateItems={onUpdateHeaterComponents}
          onSubmitSelection={handleSubmitHeaterSelection}
        />
      )}

      {/* Embedded Pre-selected Inquiry Form */}
      <ContactSection
        contact={contact}
        products={allProducts}
        selectedProduct={product.title}
        isAdmin={isAdmin}
        prefillMessage={prefillMessage}
        onUpdateContact={onUpdateContact}
        onSelectProductChange={onSelectInquiryProduct}
      />
    </div>
  );
};
