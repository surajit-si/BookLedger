"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Toast } from "@/app/components/Toast";
import { AnimatePresence } from "framer-motion";

export type ToastType = "success" | "danger" | "info";

export interface ToastAction {
  label: string;
  onClick: (dismiss: () => void) => void;
  variant?: "primary" | "secondary" | "danger";
}

export interface ToastContent {
  id: string;
  type: ToastType;
  title: string;
  duration?: number;
  children: ReactNode;
  onClose?: () => void;
  actions?: ToastAction[];
}

interface ToastContextType {
  toasts: ToastContent[];
  show: (props: Omit<ToastContent, "id">) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

let toastId = 0;

export function ToastProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [toasts, setToasts] = useState<ToastContent[]>([]);

  const show = useCallback(
    (props: Omit<ToastContent, "id">) => {
      toastId += 1;
      const id = `toast-${toastId}`;
      setToasts((prev) => [...prev, { ...props, id }]);
    },
    []
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const value = useMemo(() => ({ toasts, show, dismiss }), [toasts, show, dismiss]);

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

function RenderedToast({
  id,
  type,
  title,
  duration,
  children,
  onClose,
  dismiss,
  actions,
}: {
  id: string;
  type: ToastType;
  title: string;
  duration?: number;
  children: React.ReactNode;
  onClose?: () => void;
  dismiss: (id: string) => void;
  actions?: ToastAction[];
}) {
  const handleDismiss = useCallback(() => dismiss(id), [dismiss, id]);

  const handleClose = useCallback(() => {
    dismiss(id);
    onClose?.();
  }, [dismiss, id, onClose]);

  return (
    <Toast
      id={id}
      type={type}
      title={title}
      duration={duration}
      onClose={handleClose}
      onDismiss={handleDismiss}
      actions={actions}
    >
      {children}
    </Toast>
  );
}

export function ToastContainer() {
  const { toasts, dismiss } = useToast();

  return (
    <div
      style={{
        position: "fixed",
        top: "1rem",
        right: "1rem",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: "1rem",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "1rem",
          pointerEvents: "auto",
        }}
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <RenderedToast
              key={toast.id}
              id={toast.id}
              type={toast.type}
              title={toast.title}
              duration={toast.duration}
              onClose={toast.onClose}
              dismiss={dismiss}
              actions={toast.actions}
            >
              {toast.children}
            </RenderedToast>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
