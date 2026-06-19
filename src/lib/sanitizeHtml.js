import sanitizeHtml from "sanitize-html";

const OPTIONS = {
  allowedTags: [
    "p",
    "strong",
    "em",
    "u",
    "s",
    "h2",
    "h3",
    "ul",
    "ol",
    "li",
    "blockquote",
    "hr",
    "br",
  ],
  allowedAttributes: {},
};

export function sanitizeContent(html) {
  return html ? sanitizeHtml(html, OPTIONS) : html;
}
