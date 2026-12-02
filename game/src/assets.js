// Loads the garden's three watercolor plates once at boot. Each resolves to an HTMLImageElement
// or null (never thrown): the game draws procedural fallbacks if an image is somehow unavailable.

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function loadAssets() {
  const [title, backdrop, portraits] = await Promise.all([
    loadImage('./assets/title.webp'),
    loadImage('./assets/backdrop.webp'),
    loadImage('./assets/portraits.webp'),
  ]);
  return { title, backdrop, portraits };
}

/** The portrait sheet is a 3-column, 2-row grid; slice index 0..5 reads one cell. */
export function portraitRect(img, index) {
  const cols = 3, rows = 2;
  const w = img.width / cols, h = img.height / rows;
  const col = index % cols, row = Math.floor(index / cols) % rows;
  return { sx: col * w, sy: row * h, sw: w, sh: h };
}
