<script lang="ts" setup>
import type { TableColumn } from "@nuxt/ui";

const { data: coursesAvailability } = await useFetch("/api/courses/queue");

type CoursesAvailabilityRow = NonNullable<typeof coursesAvailability.value>[number];
const UBadge = resolveComponent("UBadge");

const columns: TableColumn<CoursesAvailabilityRow>[] = [
	{
		accessorKey: "id",
		header: "ID",
	},
	{
		accessorKey: "topic",
		header: "Topik",
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => {
			const color = {
				in_progress: "secondary" as const,
				failed: "error" as const,
				generated: "success" as const,
			}[row.getValue("status") as string];

			const text = {
				in_progress: "In Progress",
				failed: "Failed",
				generated: "Generated",
			}[row.getValue("status") as string];

			return h(UBadge, { class: "capitalize", variant: "subtle", color }, () =>
				text);
		},
	},
];

definePageMeta({
	middleware: "auth-only",
});
</script>

<template>
	<UContainer>
		<div class="mb-4">
			<h1 class="text-2xl font-semibold">
				Course yang sedang di generate
			</h1>
			<p class="text-gray-500">
				Daftar course yang sedang di generate
			</p>
		</div>
		<UTable :columns :data="coursesAvailability" />
	</UContainer>
</template>
