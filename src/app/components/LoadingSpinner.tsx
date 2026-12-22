"use client";

import { motion } from "framer-motion";

type LoadingSpinnerProps = {
  size?: number | string;
  width?: number | string;
  height?: number | string;
  color?: string;
  speed?: number;
  className?: string;
  compact?: boolean;
};

export default function LoadingSpinner({
  size,
  width: widthProp,
  height: heightProp,
  color = "#3b82f6",
  speed = 2,
  className,
  compact = false,
}: LoadingSpinnerProps) {
  const w = widthProp ?? size ?? 40;
  const h = heightProp ?? size ?? 40;

  return (
    <div
      className={`${
        compact ? "flex items-center justify-center" : "flex flex-col items-center justify-center gap-3"
      } ${className ?? ""}`}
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
      {!compact && (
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
      )}
    </div>
  );
}
