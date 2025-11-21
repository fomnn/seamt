<script lang="ts" setup>
import type { AuthFormField, FormSubmitEvent } from "@nuxt/ui";
import type z from "zod";

type Schema = z.output<typeof LoginBodySchema>;

const fields: AuthFormField[] = [
	{
		name: "email",
		type: "email",
		label: "Email",
		placeholder: "Enter your email",
		required: true,
		defaultValue: "asep@example.com",
	},
	{
		name: "password",
		label: "Password",
		type: "password",
		placeholder: "Enter your password",
		required: true,
		defaultValue: "asepasep",
	},
];

const { fetch: fetchUserSession } = useUserSession();
const route = useRoute();
const redirect = route.query.redirect as string | undefined;

const isLoading = ref(false);

async function onSubmit({ data }: FormSubmitEvent<Schema>) {
	isLoading.value = true;

	await $fetch("/api/auth/login", {
		method: "POST",
		body: data,
	});

	isLoading.value = false;
	await fetchUserSession();
	await navigateTo(redirect || "/dashboard");
}

useSeoMeta({
	title: "Login | Seamt",
	description: "Masuk ke akun kamu untuk melanjutkan mengelola materi, belajar bersama tim, dan memantau progres.",
	viewport: "width=device-width, initial-scale=1.0",
	robots: "index, follow",
	ogTitle: "Seamt - AI-powered Learning Platform",
	ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
	ogImage: "https://seamt.fomnn.org/illustration.png",
});
</script>

<template>
	<div class="">
		<main class="mx-auto flex w-full max-w-4xl flex-col items-center gap-12 px-6 pb-20">
			<UPageCard class="w-full max-w-md">
				<UAuthForm
					description="Masuk ke akun kamu untuk melanjutkan mengelola materi, belajar bersama tim, dan memantau progres."
					:fields="fields"
					icon="i-lucide-user"
					:schema="LoginBodySchema"
					title="Login"
					@submit="onSubmit"
				/>
			</UPageCard>
		</main>
	</div>
</template>
