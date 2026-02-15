<script lang="ts" setup>
const { content, title } = defineProps<{
  id: string
  title: string
  chapterId: string
  content: string
}>()
</script>

<template>
  <article class="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
    <h2 class="text-xl font-semibold text-white mb-4">
      {{ title }}
    </h2>
    <div id="content-container" v-html="content" />
  </article>
</template>

<style lang="scss">
#content-container {
  h1 {
    font-size: 1.5rem;
    line-height: 1.2;
    font-weight: 700;
    margin-bottom: 1rem;
  }

  h2 {
    font-size: 1.25rem;
    line-height: 1.75rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }

  h3 {
    font-size: 1.125rem;
    line-height: 1.75rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }

  h4 {
    font-size: 1rem;
    line-height: 1.5rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }

  p {
    margin-bottom: 0.75rem;
    line-height: 1.625;
  }

  ul,
  ol {
    margin-bottom: 0.75rem;
    padding-left: 1.25rem;
    list-style-type: disc;
  }

  li {
    margin-bottom: 0.25rem;
  }

  blockquote {
    margin: 1rem 0;
    padding: 0.75rem 1.25rem;
    border-left: 3px solid rgba(255, 255, 255, 0.4);
    background-color: rgba(255, 255, 255, 0.05);
    font-style: italic;
  }

  pre {
    margin: 1rem 0;
    padding: 1rem;
    border-radius: 0.75rem;
    background: rgba(28, 38, 61, 0.85);
    color: #f8fafc;
    font-size: 0.95rem;
    line-height: 1.5;
    overflow-x: auto;

    code {
      font-family: "JetBrains Mono", "Fira Code", monospace;
      font-size: 0.95em;
      background: rgba(28, 38, 61, 0.85);
    }
  }

  code {
    font-family: "JetBrains Mono", "Fira Code", monospace;
    padding: 0.1rem 0.35rem;
    border-radius: 0.35rem;
    background: rgba(28, 40, 92, 0.7);
    color: #f8fafc;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 1rem 0;
    font-size: 0.95rem;

    th,
    td {
      padding: 0.75rem;
      border: 1px solid rgba(255, 255, 255, 0.15);
      text-align: left;
    }

    thead {
      background: rgba(255, 255, 255, 0.08);
      font-weight: 600;
    }

    tbody tr:nth-child(even) {
      background: rgba(255, 255, 255, 0.02);
    }
  }

  figure {
    margin: 1rem 0;
    padding: 1rem;
    border-radius: 1rem;
    background: rgba(255, 255, 255, 0.04);

    figcaption {
      margin-top: 0.5rem;
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: rgba(255, 255, 255, 0.75);
    }
  }
}
</style>
