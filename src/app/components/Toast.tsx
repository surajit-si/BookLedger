"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export type ToastType = "success" | "danger" | "info";

export interface ToastAction {
  label: string;
  onClick: (dismiss: () => void) => void;
  variant?: "primary" | "secondary" | "danger";
}

export interface ToastProps {
  id?: string;
  type?: ToastType;
  title: string;
  children: React.ReactNode;
  duration?: number;
  onClose?: () => void;
  onDismiss?: () => void;
  actions?: ToastAction[];
}

export function Toast({
  type = "success",
  title,
  children,
  duration = 3000,
  onClose,
  onDismiss,
  actions,
}: ToastProps) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!duration) return;

    const startTime = Date.now();
    const intervalTime = 16; // ~60fps

    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
        if (onDismiss) onDismiss();
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [duration, onDismiss]);

  const styles = {
    success: {
      border: "border-success",
      bar: "bg-success",
      icon: "text-success",
    },
    danger: {
      border: "border-danger",
      bar: "bg-danger",
      icon: "text-danger",
    },
    info: {
      border: "border-info",
      bar: "bg-info",
      icon: "text-info",
    },
  };

  const currentStyle = styles[type] || styles.success;

  return (
    <motion.div
      layout
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 100, opacity: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      style={{ width: "380px", maxWidth: "calc(100vw - 2rem)" }}
      className={`rounded-xl border-2 ${currentStyle.border} bg-surface/90 backdrop-blur-sm text-ink p-4 shadow-xl flex flex-col gap-3 overflow-hidden pointer-events-auto`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <svg
            className={`w-5 h-5 ${currentStyle.icon}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            {type === "success" && (
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            )}
            {type === "danger" && (
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            )}
            {type === "info" && (
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            )}
          </svg>
          <span className="font-semibold text-base">{title}</span>
        </div>
        <button
          onClick={onClose}
          className="text-muted hover:text-ink transition-colors cursor-pointer p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          aria-label="Close toast"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="w-full bg-border h-1.5 rounded-full overflow-hidden">
        <div
          className={`h-full ${currentStyle.bar} transition-all duration-75 ease-linear`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {actions && actions.length > 0 && (
        <div className="flex items-center justify-end gap-2 pt-2">
          {actions.map((action, index) => (
            <button
              key={index}
              onClick={() => action.onClick(onDismiss ?? (() => {}))}
              className={`
                px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
                ${action.variant === "primary"
                  ? "bg-accent text-white hover:bg-accent/90"
                  : action.variant === "danger"
                  ? "bg-danger text-white hover:bg-danger/90"
                  : "border border-border text-ink hover:bg-surface/80"}
              `}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}

      <div className="text-sm text-gray-600 leading-relaxed">{children}</div>
    </motion.div>
  );
}
