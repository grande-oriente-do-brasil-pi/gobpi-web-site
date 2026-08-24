export function slugify(str, { maxLength, separator = "-" } = {}) {
  const escaped = separator.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let slug = str
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, separator)
    .replace(new RegExp(`(^${escaped}|${escaped}$)`, "g"), "");
  if (maxLength) slug = slug.slice(0, maxLength);
  return slug;
}
