<script lang="ts" setup>
import type { AuthFormField, FormSubmitEvent } from "@nuxt/ui";
import type z from "zod";
import { ref } from "vue";
import { SignupBodySchema } from "~~/shared/validations/auth";

type Schema = z.output<typeof SignupBodySchema>;

const fields: AuthFormField[] = [
  {
    name: "name",
    type: "text",
    label: "Name",
    placeholder: "Enter your name",
    required: true,
    defaultValue: "asep",
  },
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
    defaultValue: "qwert123",
  },
  {
    name: "agree",
    label: "I agree to the terms and conditions",
    type: "checkbox",
    defaultValue: true,
  },
];

const toast = useToast();

const { fetch: fetchUserSession } = useUserSession();
const isLoading = ref(false);

async function onSubmit({ data }: FormSubmitEvent<Schema>) {
  isLoading.value = true;

  try {
    await $fetch("/api/auth/signup", {
      method: "POST",
      body: data,
    });

    await fetchUserSession();
    toast.add({
      title: "Berhasil mendaftar",
      color: "success",
    });
    await navigateTo("/resources/public");
  }
  catch (error) {
    console.error(error);
    toast.add({
      title: "Gagal mendaftar",
      color: "warning",
    });
  }
  finally {
    isLoading.value = false;
  }
}

useSeoMeta({
  title: "Signup | Seamt",
  description: "Buat akun gratis untuk membangun materi personal, undang kolaborator, dan akses latihan adaptif yang dirancang oleh AI.",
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
          description="Buat akun gratis untuk membangun materi personal, undang kolaborator, dan akses latihan adaptif yang dirancang oleh AI."
          :fields="fields"
          icon="i-lucide-user-plus"
          :loading="isLoading"
          :schema="SignupBodySchema"
          title="Daftar"
          @submit="onSubmit"
        />
      </UPageCard>
    </main>
  </div>
</template>
