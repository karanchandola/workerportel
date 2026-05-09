"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import ReactDOM from "react-dom";

type Toast = { id: string; title?: string; message?: string; type?: "success" | "error" | "info" };

const ToastContext = createContext<{
  push: (t: Omit<Toast, "id">) => void;
} | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((s) => [...s, { id, ...t }]);
    setTimeout(() => setToasts((s) => s.filter((x) => x.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      {mounted
        ? ReactDOM.createPortal(
            <div className="fixed bottom-4 right-4 z-9999 flex max-w-[90vw] flex-col gap-3 sm:max-w-sm">
              {toasts.map((t) => (
                <div
                  key={t.id}
                  className={`rounded p-3 shadow ${
                    t.type === "success"
                      ? "bg-emerald-600 text-white"
                      : t.type === "error"
                        ? "bg-rose-600 text-white"
                        : "bg-gray-800 text-white"
                  }`}
                >
                  {t.title && <div className="font-semibold">{t.title}</div>}
                  {t.message && <div className="text-sm">{t.message}</div>}
                </div>
              ))}
            </div>,
            document.body
          )
        : null}
    </ToastContext.Provider>
  );
}
