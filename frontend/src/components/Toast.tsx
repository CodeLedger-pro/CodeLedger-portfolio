"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

type ToastContextValue = {
  toast: (text: string, durationMs?: number) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [text, setText] = useState("");
  const [show, setShow] = useState(false);
  const timer = useRef<number | null>(null);

  const toast = useCallback((next: string, durationMs = 5000) => {
    setText(next);
    setShow(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShow(false), durationMs);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={`toast${show ? " show" : ""}`} role="status">
        {text}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
