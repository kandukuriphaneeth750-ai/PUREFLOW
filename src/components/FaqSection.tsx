import {useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ChevronDown} from 'lucide-react';
import {FAQ_ITEMS} from '../data/business';
import {ScrollRevealCopy, ScrollRevealHeading} from './ScrollRevealText';

export function FaqSection() {
  const prefersReducedMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section
      id="faq"
      className="bg-white text-[#061525] py-20 md:py-28 border-t border-[#061525]/8"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <ScrollRevealCopy>
            <p className="text-sm font-semibold text-[#0077FF] tracking-tight">
              Frequently Asked Questions
            </p>
          </ScrollRevealCopy>
          <ScrollRevealHeading
            text="Clear Answers Before You Book"
            className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061525] text-balance"
          />
          <ScrollRevealCopy delay={0.12}>
            <p className="mt-3 text-base text-[#061525]/72 leading-relaxed">
              Common questions about our 24/7 availability, Hyderabad service coverage, quotations,
              and residential or commercial cleaning bookings.
            </p>
          </ScrollRevealCopy>
        </div>

        <div className="divide-y divide-[#061525]/10 border-y border-[#061525]/10">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-trigger-${item.id}`;

            return (
              <div key={item.id}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077FF] rounded-lg"
                  >
                    <span className="font-display text-base sm:text-lg font-semibold text-[#061525] leading-snug">
                      {item.question}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 bg-[#0077FF] text-white' : 'bg-[#F5FAFF] text-[#061525]'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={prefersReducedMotion ? false : {opacity: 0, height: 0}}
                      animate={{opacity: 1, height: 'auto'}}
                      exit={prefersReducedMotion ? undefined : {opacity: 0, height: 0}}
                      transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 pr-8 text-sm sm:text-[15px] text-[#061525]/72 leading-relaxed">
                        {item.answer}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
