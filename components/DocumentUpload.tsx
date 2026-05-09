"use client";

import { useState } from "react";

interface DocumentUploadProps {
  onUploadComplete: (url: string) => void;
}

export default function DocumentUpload({ onUploadComplete }: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Ensure file is either an image or a PDF
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      setError("Please upload an image or a PDF document.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      onUploadComplete(data.url); // Send the Vercel Blob HTTPS url back to the parent form
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <input
        type="file"
        accept="image/*,application/pdf"
        onChange={handleFileChange}
        disabled={uploading}
        className="block w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-primary hover:file:bg-primary/20"
      />
      {uploading && <p className="text-sm text-muted-foreground">Uploading to Vercel Blob...</p>}
      {error && <p className="text-sm text-rose-600">{error}</p>}
    </div>
  );
}