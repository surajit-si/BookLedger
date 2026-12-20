"use client";

import { motion } from "framer-motion";

type LoadingSpinnerProps = {
  size?: number | string;
  width?: number | string;
  height?: number | string;
  color?: string;
  speed?: number;
  className?: string;
};

export default function LoadingSpinner({
  size,
  width: widthProp,
  height: heightProp,
  color = "#3b82f6",
  speed = 2,
  className,
}: LoadingSpinnerProps) {
  const w = widthProp ?? size ?? 40;
  const h = heightProp ?? size ?? 40;

  return (
    <div
      className={`${className} flex flex-col items-center justify-center gap-3`}
    >
      <motion.div
        className="flex items-center justify-center"
        style={{
          width: w,
          height: h,
          backgroundColor: color,
        }}
        animate={{
          rotate: [0, 180, 360],
          borderRadius: ["0", "50%", "0"],
        }}
        transition={{
          duration: speed,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.span
        className="text-sm font-medium text-ink"
        animate={{
          opacity: [0.65, 1, 1, 0.65],
        }}
        transition={{
          duration: speed,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        Loading...
      </motion.span>
    </div>
  );
}
