<script lang="ts" setup>
type CheatsheetEntry = {
  id: string
  title: string
  content: string
}

type CheatsheetSection = {
  id: string
  title: string
  description: string | null
  entries: CheatsheetEntry[]
}

const props = defineProps<{
  title: string
  description: string
  sections: CheatsheetSection[]
  sourceCourse?: { id: string; topic: string } | null
  sourceCourseTo?: string
  themeVariables: Record<string, string>
}>()

const { t } = useI18n()
</script>

<template>
  <article class="cheatsheet-doc mx-auto w-full max-w-5xl" :style="props.themeVariables">
    <header class="cheatsheet-doc__header">
      <p class="cheatsheet-doc__eyebrow">
        {{ t("pages.cheatsheet.header.headline") }}
      </p>
      <h1 class="cheatsheet-doc__title">
        {{ title }}
      </h1>
      <p v-if="description" class="cheatsheet-doc__description">
        {{ description }}
      </p>
      <p v-if="sourceCourse" class="cheatsheet-doc__source">
        {{ t("pages.cheatsheet.source_course") }}
        <NuxtLink :to="sourceCourseTo">
          {{ sourceCourse.topic }}
        </NuxtLink>
      </p>
    </header>

    <div class="cheatsheet-doc__sections">
      <section v-for="section in sections" :key="section.id" class="cheatsheet-section">
        <header class="cheatsheet-section__header">
          <h2>{{ section.title }}</h2>
          <p v-if="section.description">
            {{ section.description }}
          </p>
        </header>

        <div class="cheatsheet-section__entries">
          <article v-for="entry in section.entries" :key="entry.id" class="cheatsheet-entry">
            <h3>{{ entry.title }}</h3>
            <div class="cheatsheet-entry__content">
              <MarkdownContent :content="entry.content" />
            </div>
          </article>
        </div>
      </section>
    </div>
  </article>
</template>

<style scoped>
.cheatsheet-doc,
.cheatsheet-doc__header,
.cheatsheet-doc__sections,
.cheatsheet-section,
.cheatsheet-section__header,
.cheatsheet-section__entries,
.cheatsheet-entry,
.cheatsheet-entry__content {
  min-width: 0;
}

