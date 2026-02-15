<script lang="ts" setup>
import type { z } from "zod";
import type { GenerationBodySchema } from "~~/shared/validations/course-creation";

const { loggedIn } = useUserSession();
const toast = useToast();
const formGenerateRef = useTemplateRef("formGenerateRef");

const topic = ref("ts generics");

const isLoading = ref(false);
let generationType: GenerationType;

function submitGenerateCourseButtonClicked(type: GenerationType) {
  generationType = type;
  formGenerateRef.value?.submit();
}

async function generateCourse() {
  isLoading.value = true;

  const body: z.infer<typeof GenerationBodySchema> = {
    topic: topic.value,
    type: generationType,
  };

  await $fetch("/api/generate", {
    method: "POST",
    body,
    onResponse: () => {
      isLoading.value = false;
    },
  });

  toast.add({
    title: generationType === "course" ? "Generating course" : "Generating cheatsheet",
    description: generationType === "course" ? "Please wait while we generate your course" : "Please wait while we generate your cheatsheet",
    color: "info",
  });
}

useSeoMeta({
  title: "Generate Course or Cheatsheet | Seamt",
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
    <UPageHeader
      description="Buat materi baru dengan cepat dan mudah."
      headline="Generate Course or Cheatsheet"
      title="Buat materi baru dengan cepat dan mudah."
    />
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
          Generate Course or Cheatsheet
        </h1>
      </template>
      <UForm ref="formGenerateRef" @submit.prevent="generateCourse">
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
