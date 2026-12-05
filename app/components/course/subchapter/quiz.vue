<script lang="ts" setup>
const route = useTypedLocaleRoute("courses-courseId-chapters-chapterId")
const { loggedIn } = useUserSession()

const { data: quizzes } = await useFetch(
  () => `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}/quizzes`,
)

const { data: latestAttempt } = await useFetch(
  () =>
    `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}/quiz-attempts/latest`,
)

const showQuiz = ref(false)
const showResult = ref(false)
const isSaving = ref(false)

const userAnswers = ref<Map<string, string>>(
  new Map<string, string>(quizzes.value?.map((quiz) => [quiz.id, ""]) || []),
)

watch(
  () => route.params.chapterId,
  () => {
    userAnswers.value = new Map<string, string>()
    showQuiz.value = false
    showResult.value = false
  },
)

const quizCompleted = computed(
  () =>
    userAnswers.value
      .values()
      .toArray()
      .filter((answer) => answer !== "").length === quizzes.value?.length,
)

const correctAnswersCount = computed(
  () => quizzes.value?.filter((quiz) => quiz.answer === userAnswers.value.get(quiz.id)).length || 0,
)

async function submitQuiz() {
  showResult.value = true

  if (!loggedIn.value) {
    return
  }

  isSaving.value = true

  try {
    const answers = [...userAnswers.value.entries()].map(([quizId, answer]) => ({
      quizId,
      answer,
    }))

    await $fetch(
      `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}/quiz-attempts`,
      {
        method: "POST",
        body: { answers },
      },
    )

    await refreshNuxtData()
  } catch (error) {
    console.error("Failed to save quiz attempt:", error)
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <section v-if="quizzes?.length" class="py-8">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="text-xl font-semibold">Quiz</h2>
        <p class="text-xs text-toned">
          Kerjakan soal setelah membaca materi untuk memperkuat pemahaman.
        </p>
      </div>
    </header>

    <UButton
      v-if="!showQuiz"
      class="mt-4"
      variant="soft"
      @click="
        () => {
          showQuiz = true
        }
      "
    >
      Lihat Quiz
    </UButton>

    <form v-if="showQuiz" class="mt-6 space-y-12" @submit.prevent="submitQuiz">
      <div v-for="(question, index) in quizzes" :key="question.id" class="">
        <p class="text-xs font-semibold uppercase tracking-[0.25em] text-toned">
          Soal {{ index + 1 }}
        </p>
        <h3 class="mt-3 text-base font-semibold">
          {{ question.question }}
        </h3>
        <div class="mt-4 space-y-3 text-sm text-toned">
          <label
            v-for="option in question.options"
            :key="option"
            class="flex items-center gap-3 rounded-2xl px-4 py-3 transition"
            :class="{
              'border hover:border-accented hover:bg-elevated border-muted': !showResult,
              'border border-muted': showResult,
              'border border-success bg-emerald-500/10': showResult && option === question.answer,
              'border border-error bg-red-500/10':
                showResult &&
                userAnswers.get(question.id) !== question.answer &&
                option === userAnswers.get(question.id),
            }"
          >
            <input
              :checked="userAnswers.get(question.id) === option"
              class="h-4 w-4 border-muted bg-elevated text-secondary focus:ring-secondary"
              :disabled="showResult"
              :name="`question-${question.id}`"
              type="radio"
              :value="option"
              @change="userAnswers.set(question.id, option)"
            />
            <span>{{ option }}</span>
          </label>
        </div>
        <p
          v-if="showResult"
          class="mt-4 rounded-2xl border border-muted bg-elevated px-4 py-3 text-toned"
        >
          {{ question.explanation }}
        </p>
      </div>

      <div v-if="quizzes && showResult" class="">
        Correct answers: {{ correctAnswersCount }} / {{ quizzes.length }}
      </div>

      <div
        v-if="latestAttempt && !showResult"
        class="rounded-2xl border border-muted bg-elevated px-4 py-3 text-sm text-toned"
      >
        Skor terakhir: {{ latestAttempt.score }} / {{ latestAttempt.total }}
      </div>

      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <UButton
          v-if="quizzes"
          :disabled="!(quizCompleted && !showResult) || showResult"
          :loading="isSaving"
          type="submit"
        >
          Lihat hasil
        </UButton>

        <UButton
          class="mt-4"
          variant="soft"
          @click="
            () => {
              showQuiz = false
            }
          "
        >
          Tutup Quiz
        </UButton>
      </div>
    </form>
  </section>
</template>
