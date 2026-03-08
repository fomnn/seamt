<script setup lang="ts">
const visibility = defineModel<"public" | "private">({
  default: "public",
})

const { t } = useI18n()

const options = [
  {
    value: "public",
    label: t("pages.generate.form.visibility.options.public.label"),
    description: t("pages.generate.form.visibility.options.public.description"),
    icon: "solar:global-line-duotone",
    activeClass:
      "border-primary-500 bg-primary-50/50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400",
  },
  {
    value: "private",
    label: t("pages.generate.form.visibility.options.private.label"),
    description: t("pages.generate.form.visibility.options.private.description"),
    icon: "solar:lock-password-line-duotone",
    activeClass:
      "border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400",
  },
] as const
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="relative flex flex-col p-4 text-left transition-all duration-200 border-2 rounded-xl group hover:border-gray-300 dark:hover:border-gray-700"
      :class="[
        visibility === option.value
          ? option.activeClass
          : 'border-gray-100 dark:border-gray-800 bg-default text-gray-600 dark:text-gray-400',
      ]"
      @click="visibility = option.value"
    >
      <div class="flex items-center justify-between mb-2">
        <div
          class="p-2 rounded-lg transition-colors"
          :class="[
            visibility === option.value
              ? 'bg-current/10'
              : 'bg-gray-100 dark:bg-gray-800 group-hover:bg-gray-200 dark:group-hover:bg-gray-700',
          ]"
        >
          <UIcon :name="option.icon" class="w-6 h-6" />
        </div>
        <div
          v-if="visibility === option.value"
          class="flex items-center justify-center w-5 h-5 rounded-full bg-current"
        >
          <UIcon name="solar:check-read-linear" class="w-3 h-3 text-white dark:text-gray-900" />
        </div>
      </div>

      <div class="font-bold text-lg mb-1">{{ option.label }}</div>
      <div class="text-sm opacity-80 leading-relaxed">{{ option.description }}</div>

      <!-- Shine effect -->
      <div
        v-if="visibility === option.value"
        class="absolute inset-0 pointer-events-none rounded-xl overflow-hidden"
      >
        <div class="absolute inset-0 bg-linear-to-tr from-current/5 to-transparent" />
      </div>
    </button>
  </div>
</template>
