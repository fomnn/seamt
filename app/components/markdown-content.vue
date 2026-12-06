<script lang="ts" setup>
import { sanitizeGeneratedHtml } from "#shared/utils/sanitize-html"
import renderMathInElement from "katex/contrib/auto-render"
import { marked } from "marked"

// oxlint-disable-next-line import/no-unassigned-import
import "katex/dist/katex.min.css"

const props = defineProps<{
  content: string
}>()

const container = useTemplateRef<HTMLDivElement>("container")

const html = computed(() => {
  const rendered = sanitizeGeneratedHtml(marked.parse(props.content, { async: false }) as string)

  // Tables can be wider than a phone. The wrapper is added after sanitization
  // so it is trusted markup; the document styles make it scroll on mobile.
  return rendered
    .replace(/<table(\s[^>]*)?>/gu, '<div class="table-scroll"><table$1>')
    .replace(/<\/table>/gu, "</table></div>")
})

function renderMath() {
  if (!container.value) {
    return
  }

  renderMathInElement(container.value, {
    delimiters: [
      { left: "$$", right: "$$", display: true },
      { left: "\\[", right: "\\]", display: true },
      { left: "$", right: "$", display: false },
      { left: "\\(", right: "\\)", display: false },
    ],
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
    throwOnError: false,
  })
}

onMounted(renderMath)

watch(html, async () => {
  await nextTick()
  renderMath()
})
</script>

<template>
  <div ref="container" class="content-container" v-html="html" />
</template>
