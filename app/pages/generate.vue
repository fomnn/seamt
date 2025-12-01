<script lang="ts" setup>
import type { z } from "zod";

const { loggedIn } = useUserSession();
const toast = useToast();
const formGenerateCourseRef = useTemplateRef("formGenerateCourseRef");

const topic = ref("Sejarah china");

const isLoading = ref(false);
let generationType: GenerationType;

function submitGenerateCourseButtonClicked(type: GenerationType) {
	generationType = type;
	formGenerateCourseRef.value?.submit();
}

async function generateCourse() {
	isLoading.value = true;

	const body: z.infer<typeof CreateCourseBodySchema> = {
		topic: topic.value,
		type: generationType,
	};

	await $fetch("/api/courses/generate", {
		method: "POST",
		body,
		onResponse: () => {
			isLoading.value = false;
		},
	});

	toast.add({
		title: "Generating course",
		description: "Please wait while we generate your course",
		color: "info",
	});
}

useSeoMeta({
	title: "Generate Course | Seamt",
	description: "Buat materi baru dengan cepat dan mudah.",
	viewport: "width=device-width, initial-scale=1.0",
	robots: "index, follow",
	ogTitle: "Seamt - AI-powered Learning Platform",
	ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
	ogImage: "https://seamt.fomnn.org/illustration.png",
});
</script>

<template>
	<UContainer class="flex flex-col gap-4">
		<UAlert
			v-if="!loggedIn"
			:actions="[
				{
					label: 'Login',
					variant: 'soft',
					color: 'primary',
					to: '/auth/login?redirect=/generate',
				},
				{
					label: 'Signup',
					variant: 'soft',
					color: 'secondary',
					to: '/auth/signup?redirect=/generate',
				},
			]"
			color="warning"
			description="You have to logged in first to generate you own course"
			icon="solar:login-2-line-duotone"
			title="You're not logged in yet!"
			variant="soft"
		/>
		<UCard>
			<template #header>
				<h1 class="text-xl">
					Generate Course
				</h1>
			</template>
			<UForm ref="formGenerateCourseRef" @submit.prevent="generateCourse">
				<UFormField
					description="Write the topic of the course"
					label="Topic"
				>
					<UInput
						id="topic"
						v-model="topic"
						class="block"
						:disabled="!loggedIn"
						name="topic"
						type="text"
					/>
				</UFormField>
			</UForm>
			<template #footer>
				<div class="flex gap-2 justify-end">
					<UButton
						class="cursor-pointer"
						color="secondary"
						:disabled="!loggedIn || isLoading"
						type="button"
						@click="submitGenerateCourseButtonClicked('cheatsheet')"
					>
						Generate Cheatsheet
					</UButton>
					<UButton
						class="cursor-pointer"
						:disabled="!loggedIn || isLoading"
						type="button"
						@click="submitGenerateCourseButtonClicked('course')"
					>
						Generate Course
					</UButton>
				</div>
			</template>
		</UCard>
	</UContainer>
</template>
