import {motion, useReducedMotion} from 'motion/react';
import {Building2, Clock, Droplets, MapPin, ShieldCheck, Wrench} from 'lucide-react';
import {ABOUT_IMAGE, BUSINESS_INFO, buildWhatsAppUrl} from '../data/business';
import {SafeImage} from './SafeImage';
import {ScrollRevealCopy, ScrollRevealHeading} from './ScrollRevealText';

const PILLARS = [
  {
    icon: Droplets,
    title: 'Drain Cleaning & Pressure Washing',
    detail:
      'Focused on both subterranean drainage lines and exterior hardscapes—clearing blockages and lifting stubborn grime.',
  },
  {
    icon: Building2,
    title: 'Residential & Commercial Enquiries',
    detail:
      'Supporting independent homes, villas, apartment complexes, storefronts, restaurants, and commercial premises.',
  },
  {
    icon: Clock,
    title: '24/7 Service Availability',
    detail:
      'Drain emergencies rarely wait for business hours. Reach our Hyderabad team day or night by phone or WhatsApp.',
  },
  {
    icon: ShieldCheck,
    title: 'Customer Satisfaction Focus',
    detail:
      'Clear communication before work begins, transparent quotation discussions, and thorough clean-up after completion.',
  },
] as const;

export function AboutSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="about" className="bg-white text-[#061525] py-20 md:py-28 border-t border-[#061525]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Editorial Visual Column */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, x: -20}}
            whileInView={{opacity: 1, x: 0}}
            viewport={{once: true, margin: '-60px'}}
            transition={{duration: 0.6, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-5 relative rounded-2xl overflow-hidden bg-[#061525] min-h-[300px] sm:min-h-[380px] lg:min-h-0"
          >
            <SafeImage
              src={ABOUT_IMAGE.src}
              alt={ABOUT_IMAGE.alt}
              fallbackTitle="PureFlow Hyderabad"
              className="w-full h-full lg:h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#061525]/85 via-[#061525]/25 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-6 left-6 right-6 text-[#F5FAFF]">
              <p className="inline-flex items-center gap-2 text-xs font-medium text-[#00D4E8]">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                {BUSINESS_INFO.serviceArea}
              </p>
              <p className="mt-1.5 font-display text-lg font-semibold leading-snug">
                Restoring smooth water flow and clean surfaces across Hyderabad.
              </p>
            </div>
          </motion.div>

          {/* Storytelling Column */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, x: 20}}
            whileInView={{opacity: 1, x: 0}}
            viewport={{once: true, margin: '-60px'}}
            transition={{duration: 0.6, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-7 flex flex-col justify-between"
          >
            <div>
              <ScrollRevealCopy>
                <p className="text-sm font-semibold text-[#0077FF] tracking-tight">About PureFlow</p>
              </ScrollRevealCopy>
              <ScrollRevealHeading
                text="Practical Cleaning Solutions Built Around Reliability and Care"
                className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061525] text-balance"
              />
              <ScrollRevealCopy delay={0.12}>
                <p className="mt-4 text-base text-[#061525]/75 leading-relaxed">
                  PureFlow Drain Cleaning &amp; Pressure Washing serves households, apartment
                  communities, and commercial properties throughout Hyderabad, Telangana. Whether
                  you are dealing with a sudden blocked drain at midnight or weathered stains across
                  your driveway and outdoor spaces, our priority is straightforward service and
                  dependable results.
                </p>
              </ScrollRevealCopy>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {PILLARS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="pt-4 border-t border-[#061525]/10 flex flex-col gap-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-5 h-5 text-[#0077FF] shrink-0" aria-hidden="true" />
                        <h3 className="font-display text-base font-semibold text-[#061525]">
                          {item.title}
                        </h3>
                      </div>
                      <p className="text-sm text-[#061525]/70 leading-relaxed">{item.detail}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-9 pt-6 border-t border-[#061525]/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-sm text-[#061525]/75">
                <Wrench className="w-4 h-4 text-[#0077FF] shrink-0" aria-hidden="true" />
                <span>Direct booking with our Hyderabad team — no middlemen.</span>
              </div>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0077FF] hover:text-[#061525] transition-colors whitespace-nowrap"
              >
                Message PureFlow on WhatsApp →
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
