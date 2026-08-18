import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Image as ImageIcon,
  Camera,
  Trash2,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  FolderOpen,
  AlertCircle,
} from 'lucide-react';

export interface PresetImageOption {
  label: string;
  url: string;
  tag?: string;
}

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  helperText?: string;
  required?: boolean;
  aspectRatio?: 'video' | 'square' | 'banner' | 'auto';
  presetOptions?: PresetImageOption[];
  allowUrlFallback?: boolean;
  compact?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  label = 'Upload Photo or Choose from Gallery',
  helperText = 'Select images directly from your device photos, gallery, or files',
  required = false,
  aspectRatio = 'video',
  presetOptions,
  allowUrlFallback = true,
  compact = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [manualUrl, setManualUrl] = useState('');
  const [fileDetails, setFileDetails] = useState<{ name: string; size: string } | null>(null);

  // Compress & convert file to optimized base64
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (PNG, JPG, WebP, GIF, HEIC).');
      return;
    }

    setErrorMessage('');
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (!result) {
        setIsProcessing(false);
        return;
      }

      // Create an image object to downscale if very large
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDimension = 1400;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);

          // Calculate approximate size
          const sizeInKb = Math.round((compressedDataUrl.length * 3) / 4 / 1024);
          setFileDetails({
            name: file.name,
            size: sizeInKb > 1024 ? `${(sizeInKb / 1024).toFixed(1)} MB` : `${sizeInKb} KB`,
          });

          onChange(compressedDataUrl);
        } else {
          onChange(result);
        }
        setIsProcessing(false);
      };

      img.onerror = () => {
        // Fallback to raw data url
        onChange(result);
        setIsProcessing(false);
      };

      img.src = result;
    };

    reader.onerror = () => {
      setErrorMessage('Failed to read photo file from device.');
      setIsProcessing(false);
    };

    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processImageFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleClearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setFileDetails(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleApplyManualUrl = () => {
    if (!manualUrl.trim()) return;
    onChange(manualUrl.trim());
    setFileDetails({ name: 'Web Image URL', size: 'External' });
    setShowUrlInput(false);
    setManualUrl('');
  };

  return (
    <div className="space-y-3">
      {/* Hidden File Inputs */}
      {/* Standard Gallery / Files Picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      {/* Direct Camera Capture (Mobile / Device Camera) */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Header Label */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-mono">
          <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
          <span>{label}</span>
          {required && <span className="text-[10px] text-rose-500 font-bold">*Required</span>}
        </label>
        {fileDetails && (
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            ✓ {fileDetails.size}
          </span>
        )}
      </div>

      {errorMessage && (
        <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Active Image Preview Card */}
      {value ? (
        <div className="relative group rounded-2xl overflow-hidden border-2 border-indigo-500/40 bg-slate-950 shadow-md transition-all">
          <div
            className={`w-full flex items-center justify-center bg-slate-900 ${
              aspectRatio === 'video'
                ? 'aspect-video'
                : aspectRatio === 'banner'
                ? 'aspect-[21/9]'
                : aspectRatio === 'square'
                ? 'aspect-square max-h-56'
                : 'max-h-72'
            }`}
          >
            <img
              src={value}
              alt="Selected Preview"
              className="w-full h-full object-contain sm:object-cover"
            />
          </div>

          {/* Overlay Actions */}
          <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-xs flex items-center justify-center gap-2 p-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-2 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-bold shadow-lg flex items-center gap-1.5 transition-transform hover:scale-105 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>Change Photo</span>
            </button>
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg flex items-center gap-1.5 transition-transform hover:scale-105 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Snap New</span>
            </button>
            <button
              type="button"
              onClick={handleClearImage}
              className="p-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs shadow-lg transition-transform hover:scale-105 cursor-pointer"
              title="Remove image"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom badge with photo info */}
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md text-[11px] text-white pointer-events-none">
            <span className="flex items-center gap-1 font-medium truncate">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{fileDetails?.name || 'Photo Ready'}</span>
            </span>
            <span className="text-[10px] text-indigo-300 font-bold shrink-0 ml-2">
              Hover to edit / replace
            </span>
          </div>
        </div>
      ) : (
        /* Direct Upload / Drag-and-Drop Zone */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-5 text-center transition-all cursor-pointer select-none ${
            isDragging
              ? 'border-indigo-600 bg-indigo-50/80 scale-[0.99] shadow-inner ring-4 ring-indigo-200/50'
              : 'border-slate-300 hover:border-indigo-400 bg-slate-50/60 hover:bg-indigo-50/30'
          }`}
        >
          {isProcessing ? (
            <div className="py-6 flex flex-col items-center justify-center gap-2 text-indigo-600">
              <RefreshCw className="w-7 h-7 animate-spin" />
              <p className="text-xs font-bold">Optimizing photo from gallery...</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100/80 text-indigo-600 mx-auto flex items-center justify-center shadow-xs">
                <UploadCloud className="w-6 h-6" />
              </div>

              <div>
                <p className="text-xs font-bold text-slate-800">
                  Tap to Choose from <span className="text-indigo-600 underline">Photos & Gallery</span> or Files
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Drag and drop any image here (PNG, JPG, WebP, GIF, Camera)
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-indigo-200 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Browse Photos / Files</span>
                </button>

                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-amber-400" />
                  <span>Take Photo</span>
                </button>

                {allowUrlFallback && (
                  <button
                    type="button"
                    onClick={() => setShowUrlInput(!showUrlInput)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                  >
                    Paste URL instead
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Optional Manual URL Input Fallback if toggled */}
      {showUrlInput && !value && (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 animate-in fade-in duration-150">
          <label className="block text-[11px] font-bold text-slate-700">Paste Image Web Link</label>
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="https://example.com/photo.jpg or data:image/..."
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              className="flex-1 text-xs px-3 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={handleApplyManualUrl}
              disabled={!manualUrl.trim()}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
