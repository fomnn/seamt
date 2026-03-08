<script lang="ts" setup>
const { t } = useI18n()
const route = useRoute("cheatsheets-cheatsheetId___en")
const { data } = await useFetch(`/api/cheatsheets/${route.params.cheatsheetId}`)

useSeoMeta({
  title: `${data.value?.title ?? "Cheatsheet"} | Seamt`,
  description: t("pages.cheatsheet.meta.description"),
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: t("pages.cheatsheet.meta.description"),
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <UContainer>
    <UPageHeader
      :description="data?.description"
      :headline="$t('pages.cheatsheet.header.headline')"
      :title="data?.title"
    />
    <UPageColumns class="mt-10">
      <div
        v-for="section in data?.sections"
        :key="section.id"
        class="space-y-6 border border-white/10 shadow-secondary/20 shadow-xl rounded-xl p-4"
      >
        <div class="space-y-2">
          <h2 class="text-xl font-semibold">
            {{ section.title }}
          </h2>
          <p class="text-sm text-slate-300">
            {{ section.description }}
          </p>
        </div>
        <USeparator />
        <div class="space-y-4">
          <div v-for="entry in section.entries" :key="entry.id">
            <h3 class="text-sm font-semibold mb-2.5">
              {{ entry.title }}
            </h3>
            <p class="border border-white/20 rounded-md px-3 py-2 text-sm">
              {{ entry.content }}
            </p>
          </div>
        </div>
      </div>
    </UPageColumns>
  </UContainer>
</template>
