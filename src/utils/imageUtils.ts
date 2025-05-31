export type FilterType =
  | 'filter-none'
  | 'filter-warm'
  | 'filter-cool'
  | 'filter-vintage'
  | 'filter-noir'
  | 'filter-dreamy'
  | 'filter-summer'
  | 'filter-winter'
  | 'none'
  | 'grayscale'
  | 'sepia'
  | 'invert'
  | 'blur'
  | 'vintage'; // types of filters these match both css classes and canvas filters

// map each filter type to a canvas-compatible filter string
// keeps everything in sync between css filters and canvas rendering
export const CANVAS_FILTERS: Record<FilterType, string> = {
  'filter-none': 'none',
  'filter-warm': 'sepia(0.3) saturate(1.5) hue-rotate(-15deg)',
  'filter-cool': 'saturate(1.5) hue-rotate(15deg) brightness(1.1)',
  'filter-vintage': 'sepia(0.4) contrast(1.2) saturate(0.8)',
  'filter-noir': 'grayscale(1) contrast(1.2) brightness(0.9)',
  'filter-dreamy': 'contrast(0.9) brightness(1.1) saturate(1.3) blur(0.5px)',
  'filter-summer': 'brightness(1.2) saturate(1.4) hue-rotate(5deg)',
  'filter-winter': 'brightness(1.1) saturate(0.8) hue-rotate(-10deg) contrast(1.1)',

  
  // fallback values to support older saved links or direct filter names
  none: 'none',
  grayscale: 'grayscale(1)',
  sepia: 'sepia(1)',
  invert: 'invert(1)',
  blur: 'blur(3px)',
  vintage: 'sepia(0.4) contrast(1.2) saturate(0.8)',
};

// quick helper to draw an image with a canvas filter applied
const drawWithFilter = (
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  filter: FilterType,
) => {
  ctx.save();
  ctx.filter = CANVAS_FILTERS[filter] ?? 'none';
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
};

// generates a full photostrip image as a data URL
// takes in the photos, a filter, some optional text, and a layout style
export const createPhotoStrip = (
  images: string[],
  filter: FilterType = 'none',
  text: string = '',
  frameColor: string = '#ffffff',
  textColor: string = '#000000',
  dateStamp: string = '',
  layoutType: 'layout-2' | 'layout-3' | 'layout-4' = 'layout-3'
): Promise<string> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      resolve('');
      return;
    }

    // layout config
    const width = 800;
    const padding = 20;
    const photoCount = layoutType === 'layout-2' ? 2 : layoutType === 'layout-4' ? 4 : 3;
    const imageHeight = 800; // height per photo
    const photosHeight = photoCount * imageHeight + (photoCount - 1) * padding;
    const captionAreaHeight = 200;
    const totalHeight = photosHeight + captionAreaHeight;

    canvas.width = width;
    canvas.height = totalHeight;

    // set the background to the frame color
    ctx.fillStyle = frameColor;
    ctx.fillRect(0, 0, width, totalHeight);

    // load each image before drawing
    let loadedImages = 0;
    const imgElements: HTMLImageElement[] = [];
    const imagesToProcess = Math.min(images.length, photoCount);

    images.slice(0, photoCount).forEach((src, index) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imgElements[index] = img;
        loadedImages++;

        // once all needed images are loaded, draw them
        if (loadedImages === imagesToProcess) {
          // Draw images with padding and filter
          imgElements.forEach((img, i) => {
            const y = padding + i * (imageHeight + padding);
            ctx.drawImage(img, padding, y, width - padding * 2, imageHeight);

            // if a filter is applied, redraw the image with it
            if (filter !== 'none') {
              ctx.save();
              ctx.filter = CANVAS_FILTERS[filter] ?? 'none';
              ctx.drawImage(img, padding, y, width - padding * 2, imageHeight);
              ctx.restore();
            }
          });

          ctx.fillStyle = adjustColor(frameColor, -30);
          ctx.fillRect(0, photosHeight, width, captionAreaHeight);

          // apply styling for the caption text
          ctx.fillStyle = textColor;
          ctx.textAlign = 'center';
          try {
            ctx.font = "600 46px 'Playfair Display', serif";
          } catch {
            ctx.font = '600 46px serif';
          }
          if (text) {
            ctx.fillText(text, width / 2, photosHeight + 80);
          }

          // add a date below the caption if provided
          if (dateStamp) {
            try {
              ctx.font = "italic 32px 'Playfair Display', serif";
            } catch {
              ctx.font = 'italic 32px serif';
            }
            ctx.fillText(dateStamp, width / 2, photosHeight + 140);
          }

          // export the canvas as a jpeg data url

          resolve(canvas.toDataURL('image/jpeg'));
        }
      };

      // if an image fails to load, skip it and still try to resolve
      img.onerror = () => {
        loadedImages++;
        console.error(`Error loading image at index ${index}`);
        if (loadedImages === imagesToProcess) {
          resolve(canvas.toDataURL('image/jpeg'));
        }
      };
      img.src = src;
    });
  });
};

// helper to adjust color brightness, used for shading the caption background
function adjustColor(hex: string, amt: number) {
  const c = (i: number) =>
    Math.max(0, Math.min(255, i + amt)).toString(16).padStart(2, '0');
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `#${c(r)}${c(g)}${c(b)}`;
}

// download helper, triggers a download of the generated image
export const downloadImage = (dataURL: string, filename = 'photostrip.jpg') => {
  const a = document.createElement('a');
  a.href = dataURL;
  a.download = filename;
  a.click();
};
