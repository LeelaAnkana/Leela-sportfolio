/**
 * Normalizes a hosted image URL or Google Drive image link into a directly renderable URL.
 */
export function normalizeImageUrl(rawUrl?: string): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Allow safe data URLs created by image compression
  if (trimmed.startsWith('data:image/')) {
    return trimmed;
  }

  // Convert Google Drive /file/d/<ID>/... link into high-res Drive thumbnail URL
  const driveFileMatch = trimmed.match(
    /^https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i
  );
  if (driveFileMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1600`;
  }

  const driveQueryMatch = trimmed.match(
    /^https:\/\/drive\.google\.com\/(?:open|uc)\?.*id=([a-zA-Z0-9_-]+)/i
  );
  if (driveQueryMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveQueryMatch[1]}&sz=w1600`;
  }

  return trimmed;
}

/**
 * Compresses an uploaded image file client-side (preserving transparency for PNG/WebP)
 * so it fits comfortably within Firestore document size limits while staying crisp.
 */
export async function compressImageToDataUrl(
  file: File,
  maxCharLength: number,
  maxDimension = 960
): Promise<string> {
  const imageBitmap = await loadImageFromFile(file);
  const preserveTransparency = file.type === 'image/png' || file.type === 'image/webp';

  const dimensions = [maxDimension, 780, 620, 480, 360];
  const webpQualities = [0.88, 0.78, 0.65, 0.5];

  for (const dim of dimensions) {
    const { width, height } = fitDimensions(imageBitmap.width, imageBitmap.height, dim);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize image processor.');
    }
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(imageBitmap, 0, 0, width, height);

    if (preserveTransparency) {
      // Try lossless/alpha WebP first (much smaller than PNG while keeping clean cutout alpha)
      for (const quality of webpQualities) {
        const webpData = canvas.toDataURL('image/webp', quality);
        if (webpData.startsWith('data:image/webp') && webpData.length <= maxCharLength) {
          return webpData;
        }
      }
      const pngData = canvas.toDataURL('image/png');
      if (pngData.length <= maxCharLength) {
        return pngData;
      }
    } else {
      for (const quality of [0.86, 0.75, 0.62, 0.48]) {
        const jpegData = canvas.toDataURL('image/jpeg', quality);
        if (jpegData.length <= maxCharLength) {
          return jpegData;
        }
      }
    }
  }

  throw new Error(
    'Image file is too large even after compression. Please use a smaller cutout PNG or paste a hosted / Google Drive image link.'
  );
}

function fitDimensions(
  srcWidth: number,
  srcHeight: number,
  maxDim: number
): { width: number; height: number } {
  if (srcWidth <= maxDim && srcHeight <= maxDim) {
    return { width: srcWidth, height: srcHeight };
  }
  const ratio = Math.min(maxDim / srcWidth, maxDim / srcHeight);
  return {
    width: Math.max(1, Math.round(srcWidth * ratio)),
    height: Math.max(1, Math.round(srcHeight * ratio)),
  };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Selected file could not be loaded as an image.'));
    };
    img.src = objectUrl;
  });
}
