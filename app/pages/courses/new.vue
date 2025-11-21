<script lang="ts" setup>
const { loggedIn } = useUserSession();
const toast = useToast();
const formRef = useTemplateRef("formRef");

const state = reactive({
	topic: "sejarah china",
});

const isLoading = ref(false);

function submitButtonClicked() {
	formRef.value?.submit();
}

async function handleSubmit() {
	isLoading.value = true;
	await $fetch("/api/courses/generate", {
		method: "POST",
		body: state,
		onResponse: () => {
			isLoading.value = false;
		},
	});

	toast.add({
		title: "Generating course",
		description: "Please wait while we generate your course",
		color: "info",
	});

	// trackCourseCreation(courseId)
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
					to: '/auth/login?redirect=/courses/new',
				},
				{
					label: 'Signup',
					variant: 'soft',
					color: 'secondary',
					to: '/auth/signup?redirect=/courses/new',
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
			<UForm ref="formRef" @submit.prevent="handleSubmit">
				<UFormField
					description="Write the topic of the course"
					label="Topic"
				>
					<UInput
						id="topic"
						v-model="state.topic"
						class="block"
						:disabled="!loggedIn"
						name="topic"
						type="text"
					/>
				</UFormField>
			</UForm>
			<template #footer>
				<div class="flex justify-end">
					<UButton
						:disabled="!loggedIn || isLoading"
						type="button"
						@click="submitButtonClicked"
					>
						Generate
					</UButton>
				</div>
			</template>
		</UCard>
	</UContainer>
</template>
