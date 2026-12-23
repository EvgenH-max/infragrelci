import React, { useState, useEffect } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  User,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import { ProductItem, SiteContent } from '../data/siteContent';
import { EditableText } from './EditableText';
import { BrandMark } from './BrandMark';

interface ContactSectionProps {
  contact: SiteContent['contact'];
  products: ProductItem[];
  selectedProduct: string;
  isAdmin: boolean;
  brandName?: string;
  logoImage?: string;
  showBrandMark?: boolean;
  prefillMessage?: string;
  onUpdateContact: (patch: Partial<SiteContent['contact']>) => void;
  onSelectProductChange: (title: string) => void;
}

type SubmitState = 'idle' | 'sending' | 'sent' | 'activation_needed' | 'fallback';

export const ContactSection: React.FC<ContactSectionProps> = ({
  contact,
  products,
  selectedProduct,
  isAdmin,
  brandName = 'Infra Viva',
  logoImage = '',
  showBrandMark = false,
  prefillMessage,
  onUpdateContact,
  onSelectProductChange,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // anti-spam honeypot
  const [consent, setConsent] = useState(true);
  const [error, setError] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [deliveredEmail, setDeliveredEmail] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const defaultRecipientEmail = 'bozo.vugrinec@siol.net';
  const configuredEmail = contact.email.trim();
  const isConfiguredEmailValid =
    configuredEmail.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configuredEmail);
  const recipientEmail = isConfiguredEmailValid ? configuredEmail : defaultRecipientEmail;
  const displayEmail = configuredEmail || defaultRecipientEmail;

  useEffect(() => {
    if (submitState !== 'idle') {
      setSubmitState('idle');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProduct]);

  useEffect(() => {
    if (prefillMessage) {
      setMessage(prefillMessage);
      setSubmitState('idle');
    }
  }, [prefillMessage]);

  const formattedPlainText = [
    `Izdelek / program: ${selectedProduct}`,
    `Ime in priimek: ${name}`,
    `Telefon: ${phone || '—'}`,
    `E-pošta: ${email}`,
    '',
    'Sporočilo:',
    message || 'Prosim za več informacij in svetovanje.',
  ].join('\n');

  const mailtoSubject = encodeURIComponent(`Povpraševanje: ${selectedProduct}`);
  const mailtoBody = encodeURIComponent(`Pozdravljeni,\n\n${formattedPlainText}\n`);
  const mailtoHref = `mailto:${displayEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedPlainText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setError('Prosimo, vnesite vaše ime in priimek.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Prosimo, vnesite veljaven e-poštni naslov.');
      return;
    }

    if (trimmedPhone && !/^[+\d\s()/-]{6,}$/.test(trimmedPhone)) {
      setError('Prosimo, preverite obliko telefonske številke.');
      return;
    }

    if (!consent) {
      setError('Prosimo, potrdite soglasje za pripravo odgovora na povpraševanje.');
      return;
    }

    setSubmitState('sending');

    // Step 1: Try our own Express backend route (/api/inquiry -> SMTP or Resend)
    try {
      const apiRes = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          product: selectedProduct,
          message: message.trim(),
          website,
        }),
      });

      if (apiRes.ok) {
        const data = (await apiRes.json()) as {
          ok?: boolean;
          delivered?: boolean;
          reason?: string;
          recipient?: string;
        };
        if (data.delivered) {
          setDeliveredEmail(data.recipient || recipientEmail);
          setSubmitState('sent');
          return;
        }
      } else if (apiRes.status === 400 || apiRes.status === 429) {
        const errData = (await apiRes.json()) as { error?: string };
        setError(errData.error || 'Oddaja ni uspela. Preverite vnesene podatke.');
        setSubmitState('idle');
        return;
      }
    } catch {
      // Backend unavailable (e.g. static hosting) -> fall through to FormSubmit
    }

    // Step 2: Direct browser delivery via FormSubmit -> current contact email
    try {
      const formRes = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        body: JSON.stringify({
          _subject: `Povpraševanje Infra Viva: ${selectedProduct}`,
          _replyto: trimmedEmail,
          _template: 'table',
          _captcha: 'false',
          _honey: website,
          'Izdelek / program': selectedProduct,
          'Ime in priimek': trimmedName,
          Telefon: trimmedPhone || 'ni navedeno',
          'E-pošta': trimmedEmail,
          Sporočilo: message.trim() || '(brez dodatnega sporočila)',
        }),
      });

      if (formRes.ok) {
        const formData = (await formRes.json()) as { success?: string | boolean; message?: string };
        const isSuccess = formData.success === true || formData.success === 'true';
        const msgLower = String(formData.message || '').toLowerCase();

        if (isSuccess) {
          setDeliveredEmail(recipientEmail);
          setSubmitState('sent');
          return;
        }
        if (msgLower.includes('activat') || msgLower.includes('confirm')) {
          setSubmitState('activation_needed');
          return;
        }
      }
    } catch {
      // Network/CORS blocked -> show honest mailto + copy fallback
    }

    setSubmitState('fallback');
  };

  const resetForm = () => {
    setSubmitState('idle');
    setDeliveredEmail('');
    setName('');
    setPhone('');
    setEmail('');
    setMessage('');
    setError('');
  };

  return (
    <section id="kontakt" className="scroll-mt-24 lg:scroll-mt-36 py-12 sm:py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left column: details */}
          <div className="lg:col-span-5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              {showBrandMark && (
                <BrandMark src={logoImage} brandName={brandName} size="section-sm" />
              )}
              {showBrandMark && (
                <span aria-hidden="true" className="hidden sm:inline text-[#E6E0D6]">
                  |
                </span>
              )}
              <EditableText
                as="div"
                value={contact.kicker}
                onChange={(v) => onUpdateContact({ kicker: v })}
                isAdmin={isAdmin}
                className="text-xs font-medium text-[#D95D39]"
              />
            </div>
            <EditableText
              as="h2"
              value={contact.heading}
              onChange={(v) => onUpdateContact({ heading: v })}
              isAdmin={isAdmin}
              className="mt-2.5 font-display text-3xl sm:text-4xl text-[#1E293B] tracking-tight"
            />
            <EditableText
              as="p"
              multiline
              value={contact.intro}
              onChange={(v) => onUpdateContact({ intro: v })}
              isAdmin={isAdmin}
              className="mt-4 text-[15px] leading-relaxed text-[#526071]"
            />

            <div className="mt-9 pt-7 border-t border-[#E6E0D6] space-y-4">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-[#D95D39] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <EditableText
                    as="div"
                    value={contact.company}
                    onChange={(v) => onUpdateContact({ company: v })}
                    isAdmin={isAdmin}
                    className="text-sm font-semibold text-[#1E293B]"
                  />
                  <EditableText
                    as="div"
                    value={contact.address}
                    onChange={(v) => onUpdateContact({ address: v })}
                    isAdmin={isAdmin}
                    className="text-sm text-[#526071]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <User className="w-4 h-4 text-[#D95D39] shrink-0" aria-hidden="true" />
                <EditableText
                  as="div"
                  value={contact.person}
                  onChange={(v) => onUpdateContact({ person: v })}
                  isAdmin={isAdmin}
                  className="text-sm text-[#1E293B]"
                />
              </div>

              <div className="flex items-center gap-3.5">
                <Phone className="w-4 h-4 text-[#D95D39] shrink-0" aria-hidden="true" />
                {isAdmin ? (
                  <EditableText
                    as="div"
                    value={contact.phoneDisplay}
                    onChange={(v) => onUpdateContact({ phoneDisplay: v })}
                    isAdmin={isAdmin}
                    className="text-sm font-semibold text-[#D95D39] tabular-nums"
                  />
                ) : (
                  <a
                    href={contact.phoneHref}
                    className="text-sm font-semibold text-[#D95D39] hover:underline tabular-nums"
                  >
                    {contact.phoneDisplay}
                  </a>
                )}
              </div>

              <div className="flex items-center gap-3.5">
                <Mail className="w-4 h-4 text-[#D95D39] shrink-0" aria-hidden="true" />
                {isAdmin ? (
                  <EditableText
                    as="div"
                    value={contact.email}
                    onChange={(v) => onUpdateContact({ email: v })}
                    isAdmin={isAdmin}
                    className="text-sm text-[#1E293B]"
                  />
                ) : (
                  <a
                    href={`mailto:${displayEmail}`}
                    className="text-sm text-[#1E293B] hover:text-[#D95D39] underline underline-offset-4 decoration-[#E6E0D6] hover:decoration-[#D95D39] transition-colors"
                  >
                    {displayEmail}
                  </a>
                )}
              </div>

              <EditableText
                as="p"
                value={contact.hours}
                onChange={(v) => onUpdateContact({ hours: v })}
                isAdmin={isAdmin}
                className="pt-2 text-xs text-[#526071]"
              />
            </div>
          </div>

          {/* Right column: interactive inquiry form */}
          <div className="lg:col-span-7 bg-white border border-[#E6E0D6] rounded-2xl p-6 sm:p-9">
            {submitState === 'sent' ? (
              <div className="py-6 space-y-5">
                <div className="flex items-center gap-3 text-[#1E293B]">
                  <CheckCircle2 className="w-6 h-6 text-[#2E7D32] shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-2xl">Povpraševanje je bilo uspešno poslano</h3>
                </div>
                <p className="text-[15px] leading-relaxed text-[#526071]">
                  Hvala, <strong className="text-[#1E293B]">{name}</strong>. Vaše povpraševanje za{' '}
                  <strong className="text-[#1E293B]">{selectedProduct}</strong> je bilo posredovano na naslov{' '}
                  <strong className="text-[#1E293B]">{deliveredEmail || recipientEmail}</strong>. Odgovorimo vam v najkrajšem možnem času.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-5 py-2.5 rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] text-white text-sm font-medium transition-colors"
                  >
                    Pošlji novo povpraševanje
                  </button>
                  <a
                    href={contact.phoneHref}
                    className="px-4 py-2.5 rounded-lg border border-[#E6E0D6] text-sm font-medium text-[#1E293B] hover:bg-[#FAF9F6] transition-colors tabular-nums"
                  >
                    Pokličite {contact.phoneDisplay}
                  </a>
                </div>
              </div>
            ) : submitState === 'activation_needed' || submitState === 'fallback' ? (
              <div className="py-5 space-y-5">
                <div className="flex items-start gap-3 text-[#1E293B]">
                  <AlertCircle className="w-6 h-6 text-[#D95D39] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-2xl">
                      {submitState === 'activation_needed'
                        ? 'Potrebna je enkratna potrditev prejemnega e-naslova'
                        : 'Dokončajte oddajo prek e-pošte'}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-[#526071]">
                      {submitState === 'activation_needed'
                        ? `Za prvo neposredno pošiljanje je bilo na ${displayEmail} poslano potrditveno sporočilo. Po enkratnem kliku na povezavo bodo vsa prihodnja povpraševanja prispela samodejno. Za takojšnjo oddajo tega sporočila kliknite spodnji gumb:`
                        : `Neposredno pošiljanje trenutno ni na voljo. Vaše povpraševanje smo pripravili za takojšnje pošiljanje na ${displayEmail} prek vašega e-poštnega programa ali kopiranja:`}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] text-white text-sm font-medium transition-colors"
                  >
                    <span>Pošlji na {displayEmail}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E6E0D6] text-sm font-medium text-[#1E293B] hover:bg-[#FAF9F6] transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#2E7D32]" aria-hidden="true" />
                        <span>Kopirano</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Kopiraj sporočilo</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitState('idle')}
                    className="text-sm text-[#526071] hover:text-[#1E293B] underline underline-offset-4"
                  >
                    Nazaj na obrazec
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* Anti-spam honeypot field (hidden from real visitors) */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="inquiry-website">Ne izpolnjujte</label>
                  <input
                    id="inquiry-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-product"
                    className="block text-sm font-medium text-[#1E293B] mb-1.5"
                  >
                    Izbrani program / izdelek
                  </label>
                  <select
                    id="inquiry-product"
                    value={selectedProduct}
                    onChange={(e) => onSelectProductChange(e.target.value)}
                    className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] focus:outline-none focus:border-[#D95D39] transition-colors"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.index}. {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="inquiry-name"
                      className="block text-sm font-medium text-[#1E293B] mb-1.5"
                    >
                      Ime in priimek *
                    </label>
                    <input
                      id="inquiry-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Janez Novak"
                      className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#526071]/60 focus:outline-none focus:border-[#D95D39] transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="inquiry-phone"
                      className="block text-sm font-medium text-[#1E293B] mb-1.5"
                    >
                      Telefonska številka
                    </label>
                    <input
                      id="inquiry-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="040 123 456"
                      className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#526071]/60 focus:outline-none focus:border-[#D95D39] transition-colors tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-sm font-medium text-[#1E293B] mb-1.5"
                  >
                    E-poštni naslov *
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ime@primer.si"
                    className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#526071]/60 focus:outline-none focus:border-[#D95D39] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-message"
                    className="block text-sm font-medium text-[#1E293B] mb-1.5"
                  >
                    Vaše vprašanje ali opis prostora
                  </label>
                  <textarea
                    id="inquiry-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Npr. mere prostora, želja po montaži ali vprašanje o delovanju…"
                    className="w-full rounded-lg border border-[#E6E0D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#526071]/60 focus:outline-none focus:border-[#D95D39] transition-colors"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#526071] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 accent-[#D95D39]"
                  />
                  <span>
                    Strinjam se, da se moji podatki uporabijo izključno za odgovor na to povpraševanje.
                  </span>
                </label>

                {error && (
                  <p role="alert" className="text-sm font-medium text-[#B42318]">
                    {error}
                  </p>
                )}

                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={submitState === 'sending'}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D95D39] hover:bg-[#BF4A28] disabled:opacity-70 text-white text-sm font-medium transition-colors"
                  >
                    {submitState === 'sending' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Pošiljanje…</span>
                      </>
                    ) : (
                      <>
                        <span>Pošlji povpraševanje</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                  <span className="text-xs text-[#526071]">
                    Odgovorimo praviloma v enem delovnem dnevu.
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
