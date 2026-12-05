<script lang="ts" setup>
import type { TableColumn } from "@nuxt/ui"

const { t } = useI18n()
const toast = useToast()

const { data: queuedResources, refresh } = await useFetch("/api/queued-resources", {
  transform: (resources) =>
    resources.map((resource) => ({
      ...resource,
      type: (resource as any).courseId ? "course" : "cheatsheet",
    })),
})

type QueuedResourcesRow = NonNullable<typeof queuedResources.value>[number]
const UBadge = resolveComponent("UBadge")
const UButton = resolveComponent("UButton")

const retryingId = ref<string | null>(null)

async function retryResource(row: QueuedResourcesRow) {
  const resource = row as any
  const type = resource.courseId ? "course" : "cheatsheet"

  retryingId.value = resource.id

  try {
    await $fetch("/api/generate", {
      method: "POST",
      body: {
        topic: resource.topic,
        type,
        visibility: resource.isPublic ? "public" : "private",
      },
    })

    await refresh()
    toast.add({
      title: "Retry queued",
      description: `Generating "${resource.topic}" again.`,
      color: "info",
    })
  } catch (error) {
    toast.add({
      title: "Retry failed",
      description: error instanceof Error ? error.message : "Please try again.",
      color: "error",
    })
  } finally {
    retryingId.value = null
  }
}

const columns: TableColumn<QueuedResourcesRow>[] = [
  {
    accessorKey: "topic",
    header: t("pages.resources-queued.table.topic"),
    cell: ({ row }) => {
      const text = row.getValue("topic")

      const status = row.getValue("status") as string
      const isCourse = row.getValue("type") === "course"

      const resourceId = (row.original as any).courseId ?? (row.original as any).cheatsheetId

      const to = `/${isCourse ? "courses" : "cheatsheets"}/${resourceId}${isCourse ? "/overview" : ""}`

      const el =
        status === "generated"
          ? h(
              UButton,
              {
                to,
                variant: "link",
                class: "p-0 capitalize",
              },
              () => text,
            )
          : text

      return el
    },
  },
  {
    accessorKey: "type",
    header: t("pages.resources-queued.table.type"),
  },
  {
    accessorKey: "status",
    header: t("pages.resources-queued.table.status"),
    cell: ({ row }) => {
      const status = row.getValue("status") as string
      const color = {
        in_progress: "secondary" as const,
        failed: "error" as const,
        generated: "success" as const,
      }[status]

      const text = {
        in_progress: "In Progress",
        failed: "Failed",
        generated: "Generated",
      }[status]

      const badge = h(UBadge, { class: "capitalize", variant: "subtle", color }, () => text)
      const errorMessage = (row.original as any).errorMessage as string | undefined

      if (status === "failed" && errorMessage) {
        return h("div", { class: "flex flex-col gap-1" }, [
          badge,
          h(
            "span",
            {
              class: "max-w-64 truncate text-xs text-error",
              title: errorMessage,
            },
            errorMessage,
          ),
        ])
      }

      return badge
    },
  },
  {
    accessorKey: "createdAt",
    header: t("pages.resources-queued.table.requested_at"),
    cell: ({ row }) =>
      new Date(row.getValue("createdAt"))?.toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const status = row.getValue("status") as string

      if (status !== "failed") {
        return null
      }

      const resource = row.original as any

      return h(UButton, {
        label: "Retry",
        size: "xs",
        variant: "soft",
        color: "primary",
        loading: retryingId.value === resource.id,
        onClick: () => retryResource(row.original),
      })
    },
  },
]

definePageMeta({
  middleware: "auth-only",
})

useSeoMeta({
  title: t("pages.resources-queued.meta.title"),
  description: t("pages.resources-queued.meta.description"),
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: t("pages.resources-queued.meta.description"),
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <UContainer>
    <div class="mb-4">
      <h1 class="text-2xl font-semibold">{{ $t("pages.resources-queued.header.title") }}</h1>
      <p class="text-gray-500">{{ $t("pages.resources-queued.header.description") }}</p>
    </div>
    <UTable :columns :data="queuedResources">
      <template #empty>
        <UEmpty
          icon="i-solar-hourglass-line-duotone"
          :title="$t('pages.resources-queued.empty.title')"
          :description="$t('pages.resources-queued.empty.description')"
          class="py-16"
        />
      </template>
    </UTable>
  </UContainer>
</template>
