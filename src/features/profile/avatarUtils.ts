export interface CompressedAvatar {
  dataUrl: string;
  blob: Blob;
}

/**
 * Center-crops and compresses an uploaded image file to a crisp 256×256 JPEG
 * using an offscreen canvas so profile pictures stay fast and storage-friendly.
 */
export async function compressAvatarFile(file: File, size = 256): Promise<CompressedAvatar> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load image file.'));
      el.src = objectUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');

    const srcWidth = img.naturalWidth || img.width;
    const srcHeight = img.naturalHeight || img.height;
    const side = Math.min(srcWidth, srcHeight);
    const sx = Math.max(0, (srcWidth - side) / 2);
    const sy = Math.max(0, (srcHeight - side) / 2);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('Failed to encode compressed avatar.'));
        },
        'image/jpeg',
        0.85
      );
    });

    return { dataUrl, blob };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
