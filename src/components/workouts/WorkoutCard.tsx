import React from "react";
import { staggerDelay } from "../../constants/motion";
import { motion } from "framer-motion";
import { Workout } from "../../services/workout";
import WorkoutCardHeader from "./WorkoutCardHeader";
import WorkoutCardBody from "./WorkoutCardBody";

interface WorkoutCardProps {
  workout: Workout;
  index: number;
  isUpcoming: boolean;
}

const WorkoutCard: React.FC<WorkoutCardProps> = ({
  workout,
  index,
  isUpcoming,
}) => (
  <motion.div
    key={workout.id}
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: staggerDelay(index) }}
    className={`p-5 transition-all group relative overflow-hidden ${
      isUpcoming
        ? "upcoming-card hover:border-primary/40"
        : "glass-card hover:border-primary/20"
    }`}
  >
    <WorkoutCardHeader workout={workout} isUpcoming={isUpcoming} />
    <WorkoutCardBody workout={workout} isUpcoming={isUpcoming} />
  </motion.div>
);

export default WorkoutCard;
