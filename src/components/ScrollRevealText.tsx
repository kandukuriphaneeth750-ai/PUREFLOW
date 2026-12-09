import {useEffect, useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealHeadingProps {
  text: string;
  as?: 'h2' | 'h3';
  className?: string;
}

/**
 * Splits a heading into accessible word masks and animates each word upward cleanly
 * via GSAP ScrollTrigger on scroll (compositor transform + opacity only).
 * Falls back immediately to static visible text when prefers-reduced-motion is enabled.
 */
export function ScrollRevealHeading({
  text,
  as: Tag = 'h2',
  className = '',
}: ScrollRevealHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll('.pf-reveal-word');
      if (words.length === 0) return;

      gsap.fromTo(
        words,
        {
          yPercent: 105,
          opacity: 0,
        },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.042,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, headingRef);

    return () => ctx.revert();
  }, [text]);

  const words = text.split(/\s+/).filter(Boolean);

  return (
    <Tag ref={headingRef} aria-label={text} className={className}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
        >
          <span className="pf-reveal-word inline-block will-change-transform">
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </Tag>
  );
}

interface ScrollRevealCopyProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Smooth scroll-triggered slide & fade reveal for supporting editorial paragraphs and kickers.
 */
export function ScrollRevealCopy({children, className = '', delay = 0.08}: ScrollRevealCopyProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {y: 22, opacity: 0},
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          delay,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
