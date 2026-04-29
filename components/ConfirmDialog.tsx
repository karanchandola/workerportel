"use client";

import React from "react";
import { XCircle } from "lucide-react";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  loading = false,
}: {
  open: boolean;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="mx-4 w-full max-w-lg rounded bg-card p-6 shadow-lg">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold">{title || "Confirm action"}</h3>
            {message && <p className="text-sm text-muted-foreground">{message}</p>}
          </div>
          <button onClick={onCancel} className="rounded p-1 hover:bg-secondary">
            <XCircle className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={onCancel} disabled={loading} className="rounded border px-3 py-1.5 text-sm">
            {cancelLabel}
          </button>
          <button onClick={onConfirm} disabled={loading} className="rounded bg-rose-600 px-3 py-1.5 text-sm font-medium text-white">
            {loading ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
