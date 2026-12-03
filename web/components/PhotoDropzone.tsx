"use client";

import { useEffect, useMemo, useState } from "react";

export const MAX_PHOTOS = 30;

export function PhotoDropzone({
  photos,
  onChange,
}: {
  photos: File[];
  onChange: (photos: File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const previews = useMemo(
    () => photos.map((photo) => URL.createObjectURL(photo)),
    [photos],
  );
  useEffect(
    () => () => previews.forEach((url) => URL.revokeObjectURL(url)),
    [previews],
  );

  const add = (files: FileList | null) => {
    const images = Array.from(files ?? []).filter((file) =>
      ["image/jpeg", "image/png", "image/webp"].includes(file.type),
    );
    onChange([...photos, ...images].slice(0, MAX_PHOTOS));
  };

  return (
    <div>
      <p className="label">Photos (optional, up to {MAX_PHOTOS})</p>
      <label
        className={`block cursor-pointer rounded-lg border border-dashed p-5 text-center text-muted focus-within:outline-2 focus-within:outline-accent ${dragging ? "border-accent bg-accent-soft" : "border-line-strong"}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          add(event.dataTransfer.files);
        }}
      >
        Drop JPG, PNG or WebP photos here, or click to choose
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          onChange={(event) => {
            add(event.target.files);
            event.target.value = "";
          }}
        />
      </label>
      {photos.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {photos.map((photo, index) => (
            <li key={previews[index]} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
              <img
                src={previews[index]}
                alt={photo.name}
                className="h-16 w-20 rounded-md object-cover"
              />
              <button
                type="button"
                aria-label={`Remove ${photo.name}`}
                onClick={() => onChange(photos.filter((_, i) => i !== index))}
                className="absolute -top-1.5 -right-1.5 h-5 w-5 cursor-pointer rounded-full border border-line-strong bg-surface text-xs"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
