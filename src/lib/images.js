const R2_URL =
  process.env.R2_SITE_IMAGES_URL ??
  "https://pub-1d92ab34722344d1b9e00c0b5076b953.r2.dev";

export function img(path) {
  return `${R2_URL}/${path.replace(/^\//, "")}`;
}
