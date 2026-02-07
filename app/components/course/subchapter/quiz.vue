<script lang="ts" setup>
const route = useRoute("courses-courseId-chapters-chapterId");

const { data: quizzes } = await useFetch(`/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}/quizzes`);

const showQuiz = ref(false);
const showResult = ref(false);

const userAnswers = ref<Map<string, string>>(
  new Map<string, string>(quizzes.value?.map(quiz => [quiz.id, ""]) || []),
);

const quizCompleted = computed(() => userAnswers.value.values().toArray().filter(answer => answer !== "").length === quizzes.value?.length);

const correctAnswersCount = computed(() => quizzes.value?.filter(quiz => quiz.answer === userAnswers.value.get(quiz.id)).length || 0);
</script>

<template>
  <section class="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="text-xl font-semibold text-white">
          Quiz
        </h2>
        <p class="text-xs text-slate-300">
          Kerjakan soal setelah membaca materi untuk memperkuat pemahaman.
        </p>
      </div>
    </header>

    <UButton
      v-if="!showQuiz"
      class="mt-4"
      variant="soft"
      @click="showQuiz = true"
    >
      Lihat Quiz
    </UButton>

    <form
      v-if="showQuiz"
      class="mt-6 space-y-6"
      @submit.prevent="showResult = true"
    >
      <div
        v-for="(question, index) in quizzes"
        :key="question.id"
        class="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-white/20 hover:bg-white/10"
      >
        <p class="text-xs font-semibold uppercase tracking-[0.25em] text-slate-300">
          Soal {{ index + 1 }}
        </p>
        <h3 class="mt-3 text-base font-semibold text-white">
          {{ question.question }}
        </h3>
        <div class="mt-4 space-y-3 text-sm text-slate-200">
          <label
            v-for="option in question.options"
            :key="option"
            class="flex items-center gap-3 rounded-2xl px-4 py-3 transition"
            :class="{
              'border hover:border-white/20 hover:bg-white/10 border-white/10': !showResult,
              'border border-white/10': showResult,
              'border border-emerald-300/20 bg-emerald-500/10': showResult && option === question.answer,
              'border border-red-300/20 bg-red-500/10': showResult && userAnswers.get(question.id) !== question.answer && option === userAnswers.get(question.id),
            }"
          >
            <input
              :checked="userAnswers.get(question.id) === option"
              class="h-4 w-4 border-white/20 bg-white/10 text-indigo-400 focus:ring-indigo-400"
              :disabled="showResult"
              :name="`question-${question.id}`"
              type="radio"
              :value="option"
              @change="userAnswers.set(question.id, option)"
            >
            <span>{{ option }}</span>
          </label>
        </div>
        <p
          v-if="showResult"
          class="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-200"
        >
          {{ question.explanation }}
        </p>
      </div>

      <div v-if="quizzes && showResult" class="">
        Correct answers: {{ correctAnswersCount }} / {{ quizzes.length }}
      </div>

      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <UButton
          v-if="quizzes"
          :disabled="!(quizCompleted && !showResult) || showResult"
          type="submit"
        >
          Lihat hasil
        </UButton>

        <UButton
          class="mt-4"
          variant="soft"
          @click="showQuiz = false"
        >
          Tutup Quiz
        </UButton>
      </div>
    </form>
  </section>
</template>
