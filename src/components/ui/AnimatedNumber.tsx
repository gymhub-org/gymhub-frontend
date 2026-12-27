import React, { useEffect, useRef, useState } from "react";
import { DURATION } from "../../constants/motion";
import { useReducedMotion } from "../../hooks/useMotion";

interface Props {
  value: number;
  /** Text for an intermediate or final number (units, separators). */
  format?: (n: number) => string;
  className?: string;
}

const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

/**
 * A number that eases to its value (count-up) and, when the value changes,
 * from the previous one. The final value is always in `aria-label` and
 * `data-value`, and the text ends on exactly `format(value)`. Reduced motion
 * shows the value at once.
 */
const AnimatedNumber: React.FC<Props> = ({
  value,
  format = (n) => String(Math.round(n)),
  className,
}) => {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? value : 0);
  const from = useRef(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      from.current = value;
      setShown(value);
      return;
    }
    const start = from.current;
    if (start === value) {
      setShown(value);
      return;
    }
    const began = performance.now();
    const ms = DURATION.slow * 1000;
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - began) / ms);
      const current =
        progress >= 1
          ? value
          : start + (value - start) * easeOutCubic(progress);
      from.current = current;
      setShown(current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduced]);

  return (
    <span
      role="img"
      className={className}
      aria-label={format(value)}
      data-value={value}
    >
      <span aria-hidden="true">{format(shown)}</span>
    </span>
  );
};

export default AnimatedNumber;
