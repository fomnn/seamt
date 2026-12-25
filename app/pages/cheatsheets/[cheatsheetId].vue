<script lang="ts" setup>
import {
  cheatsheetThemes,
  defaultCheatsheetMode,
  defaultCheatsheetTheme,
  getCheatsheetTheme,
  isCheatsheetMode,
  isCheatsheetTheme,
  type CheatsheetMode,
  type CheatsheetThemeKey,
} from "~/utils/cheatsheet-themes"

type CheatsheetDetail = {
  id: string
  title: string
  description: string
  isPublic: boolean
  sourceCourseId: string | null
  sourceCourse?: { id: string; topic: string } | null
  sections: Array<{
    id: string
    title: string
    description: string | null
    entries: Array<{
      id: string
      title: string
      content: string
    }>
  }>
}

const { t } = useI18n()
const localePath = useLocalePath()
const route = useTypedLocaleRoute("cheatsheets-cheatsheetId")

const { data, error } = await useFetch<CheatsheetDetail>(
  `/api/cheatsheets/${route.params.cheatsheetId}`,
)

if (error.value) {
  throw createError(error.value)
}

const sourceCourseTo = computed(() => {
  const sourceCourse = data.value?.sourceCourse

  if (!sourceCourse) {
    return undefined
  }

  return localePath({
    name: "courses-courseId-overview",
    params: { courseId: sourceCourse.id },
  })
})

const themeQuery = useRouteQuery<string>("theme", defaultCheatsheetTheme)
const themeKey = computed<CheatsheetThemeKey>(() =>
  isCheatsheetTheme(themeQuery.value) ? themeQuery.value : defaultCheatsheetTheme,
)
const activeTheme = computed(() => getCheatsheetTheme(themeKey.value))

const modeQuery = useRouteQuery<string>("mode", defaultCheatsheetMode)
const mode = computed<CheatsheetMode>(() =>
  isCheatsheetMode(modeQuery.value) ? modeQuery.value : defaultCheatsheetMode,
)
const activeThemeVariables = computed(() =>
  mode.value === "dark" ? activeTheme.value.darkVariables : activeTheme.value.variables,
)

// Theme variables live on <html> so the compiled `@page` rule can paint the
// printed page margins with the same background as the document.
useHead({
  htmlAttrs: {
    style: () =>
      Object.entries(activeThemeVariables.value)
        .map(([key, value]) => `${key}:${value}`)
        .join(";"),
  },
})

const modeOptions = computed(() => [
  {
    value: "light" as const,
    labelKey: "pages.cheatsheet.print.modes.light",
    icon: "solar:sun-line-duotone",
  },
  {
    value: "dark" as const,
    labelKey: "pages.cheatsheet.print.modes.dark",
    icon: "solar:moon-line-duotone",
  },
])

function selectTheme(theme: CheatsheetThemeKey) {
  themeQuery.value = theme
}

function selectMode(nextMode: CheatsheetMode) {
  modeQuery.value = nextMode
}

const previousDocumentTitle = ref("")

function printCheatsheet() {
  window.print()
}

function handleBeforePrint() {
  previousDocumentTitle.value = document.title
  document.title = data.value?.title ?? "Cheatsheet"
}

function handleAfterPrint() {
  if (previousDocumentTitle.value) {
    document.title = previousDocumentTitle.value
    previousDocumentTitle.value = ""
  }
}

onMounted(() => {
  window.addEventListener("beforeprint", handleBeforePrint)
  window.addEventListener("afterprint", handleAfterPrint)
})

onUnmounted(() => {
  window.removeEventListener("beforeprint", handleBeforePrint)
  window.removeEventListener("afterprint", handleAfterPrint)
})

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
  <div class="cheatsheet-page mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
    <div
      class="print-toolbar mx-auto mb-6 flex max-w-5xl flex-col gap-4 rounded-xl border border-default bg-elevated p-4 sm:flex-row sm:items-end sm:justify-between print:hidden"
    >
      <div class="space-y-3">
        <div class="flex flex-wrap gap-x-8 gap-y-4">
          <div>
            <p class="text-sm font-medium">
              {{ $t("pages.cheatsheet.print.theme_label") }}
            </p>
            <div
              class="mt-2 flex flex-wrap gap-2"
              role="group"
              :aria-label="$t('pages.cheatsheet.print.theme_label')"
            >
              <button
                v-for="theme in cheatsheetThemes"
                :key="theme.key"
                type="button"
                class="inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                :class="
                  themeKey === theme.key
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-default text-muted hover:border-primary/50 hover:text-highlighted'
                "
                :aria-pressed="themeKey === theme.key"
                @click="selectTheme(theme.key)"
              >
                <span
                  class="h-3 w-3 rounded-full border border-black/10"
                  :style="{ backgroundColor: theme.swatch }"
                />
                {{ t(theme.labelKey) }}
              </button>
            </div>
          </div>

          <div>
            <p class="text-sm font-medium">
              {{ $t("pages.cheatsheet.print.mode_label") }}
            </p>
            <div
              class="mt-2 inline-flex rounded-full border border-default p-0.5"
              role="group"
              :aria-label="$t('pages.cheatsheet.print.mode_label')"
            >
              <button
                v-for="option in modeOptions"
                :key="option.value"
                type="button"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                :class="
                  mode === option.value
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted hover:text-highlighted'
                "
                :aria-pressed="mode === option.value"
                @click="selectMode(option.value)"
              >
                <UIcon :name="option.icon" class="h-3.5 w-3.5" />
                {{ t(option.labelKey) }}
              </button>
            </div>
          </div>
        </div>

        <p class="text-xs text-muted">
          {{ $t("pages.cheatsheet.print.theme_hint") }}
        </p>
        <p v-if="mode === 'dark'" class="text-xs text-warning">
          {{ $t("pages.cheatsheet.print.dark_hint") }}
        </p>
      </div>

      <UButton
        class="self-start sm:self-auto"
        icon="solar:printer-line-duotone"
        :label="$t('pages.cheatsheet.print.button')"
        @click="printCheatsheet"
      />
    </div>

    <CheatsheetDocument
      v-if="data"
      :title="data.title"
      :description="data.description"
      :sections="data.sections"
      :source-course="data.sourceCourse"
      :source-course-to="sourceCourseTo"
    />
  </div>
</template>
