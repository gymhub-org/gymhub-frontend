import React from "react";
import { motion } from "framer-motion";
import { DURATION, EASE_OUT } from "../../constants/motion";
import { useReducedMotion } from "../../hooks/useMotion";

interface Props {
  /** While true the skeleton shows as is; when it turns false the content fades in. */
  loading: boolean;
  children: React.ReactNode;
}

/**
 * Skeleton -> content cross-fade without a pop. Opacity only, so nothing moves
 * (no layout shift), and the content is in the DOM and usable from frame one.
 */
const Reveal: React.FC<Props> = ({ loading, children }) => {
  const reduced = useReducedMotion();
  return (
    <motion.div
      key={loading ? "loading" : "ready"}
      initial={loading || reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: DURATION.base, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
};

export default Reveal;
