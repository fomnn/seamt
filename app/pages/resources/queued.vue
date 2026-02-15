<script lang="ts" setup>
import type { TableColumn } from "@nuxt/ui"

const { data: queuedResources } = await useFetch("/api/queued-resources", {
  transform: (resources) =>
    resources.map((resource) => ({
      ...resource,
      type: (resource as any).courseId ? "course" : "cheatsheet",
    })),
})

type QueuedResourcesRow = NonNullable<typeof queuedResources.value>[number]
const UBadge = resolveComponent("UBadge")
const UButton = resolveComponent("UButton")

const columns: TableColumn<QueuedResourcesRow>[] = [
  {
    accessorKey: "topic",
    header: "Topik",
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
    header: "Type",
    // cell: ({ row }) => {
    // 	const color = {
    // 		course: "secondary" as const,
    // 		cheatsheet: "success" as const,
    // 	}[row.getValue("type") as string];

    // 	const text = {
    // 		course: "Course",
    // 		cheatsheet: "Cheatsheet",
    // 	}[row.getValue("type") as string];

    // 	return h(UBadge, { class: "capitalize", variant: "subtle", color }, () =>	text);
    // },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const color = {
        in_progress: "secondary" as const,
        failed: "error" as const,
        generated: "success" as const,
      }[row.getValue("status") as string]

      const text = {
        in_progress: "In Progress",
        failed: "Failed",
        generated: "Generated",
      }[row.getValue("status") as string]

      return h(UBadge, { class: "capitalize", variant: "subtle", color }, () => text)
    },
  },
  {
    accessorKey: "createdAt",
    header: "Requested At",
    cell: ({ row }) =>
      new Date(row.getValue("createdAt"))?.toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
  },
]

definePageMeta({
  middleware: "auth-only",
})
</script>

<template>
  <UContainer>
    <div class="mb-4">
      <h1 class="text-2xl font-semibold">Course yang sedang di generate</h1>
      <p class="text-gray-500">Daftar course yang sedang di generate</p>
    </div>
    <UTable :columns :data="queuedResources" />
  </UContainer>
</template>
