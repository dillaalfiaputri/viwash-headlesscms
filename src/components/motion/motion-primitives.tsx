"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

const SPRING = {
  type: "spring" as const,
  stiffness: 320,
  damping: 26,
  mass: 0.8,
};

export function MotionFadeIn({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { ...SPRING, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionStagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={
        reduced
          ? undefined
          : {
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.05 },
              },
            }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionStaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      variants={
        reduced
          ? undefined
          : {
              hidden: { opacity: 0, y: 10 },
              visible: { opacity: 1, y: 0, transition: SPRING },
            }
      }
      whileHover={reduced ? undefined : { y: -2 }}
      whileTap={reduced ? undefined : { scale: 0.99 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
