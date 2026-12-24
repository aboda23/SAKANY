import React, { useRef } from 'react';
import { ImagePlus, Star, Trash2 } from 'lucide-react';

export interface LocalImageItem {
  id: string;
  file?: File;
  public_url: string;
  storage_path?: string;
  is_primary: boolean;
  isExisting: boolean;
}

interface ImageUploaderProps {
  images: LocalImageItem[];
  onChange: (next: LocalImageItem[]) => void;
  onRemoveExisting?: (img: LocalImageItem) => void;
  maxImages?: number;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  images,
  onChange,
  onRemoveExisting,
  maxImages = 10,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const remaining = maxImages - images.length;
    if (remaining <= 0) return;

    const accepted = Array.from(fileList)
      .filter((f) => ['image/jpeg', 'image/png', 'image/webp'].includes(f.type) && f.size <= 5 * 1024 * 1024)
      .slice(0, remaining);

    const added: LocalImageItem[] = accepted.map((file, idx) => ({
      id: `local-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      public_url: URL.createObjectURL(file),
      is_primary: images.length === 0 && idx === 0,
      isExisting: false,
    }));

    if (added.length > 0) {
      onChange([...images, ...added]);
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  const setPrimary = (targetId: string) => {
    onChange(
      images.map((img) => ({
        ...img,
        is_primary: img.id === targetId,
      }))
    );
  };

  const removeImage = (target: LocalImageItem) => {
    if (target.isExisting && onRemoveExisting) {
      onRemoveExisting(target);
    } else if (!target.isExisting) {
      URL.revokeObjectURL(target.public_url);
    }
    const filtered = images.filter((img) => img.id !== target.id);
    if (target.is_primary && filtered.length > 0) {
      filtered[0] = { ...filtered[0], is_primary: true };
    }
    onChange(filtered);
  };

  return (
    <div className="space-y-3">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-softgray-border bg-offwhite/60 px-6 py-8 text-center transition hover:border-primary/50 hover:bg-primary-soft/30"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-primary shadow-subtle">
          <ImagePlus className="h-5 w-5" />
        </div>
        <p className="mt-3 text-sm font-semibold text-navy">اضغط لرفع الصور أو اسحبها هنا</p>
        <p className="mt-1 text-xs text-softgray-text">
          JPG أو PNG أو WebP · بحد أقصى 5 ميجابايت للصورة · حتى {maxImages} صور
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((img) => (
            <div
              key={img.id}
              className={`group relative overflow-hidden rounded-lg border bg-white ${
                img.is_primary ? 'border-gold ring-2 ring-gold/25' : 'border-softgray-border'
              }`}
            >
              <img
                src={img.public_url}
                alt="معاينة صورة الوحدة"
                className="aspect-[4/3] w-full object-cover"
              />
              {img.is_primary && (
                <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-navy/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                  <Star className="h-3 w-3 fill-gold text-gold" />
                  رئيسية
                </span>
              )}
              <div className="flex items-center justify-between gap-1 border-t border-softgray-border bg-white px-2 py-1.5">
                {!img.is_primary ? (
                  <button
                    type="button"
                    onClick={() => setPrimary(img.id)}
                    className="text-[11px] font-medium text-primary hover:underline"
                  >
                    تعيين كرئيسية
                  </button>
                ) : (
                  <span className="text-[11px] text-softgray-muted">الغلاف</span>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(img)}
                  className="rounded p-1 text-red-600 transition hover:bg-red-50"
                  aria-label="حذف الصورة"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
