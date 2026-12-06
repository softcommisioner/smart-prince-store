const MAX_INPUT_BYTES = 8 * 1024 * 1024;
const DEFAULT_MAX_DIMENSION = 1200;
const DEFAULT_QUALITY = 0.82;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("That file is not a valid image."));
    image.src = src;
  });
}

/**
 * Compress an uploaded image in the browser before it is sent to MongoDB.
 * Keeps the storefront images small (target < ~300KB) so pages load fast.
 */
export async function compressImageFile(
  file: File,
  maxDimension = DEFAULT_MAX_DIMENSION,
  quality = DEFAULT_QUALITY,
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose a valid image file (PNG, JPEG, or WEBP).");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("Image is larger than 8MB. Please choose a smaller file.");
  }

  const dataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(dataUrl);

  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image compression is not supported in this browser.");
  context.drawImage(image, 0, 0, width, height);

  const compressed = canvas.toDataURL("image/jpeg", quality);
  if (compressed.length > 700_000) {
    return canvas.toDataURL("image/jpeg", 0.6);
  }
  return compressed;
}
