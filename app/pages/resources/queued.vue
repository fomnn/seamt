<script lang="ts" setup>
import type { TableColumn } from "@nuxt/ui"

type QueuedResource = {
  id: string
  type: "course" | "cheatsheet"
  resourceId: string
  topic: string
  status: "in_progress" | "failed" | "generated"
  errorMessage: string | null
  isPublic: boolean
  sourceCourseId: string | null
  generatedTitle: string | null
  createdAt: string
}

const { t } = useI18n()
const toast = useToast()
const localePath = useLocalePath()

const { data: queuedResources, refresh } = await useFetch<QueuedResource[]>("/api/queued-resources")

type QueuedResourcesRow = NonNullable<typeof queuedResources.value>[number]
const UBadge = resolveComponent("UBadge")
const UButton = resolveComponent("UButton")

const retryingId = ref<string | null>(null)

function generatedLink(resource: QueuedResource) {
  if (resource.type === "course") {
    return localePath({
      name: "courses-courseId-overview",
      params: { courseId: resource.resourceId },
    })
  }

  return localePath({
    name: "cheatsheets-cheatsheetId",
    params: { cheatsheetId: resource.resourceId },
  })
}

async function retryResource(row: QueuedResourcesRow) {
  retryingId.value = row.id

  const body =
    row.type === "cheatsheet" && row.sourceCourseId
      ? {
          type: "cheatsheet" as const,
          sourceCourseId: row.sourceCourseId,
          visibility: row.isPublic ? ("public" as const) : ("private" as const),
        }
      : {
          type: row.type,
          topic: row.topic,
          visibility: row.isPublic ? ("public" as const) : ("private" as const),
        }

  try {
    await $fetch("/api/generate", {
      method: "POST",
      body,
    })

    await refresh()
    toast.add({
      title: t("pages.resources-queued.retry_queued.title"),
      description: t("pages.resources-queued.retry_queued.description", { topic: row.topic }),
      color: "info",
    })
  } catch (error) {
    toast.add({
      title: t("pages.resources-queued.retry_failed.title"),
      description:
        error instanceof Error
          ? error.message
          : t("pages.resources-queued.retry_failed.description"),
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
      const resource = row.original
      const status = row.getValue("status") as string
      const text = resource.generatedTitle ?? resource.topic

      if (status !== "generated") {
        return text
      }

      return h(
        UButton,
        {
          to: generatedLink(resource),
          variant: "link",
          class: "p-0 capitalize",
        },
        () => text,
      )
    },
  },
  {
    accessorKey: "type",
    header: t("pages.resources-queued.table.type"),
    cell: ({ row }) =>
      t(
        row.getValue("type") === "course"
          ? "pages.resources-queued.type.course"
          : "pages.resources-queued.type.cheatsheet",
      ),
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

      const text = t(
        status === "failed"
          ? "pages.resources-queued.status.failed"
          : status === "generated"
            ? "pages.resources-queued.status.generated"
            : "pages.resources-queued.status.in_progress",
      )

      const badge = h(UBadge, { class: "capitalize", variant: "subtle", color }, () => text)
      const errorMessage = (row.original as QueuedResource).errorMessage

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

      const resource = row.original as QueuedResource

      return h(UButton, {
        label: t("pages.resources-queued.retry"),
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
