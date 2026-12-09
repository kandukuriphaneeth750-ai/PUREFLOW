import {useMemo, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {BUSINESS_INFO, SERVICES, buildWhatsAppUrl} from '../data/business';
import {ScrollRevealCopy, ScrollRevealHeading} from './ScrollRevealText';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function sanitizeTextField(raw: string, maxLen: number): string {
  // Remove non-printable ASCII control characters (keeping newlines only when needed)
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, maxLen).trim();
}

interface BookingFormState {
  name: string;
  phone: string;
  location: string;
  service: string;
  preferredDate: string;
  description: string;
}

const INITIAL_FORM: BookingFormState = {
  name: '',
  phone: '',
  location: '',
  service: SERVICES[0].title,
  preferredDate: '',
  description: '',
};

export function ContactBookingSection() {
  const prefersReducedMotion = useReducedMotion();
  const [form, setForm] = useState<BookingFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof BookingFormState, string>>>({});
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [submittedPreview, setSubmittedPreview] = useState<string>('');

  const todayIso = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  const updateField = <K extends keyof BookingFormState>(field: K, value: BookingFormState[K]) => {
    setForm((prev) => ({...prev, [field]: value}));
    setErrors((prev) => ({...prev, [field]: undefined}));
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof BookingFormState, string>> = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name.';
    }
    const cleanDigits = form.phone.replace(/[^\d+]/g, '');
    if (cleanDigits.replace(/\+/g, '').length < 10) {
      nextErrors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (form.location.trim().length < 2) {
      nextErrors.location = 'Please enter your area or locality in Hyderabad.';
    }
    if (form.description.trim().length < 6) {
      nextErrors.description = 'Please briefly describe the drain or surface cleaning issue.';
    }
    setErrors(nextErrors);

    const firstInvalidField = (['name', 'phone', 'location', 'description'] as const).find(
      (field) => Boolean(nextErrors[field])
    );
    if (firstInvalidField) {
      const idMap: Record<typeof firstInvalidField, string> = {
        name: 'pf-name',
        phone: 'pf-phone',
        location: 'pf-location',
        description: 'pf-description',
      };
      document.getElementById(idMap[firstInvalidField])?.focus();
    }

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    const cleanName = sanitizeTextField(form.name, 80);
    const cleanPhone = sanitizeTextField(form.phone, 20);
    const cleanLocation = sanitizeTextField(form.location, 120);
    const cleanService = sanitizeTextField(form.service, 80);
    const cleanDate =
      form.preferredDate && ISO_DATE_REGEX.test(form.preferredDate)
        ? form.preferredDate
        : 'As soon as available';
    const cleanDescription = sanitizeTextField(form.description, 600);

    const lines = [
      'Hello PureFlow! I would like to request a service quotation in Hyderabad.',
      '',
      `Name: ${cleanName}`,
      `Phone: ${cleanPhone}`,
      `Location: ${cleanLocation}`,
      `Required Service: ${cleanService}`,
      `Preferred Date: ${cleanDate}`,
      `Issue Details: ${cleanDescription}`,
    ];

    const formattedMessage = lines.join('\n');
    const url = buildWhatsAppUrl(formattedMessage);
    setSubmittedPreview(formattedMessage);
    setSubmittedUrl(url);

    // Open WhatsApp via a clean synthetic anchor click (no window.open/alert) so customer can review and send
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  return (
    <section id="contact" className="bg-[#F5FAFF] text-[#061525] py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Direct Contact Info */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, y: 18}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, margin: '-50px'}}
            transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-5"
          >
            <ScrollRevealCopy>
              <p className="text-sm font-semibold text-[#0077FF] tracking-tight">
                Book via WhatsApp or Call
              </p>
            </ScrollRevealCopy>
            <ScrollRevealHeading
              text="Request a Quotation Anytime, Day or Night"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061525] text-balance"
            />
            <ScrollRevealCopy delay={0.12}>
              <p className="mt-3.5 text-base text-[#061525]/72 leading-relaxed">
                Fill out the enquiry form to prepare a clean, structured WhatsApp message with your
                service details. You can review the message directly in WhatsApp before sending.
              </p>
            </ScrollRevealCopy>

            <div className="mt-8 space-y-5 border-t border-[#061525]/10 pt-7">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="flex items-start gap-4 group p-4 rounded-xl bg-white border border-[#061525]/10 hover:border-[#0077FF]/40 transition-colors"
              >
                <span className="p-2.5 rounded-lg bg-[#F5FAFF] text-[#0077FF] shrink-0">
                  <Phone className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-medium text-[#061525]/55">24/7 Direct Phone</p>
                  <p className="mt-0.5 font-display font-mono-tabular text-lg font-bold text-[#061525] group-hover:text-[#0077FF] transition-colors">
                    {BUSINESS_INFO.phoneDisplay}
                  </p>
                </div>
              </a>

              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 group p-4 rounded-xl bg-white border border-[#061525]/10 hover:border-[#25D366]/60 transition-colors"
              >
                <span className="p-2.5 rounded-lg bg-[#25D366]/12 text-[#169b49] shrink-0">
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-medium text-[#061525]/55">Instant WhatsApp Chat</p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#061525] group-hover:text-[#169b49] transition-colors">
                    Chat with PureFlow on WhatsApp
                  </p>
                  <p className="mt-0.5 text-xs text-[#061525]/60">
                    Share issue photos directly in WhatsApp for faster estimates
                  </p>
                </div>
              </a>

              <div className="flex flex-col gap-3 px-1 pt-2 text-sm text-[#061525]/72">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#0077FF] shrink-0" aria-hidden="true" />
                  <span>{BUSINESS_INFO.hoursLabel}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#0077FF] shrink-0" aria-hidden="true" />
                  <span>{BUSINESS_INFO.serviceArea}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Form Card */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, y: 18}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, margin: '-50px'}}
            transition={{duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-7 rounded-2xl bg-white border border-[#061525]/10 p-6 sm:p-8"
          >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="pf-name"
                    className="block text-sm font-semibold text-[#061525] mb-1.5"
                  >
                    Customer Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="pf-name"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="name"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F5FAFF] border text-sm text-[#061525] placeholder:text-[#061525]/40 focus:outline-none focus:ring-2 focus:ring-[#0077FF] ${
                      errors.name ? 'border-red-500' : 'border-[#061525]/15'
                    }`}
                  />
                  {errors.name ? (
                    <p className="mt-1 text-xs text-red-600" role="alert">
                      {errors.name}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="pf-phone"
                    className="block text-sm font-semibold text-[#061525] mb-1.5"
                  >
                    Phone Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="pf-phone"
                    type="tel"
                    required
                    maxLength={20}
                    autoComplete="tel"
                    placeholder="+91 98XXX XXXXX"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F5FAFF] border text-sm font-mono-tabular text-[#061525] placeholder:text-[#061525]/40 focus:outline-none focus:ring-2 focus:ring-[#0077FF] ${
                      errors.phone ? 'border-red-500' : 'border-[#061525]/15'
                    }`}
                  />
                  {errors.phone ? (
                    <p className="mt-1 text-xs text-red-600" role="alert">
                      {errors.phone}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="pf-location"
                    className="block text-sm font-semibold text-[#061525] mb-1.5"
                  >
                    Hyderabad Location <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="pf-location"
                    type="text"
                    required
                    maxLength={120}
                    placeholder="e.g., Kukatpally, Madhapur, Gachibowli"
                    value={form.location}
                    onChange={(e) => updateField('location', e.target.value)}
                    className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F5FAFF] border text-sm text-[#061525] placeholder:text-[#061525]/40 focus:outline-none focus:ring-2 focus:ring-[#0077FF] ${
                      errors.location ? 'border-red-500' : 'border-[#061525]/15'
                    }`}
                  />
                  {errors.location ? (
                    <p className="mt-1 text-xs text-red-600" role="alert">
                      {errors.location}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="pf-date"
                    className="block text-sm font-semibold text-[#061525] mb-1.5"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="pf-date"
                    type="date"
                    min={todayIso}
                    value={form.preferredDate}
                    onChange={(e) => updateField('preferredDate', e.target.value)}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F5FAFF] border border-[#061525]/15 text-sm font-mono-tabular text-[#061525] focus:outline-none focus:ring-2 focus:ring-[#0077FF]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="pf-service"
                  className="block text-sm font-semibold text-[#061525] mb-1.5"
                >
                  Required Service
                </label>
                <select
                  id="pf-service"
                  value={form.service}
                  onChange={(e) => updateField('service', e.target.value)}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F5FAFF] border border-[#061525]/15 text-sm text-[#061525] focus:outline-none focus:ring-2 focus:ring-[#0077FF]"
                >
                  {SERVICES.map((svc) => (
                    <option key={svc.id} value={svc.title}>
                      {svc.title}
                    </option>
                  ))}
                  <option value="General Cleaning Enquiry">General Cleaning Enquiry</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="pf-description"
                  className="block text-sm font-semibold text-[#061525] mb-1.5"
                >
                  Description of the Issue <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="pf-description"
                  rows={4}
                  required
                  maxLength={600}
                  placeholder="Describe the blocked drain, sewer line issue, or surface area that needs pressure washing..."
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl bg-[#F5FAFF] border text-sm text-[#061525] placeholder:text-[#061525]/40 focus:outline-none focus:ring-2 focus:ring-[#0077FF] resize-y ${
                    errors.description ? 'border-red-500' : 'border-[#061525]/15'
                  }`}
                />
                {errors.description ? (
                  <p className="mt-1 text-xs text-red-600" role="alert">
                    {errors.description}
                  </p>
                ) : null}
              </div>

              <button
                type="submit"
                className="pf-cta-sheen relative overflow-hidden w-full min-h-[52px] px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1fb857] text-[#03190d] font-semibold text-base inline-flex items-center justify-center gap-2.5 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077FF] focus-visible:ring-offset-2"
              >
                <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                Prepare &amp; Open WhatsApp Enquiry
              </button>

              <p className="text-xs text-[#061525]/55 text-center">
                Opens WhatsApp with your message pre-filled so you can review and tap Send yourself.
              </p>
            </form>

            {/* Confirmation & Direct Review Box */}
            {submittedUrl ? (
              <div
                role="status"
                className="mt-6 rounded-xl bg-[#F5FAFF] border border-[#25D366]/45 p-5"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#169b49] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-sm font-bold text-[#061525]">
                      WhatsApp Enquiry Ready to Send
                    </p>
                    <p className="mt-1 text-xs text-[#061525]/70">
                      If WhatsApp did not open automatically, tap the button below to review and
                      send your message to PureFlow.
                    </p>
                    <pre className="mt-3 p-3 rounded-lg bg-white border border-[#061525]/10 text-xs text-[#061525]/85 whitespace-pre-wrap font-sans leading-relaxed">
                      {submittedPreview}
                    </pre>
                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                      <a
                        href={submittedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#25D366] hover:bg-[#1fb857] text-[#03190d] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
                      >
                        Open in WhatsApp
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setForm(INITIAL_FORM);
                          setErrors({});
                          setSubmittedUrl(null);
                          setSubmittedPreview('');
                        }}
                        className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-lg border border-[#061525]/15 hover:bg-white text-[#061525] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
                      >
                        New Enquiry
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