.cheatsheet-doc {
  background: var(--cheat-doc-bg);
  color: var(--cheat-text);
  border: 1px solid var(--cheat-border);
  border-radius: 1rem;
  padding: 1.25rem;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

.cheatsheet-doc__header {
  border-bottom: 2px solid var(--cheat-accent);
  padding-bottom: 1.25rem;
  margin-bottom: 1.5rem;
}

.cheatsheet-doc__eyebrow {
  color: var(--cheat-accent);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.cheatsheet-doc__title {
  margin-top: 0.5rem;
  color: var(--cheat-heading);
  font-size: clamp(1.6rem, 3vw, 2.1rem);
  font-weight: 700;
  line-height: 1.15;
}

.cheatsheet-doc__description {
  margin-top: 0.75rem;
  color: var(--cheat-muted);
  line-height: 1.6;
}

.cheatsheet-doc__source {
  margin-top: 0.75rem;
  color: var(--cheat-muted);
  font-size: 0.85rem;
}

.cheatsheet-doc__title,
.cheatsheet-doc__description,
.cheatsheet-doc__source,
.cheatsheet-section__header h2,
.cheatsheet-section__header p,
.cheatsheet-entry h3 {
  overflow-wrap: anywhere;
}

.cheatsheet-doc__source a {
  color: var(--cheat-accent);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.cheatsheet-doc__sections {
  display: grid;
  gap: 1.25rem;
  align-items: start;
}

.cheatsheet-section {
  break-inside: avoid;
  border: 1px solid var(--cheat-border);
  border-radius: 0.75rem;
  background: var(--cheat-surface);
}

.cheatsheet-section__header {
  border-bottom: 1px solid var(--cheat-border);
  border-radius: 0.75rem 0.75rem 0 0;
  background: var(--cheat-section-bg);
  padding: 0.9rem 1rem;
}

.cheatsheet-section__header h2 {
  color: var(--cheat-heading);
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.3;
}

.cheatsheet-section__header p {
  margin-top: 0.3rem;
  color: var(--cheat-muted);
  font-size: 0.8rem;
  line-height: 1.45;
}

.cheatsheet-section__entries {
  padding: 0.25rem 1rem 1rem;
}

.cheatsheet-entry {
  padding-top: 1rem;
}

.cheatsheet-entry + .cheatsheet-entry {
  border-top: 1px dashed var(--cheat-border);
}

.cheatsheet-entry h3 {
  margin-bottom: 0.4rem;
  color: var(--cheat-heading);
  font-size: 0.9rem;
  font-weight: 700;
}

.cheatsheet-entry__content {
  font-size: 0.9rem;
}

.cheatsheet-doc :deep(.content-container) {
  min-width: 0;
  max-width: 100%;
  color: var(--cheat-text);
  overflow-wrap: anywhere;
}

.cheatsheet-doc :deep(.content-container h1),
.cheatsheet-doc :deep(.content-container h2),
.cheatsheet-doc :deep(.content-container h3),
.cheatsheet-doc :deep(.content-container h4) {
  color: var(--cheat-heading);
}

.cheatsheet-doc :deep(.content-container a) {
  color: var(--cheat-accent);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.cheatsheet-doc :deep(.content-container blockquote) {
  border-left-color: var(--cheat-accent);
  background-color: var(--cheat-accent-soft);
  color: var(--cheat-text);
}

.cheatsheet-doc :deep(.content-container pre) {
  min-width: 0;
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid var(--cheat-border);
  background: var(--cheat-code-bg);
  color: var(--cheat-code-text);
}

.cheatsheet-doc :deep(.content-container pre code) {
  background: transparent;
  color: inherit;
  padding: 0;
}

.cheatsheet-doc :deep(.content-container code) {
  background: var(--cheat-code-bg);
  color: var(--cheat-code-text);
  overflow-wrap: anywhere;
}

.cheatsheet-doc :deep(.table-scroll) {
  max-width: 100%;
  overflow-x: auto;
}

.cheatsheet-doc :deep(.content-container table) {
  width: 100%;
  max-width: 100%;
  table-layout: fixed;
}

.cheatsheet-doc :deep(.content-container table th),
.cheatsheet-doc :deep(.content-container table td) {
  border-color: var(--cheat-border);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.cheatsheet-doc :deep(.katex-display) {
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
}

.cheatsheet-doc :deep(.content-container table thead) {
  background: var(--cheat-table-head);
  color: var(--cheat-heading);
}

.cheatsheet-doc :deep(.content-container table tbody tr:nth-child(even)) {
  background: var(--cheat-accent-soft);
}

.cheatsheet-doc :deep(.content-container figure) {
  background: var(--cheat-accent-soft);
}

.cheatsheet-doc :deep(.content-container figure figcaption) {
  color: var(--cheat-muted);
}

@media (min-width: 1024px) {
  .cheatsheet-doc {
    padding: 2.5rem;
  }

  .cheatsheet-doc__sections {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media screen and (max-width: 767px) {
  .cheatsheet-doc :deep(.table-scroll table) {
    width: max-content;
    min-width: 100%;
    max-width: none;
    table-layout: auto;
  }

  .cheatsheet-doc :deep(.table-scroll th),
  .cheatsheet-doc :deep(.table-scroll td) {
    white-space: nowrap;
    overflow-wrap: normal;
    word-break: normal;
  }

  .cheatsheet-doc :deep(.content-container pre) {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
}

@media print {
  .cheatsheet-doc {
    max-width: none !important;
    border: 0;
    border-radius: 0;
    padding: 0;
    box-shadow: none;
  }

  .cheatsheet-doc__header {
    margin-bottom: 1rem;
    padding-bottom: 0.75rem;
    break-after: avoid;
  }

  .cheatsheet-doc__eyebrow {
    font-size: 7.5pt;
  }

  .cheatsheet-doc__title {
    font-size: 22pt;
  }

  .cheatsheet-doc__description {
    font-size: 10pt;
  }

  .cheatsheet-doc__source {
    font-size: 8.5pt;
  }

  .cheatsheet-doc__sections {
    display: block;
  }

  .cheatsheet-section {
    margin-bottom: 1rem;
    overflow: visible;
    border: 0;
    border-radius: 0;
    break-inside: auto;
  }

  .cheatsheet-section__header {
    border: 0;
    border-left: 3px solid var(--cheat-accent);
    border-radius: 0;
    padding: 0.3rem 0.55rem;
    break-inside: avoid;
    break-after: avoid;
    page-break-inside: avoid;
    page-break-after: avoid;
  }

  .cheatsheet-section__header h2 {
    font-size: 12.5pt;
  }

  .cheatsheet-section__header p {
    font-size: 8.5pt;
  }

  .cheatsheet-section__entries {
    padding: 0.45rem 0 0 0.55rem;
    break-before: avoid;
    page-break-before: avoid;
  }

  .cheatsheet-entry {
    padding-top: 0.65rem;
    break-inside: auto;
  }

  .cheatsheet-entry h3 {
    font-size: 10pt;
    break-after: avoid;
  }

  .cheatsheet-entry__content {
    font-size: 9.5pt;
    line-height: 1.45;
  }

  .cheatsheet-entry__content :deep(.content-container) {
    font-size: inherit;
    line-height: inherit;
  }

  .cheatsheet-entry__content :deep(.content-container p) {
    margin-bottom: 0.45rem;
    orphans: 3;
    widows: 3;
  }

  .cheatsheet-entry__content :deep(.content-container ul),
  .cheatsheet-entry__content :deep(.content-container ol) {
    margin-bottom: 0.45rem;
  }

  .cheatsheet-entry__content :deep(.content-container pre) {
    margin: 0.5rem 0;
    padding: 0.6rem;
    font-size: 8.5pt;
    white-space: pre-wrap;
    overflow: visible;
    overflow-wrap: anywhere;
    break-inside: avoid;
  }

  .cheatsheet-entry__content :deep(.content-container blockquote),
  .cheatsheet-entry__content :deep(.content-container figure),
  .cheatsheet-entry__content :deep(.katex-display) {
    break-inside: avoid;
  }

  .cheatsheet-entry__content :deep(.table-scroll) {
    overflow: visible;
  }

  .cheatsheet-entry__content :deep(.content-container table) {
    font-size: 8.5pt;
    break-inside: auto;
  }

  .cheatsheet-entry__content :deep(.content-container table thead) {
    display: table-header-group;
  }

  .cheatsheet-entry__content :deep(.content-container table tr) {
    break-inside: avoid;
  }

  .cheatsheet-entry__content :deep(.content-container table th),
  .cheatsheet-entry__content :deep(.content-container table td) {
    padding: 0.35rem 0.45rem;
  }

  .cheatsheet-entry__content :deep(.content-container a) {
    text-decoration: underline;
  }
}
</style>
