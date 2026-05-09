"use client";

import { useState } from "react";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";

interface ImageUploadProps {
  urls: string[];
  onChange: (urls: string[]) => void;
  maxFiles?: number;
}

export function ImageUpload({ urls, onChange, maxFiles = 3 }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    
    setIsUploading(true);
    const newUrls = [...urls];

    for (let i = 0; i < e.target.files.length; i++) {
      if (newUrls.length >= maxFiles) break;

      const file = e.target.files[i];
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (res.ok) {
          const data = await res.json();
          newUrls.push(data.url);
        }
      } catch (error) {
        console.error("Upload failed", error);
      }
    }

    onChange(newUrls);
    setIsUploading(false);
    
    // Reset file input
    if (e.target) e.target.value = "";
  };

  const removeImage = (indexToRemove: number) => {
    onChange(urls.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        {urls.map((url, i) => (
          <div key={i} className="relative group rounded-lg overflow-hidden border border-border bg-muted w-24 h-24">
            <img src={url} alt="Uploaded" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removeImage(i)}
              className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}

        {urls.length < maxFiles && (
          <label className="relative rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/50 transition-colors w-24 h-24 flex flex-col items-center justify-center cursor-pointer overflow-hidden">
            {isUploading ? (
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            ) : (
              <>
                <Upload className="w-6 h-6 text-muted-foreground mb-1" />
                <span className="text-[10px] text-muted-foreground">Upload</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleUpload}
              disabled={isUploading}
            />
          </label>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Upload up to {maxFiles} images (securely stored).
      </p>
    </div>
  );
}
