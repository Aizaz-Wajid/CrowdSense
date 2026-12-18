import React, { useEffect, useRef, useState } from 'react';

interface SurfaceCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Clean enterprise surface card with subtle hairline border.
 */
export const SurfaceCard: React.FC<SurfaceCardProps> = ({
  children,
  className = '',
  ...rest
}) => {
  return (
    <div
      className={`rounded-xl panel transition-colors duration-150 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  prefix?: string;
  showSign?: boolean;
  decimals?: number;
  className?: string;
}

/**
 * Smoothly interpolates numeric KPI values using requestAnimationFrame.
 */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  suffix = '',
  prefix = '',
  showSign = false,
  decimals = 0,
  className = '',
}) => {
  const [display, setDisplay] = useState<number>(value);
  const currentRef = useRef<number>(value);

  useEffect(() => {
    const start = currentRef.current;
    const end = value;
    if (start === end) return;

    const duration = 360;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = start + (end - start) * eased;
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = end;
        setDisplay(end);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  const rounded =
    decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();
  const sign = showSign && Number(rounded) > 0 ? '+' : '';

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {sign}
      {rounded}
      {suffix}
    </span>
  );
};
