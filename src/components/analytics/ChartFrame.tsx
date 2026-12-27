import React from "react";
import { motion } from "framer-motion";

interface Props {
  /** Inside a chat card: the card is the frame, so no surface of its own. */
  compact?: boolean;
  /** Entrance delay of the analytics page, in seconds. */
  delay?: number;
  children: React.ReactNode;
}

/** The surface every analytics chart sits on; `compact` drops it (and its entrance) for the chat. */
const ChartFrame: React.FC<Props> = ({ compact, delay = 0, children }) =>
  compact ? (
    <>{children}</>
  ) : (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card p-6 md:p-8"
    >
      {children}
    </motion.div>
  );

export default ChartFrame;
