import React from "react";
import { motion } from "framer-motion";
import { DURATION, EASE_OUT } from "../../constants/motion";
import { useReducedMotion } from "../../hooks/useMotion";

interface Props {
  /** 0-100. */
  percent: number;
  className?: string;
}

/** A bar segment that eases to its width on mount and when the value changes. */
const ProgressBar: React.FC<Props> = ({ percent, className = "" }) => {
  const reduced = useReducedMotion();
  const width = `${Math.max(0, Math.min(100, percent))}%`;
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { width: 0 }}
      animate={{ width }}
      transition={{ duration: DURATION.slow, ease: EASE_OUT }}
    />
  );
};

export default ProgressBar;
