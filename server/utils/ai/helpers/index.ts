const whitespaceRegex = /\s+/g
const htmlTagRegex = /<[^>]+>/g

export function normalizeText(value: string) {
  return value.replace(whitespaceRegex, " ").trim().toLowerCase()
}

export function normalizeHtmlContent(value: string) {
  return normalizeText(value.replace(htmlTagRegex, " "))
}
