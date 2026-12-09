import {motion} from 'motion/react';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  tone?: 'light' | 'dark';
}

export function BrandMark({size = 'md', animated = false, tone = 'light'}: BrandMarkProps) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-11 h-11',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  const primaryText = tone === 'light' ? 'text-[#F5FAFF]' : 'text-[#061525]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSizes[size]} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pf-drop-grad" x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#00D4E8" />
            <stop offset="1" stopColor="#0077FF" />
          </linearGradient>
        </defs>
        <motion.path
          d="M20 4C20 4 9 16.2 9 24.2C9 30.3 13.9 35.2 20 35.2C26.1 35.2 31 30.3 31 24.2C31 16.2 20 4 20 4Z"
          stroke="url(#pf-drop-grad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={animated ? {pathLength: 0, opacity: 0.2} : false}
          animate={animated ? {pathLength: 1, opacity: 1} : undefined}
          transition={{duration: 1.1, ease: [0.16, 1, 0.3, 1]}}
        />
        <motion.path
          d="M13.2 24.8C15.5 22.8 17.8 22.8 20 24.8C22.2 26.8 24.5 26.8 26.8 24.8"
          stroke="#00D4E8"
          strokeWidth="2.2"
          strokeLinecap="round"
          initial={animated ? {pathLength: 0, opacity: 0} : false}
          animate={animated ? {pathLength: 1, opacity: 1} : undefined}
          transition={{duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1]}}
        />
        <motion.path
          d="M15.2 29.4C17 28 18.6 28 20.2 29.4C21.8 30.8 23.4 30.8 25 29.4"
          stroke="#0077FF"
          strokeWidth="2"
          strokeLinecap="round"
          initial={animated ? {pathLength: 0, opacity: 0} : false}
          animate={animated ? {pathLength: 1, opacity: 1} : undefined}
          transition={{duration: 0.85, delay: 0.5, ease: [0.16, 1, 0.3, 1]}}
        />
      </svg>
      <span className={`font-display font-bold tracking-tight ${textSizes[size]} ${primaryText}`}>
        Pure<span className="text-[#00D4E8]">Flow</span>
      </span>
    </span>
  );
}
