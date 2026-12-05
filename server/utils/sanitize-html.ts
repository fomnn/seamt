import { FilterXSS } from "xss"

// Mirrors the tags the course-creation prompt allows. Anything outside this
// list is stripped; scripts and other dangerous containers are removed with
// their contents. The `xss` package also rejects javascript: URLs on href/src.
const allowedTags: Record<string, string[]> = {
  a: ["href", "title"],
  blockquote: [],
  br: [],
  caption: [],
  code: [],
  col: [],
  colgroup: [],
  dd: [],
  div: [],
  dl: [],
  dt: [],
  em: [],
  figcaption: [],
  figure: [],
  h1: [],
  h2: [],
  h3: [],
  h4: [],
  h5: [],
  h6: [],
  hr: [],
  li: [],
  ol: [],
  p: [],
  pre: [],
  s: [],
  section: [],
  span: [],
  strong: [],
  sub: [],
  sup: [],
  table: [],
  tbody: [],
  td: [],
  tfoot: [],
  th: [],
  thead: [],
  tr: [],
  u: [],
  ul: [],
}

const filter = new FilterXSS({
  allowList: allowedTags,
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style", "iframe", "object", "embed", "form"],
  allowCommentTag: false,
})

export function sanitizeGeneratedHtml(html: string) {
  return filter.process(html)
}
