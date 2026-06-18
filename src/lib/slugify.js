export function slugify(str, { maxLength } = {}) {
  let slug = str
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  if (maxLength) slug = slug.slice(0, maxLength);
  return slug;
}
