const LEADING_ARTICLE = /^(?:(?:le|la|les|un|une|des|du)\s+|[ld]['’]\s*)/i;

/** The initial skips a leading article, or most French titles would start with the same « L ». */
export function lettrine(title: string) {
  const trimmed = title.trim();
  const significant = trimmed.replace(LEADING_ARTICLE, "") || trimmed;
  const initial = significant.match(/[\p{L}\p{N}]/u)?.[0] ?? "";
  return initial.toLocaleUpperCase("fr");
}
