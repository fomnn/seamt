<script lang="ts" setup>
import type { NotAnEmptyString } from "~/types/NotAnEmptyString";

const route = useRoute("courses-courseId-chapters-chapterId");

const { data: course } = await useFetch(`/api/courses/${route.params.courseId as NotAnEmptyString}`);
const { data: chapters } = await useFetch(`/api/courses/${route.params.courseId}/chapters`);
const { data: chapter } = await useFetch(`/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}`);
const { data: subChapters } = await useFetch(`/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}/subchapters`);
const { data: quizzes } = await useFetch(`/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}/quizzes`);

const totalChapters = chapters.value?.length;
const currentChapterOrder = chapter.value?.order;
const previousChapterId = currentChapterOrder ? chapters.value?.[currentChapterOrder - 2]?.id : undefined;
const nextChapterId = currentChapterOrder ? chapters.value?.[currentChapterOrder]?.id : undefined;

const quizState = reactive({
	questions: quizzes.value || [],
	answers: new Map<string, string>(),
	submitted: false,
	correctCount: 0,
	score: 0,
});

const progressPercent = computed(() => {
	return 55;
});

definePageMeta({
	layout: "detail-course",
});

useSeoMeta({
	title: `${chapter?.value?.title ?? "Chapter"} | Seamt`,
	description: "Pelajari materi ini dan uji pemahaman kamu dengan kuis interaktif.",
	viewport: "width=device-width, initial-scale=1.0",
	robots: "index, follow",
	ogTitle: "Seamt - AI-powered Learning Platform",
	ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
	ogImage: "https://seamt.fomnn.org/illustration.png",
});
</script>

<template>
	<div class="">
		<div class="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pb-24 lg:flex-row">
			<aside class="lg:w-72">
				<div class="sticky top-6 flex flex-col gap-6">
					<div class="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
						<p class="text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
							Progress kursus
						</p>
						<h2 class="mt-3 text-lg font-semibold text-white">
							{{ course?.topic }}
						</h2>
						<p class="mt-2 text-xs text-slate-300">
							{{ course?.description }}
						</p>
						<div class="mt-6">
							<div class="flex items-center justify-between text-xs text-slate-300">
								<span>{{ progressPercent }}% selesai</span>
								<span>{{ currentChapterOrder }}/{{ totalChapters }}</span>
							</div>
							<div class="mt-2 h-2 w-full rounded-full bg-white/10">
								<div
									class="h-2 rounded-full bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400"
									:style="{ width: `${progressPercent}%` }"
								/>
							</div>
						</div>
					</div>

					<nav class="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-2xl backdrop-blur">
						<p class="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
							Navigasi bab
						</p>
						<ul class="flex flex-col gap-2">
							<li
								v-for="(chapterData, index) in chapters"
								:key="chapterData.id"
							>
								<NuxtLink
									class="flex w-full items-center justify-between rounded-2xl border border-white/10 px-4 py-3 text-left text-xs font-semibold transition hover:border-white/20 hover:bg-white/10"
									:class="{
										'border-white/40 bg-white/20 text-white': (index + 1) === currentChapterOrder,
									}"
									:to="`/courses/${route.params.courseId}/chapters/${chapterData.id}`"
								>
									<span class="flex flex-col gap-1">
										<span>Bab {{ chapterData.order }}</span>
										<span class="text-[10px] font-normal text-slate-300" :class="{ 'text-white/90': index === currentChapterOrder }">{{ chapterData.title }}</span>
									</span>
									<!-- <span v-if="chapter.status === 'completed'">✔️</span>
									<span v-else-if="chapter.status === 'in-progress'">🟡</span>
									<span v-else>○</span> -->
								</NuxtLink>
							</li>
						</ul>
					</nav>
				</div>
			</aside>

			<main class="flex-1 space-y-12">
				<header class="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
					<p class="text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
						Bab {{ currentChapterOrder }}
					</p>
					<h1 class="mt-3 text-3xl font-semibold text-white sm:text-4xl">
						{{ chapter?.title }}
					</h1>
					<p class="mt-3 text-sm text-slate-300 sm:text-base">
						{{ chapter?.description }}
					</p>
					<!-- <div class="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-300">
						<span class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">Durasi: {{ currentChapter?.duration }}</span>
						<span class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">Status: {{ currentChapter?.status === 'completed' ? 'Selesai' : currentChapter?.status === 'in-progress' ? 'Sedang dipelajari' : 'Belum dibuka' }}</span>
					</div> -->
				</header>

				<section class="space-y-8">
					<article
						v-for="subChapter in subChapters"
						:key="subChapter.id"
						class="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur"
					>
						<h2 class="text-xl font-semibold text-white mb-4">
							{{ subChapter.title }}
						</h2>
						<div id="content-container" v-html="subChapter.content" />
						<!-- <div class="mt-4 space-y-4 text-sm text-slate-300">
							<p v-for="paragraph in section.paragraphs" :key="paragraph">
								{{ paragraph }}
							</p>
							<ul v-if="section.bullets" class="space-y-2">
								<li
									v-for="point in section.bullets"
									:key="point"
									class="flex items-start gap-2"
								>
									<span class="mt-1 h-1.5 w-1.5 rounded-full bg-indigo-300" />
									<span>{{ point }}</span>
								</li>
							</ul>
							<div v-if="section.highlight" class="rounded-2xl border border-indigo-400/40 bg-indigo-500/10 p-4 text-xs text-indigo-100">
								{{ section.highlight }}
							</div>
						</div> -->
					</article>

					<!-- <article v-if="chapter?.example" class="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
						<h2 class="text-xl font-semibold text-white">
							Contoh Kasus
						</h2>
						<p class="mt-4 text-sm text-slate-300">
							{{ currentChapter?.example }}
						</p>
					</article> -->

					<!-- <article v-if="currentChapter?.summary" class="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-indigo-900/30 to-slate-950 p-8 shadow-2xl">
						<h2 class="text-xl font-semibold text-white">
							Ringkasan Bab
						</h2>
						<p class="mt-4 text-sm text-slate-200">
							{{ currentChapter?.summary }}
						</p>
					</article> -->
				</section>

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

					<form class="mt-6 space-y-6" @submit.prevent="">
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
									class="flex items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 transition hover:border-white/20 hover:bg-white/10"
								>
									<input
										:checked="quizState.answers.get(question.id) === option"
										class="h-4 w-4 border-white/20 bg-white/10 text-indigo-400 focus:ring-indigo-400"
										:disabled="quizState.submitted"
										:name="`question-${question.id}`"
										type="radio"
										:value="option"
										@change="quizState.answers.set(question.id, option)"
									>
									<span>{{ option }}</span>
								</label>
							</div>
							<p
								v-if="quizState.submitted"
								class="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-slate-200"
							>
								{{ question.explanation }}
							</p>
						</div>

						<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
							<button
								class="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
								:disabled="quizState.submitted || quizState.answers.size < quizState.questions.length"
								type="submit"
							>
								Kirim jawaban
							</button>
							<div v-if="quizState.submitted" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
								<p class="rounded-full border border-emerald-400/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-100">
									✔️ {{ quizState.correctCount }}/{{ quizState.questions.length }} benar — skor {{ quizState.score }}%
								</p>
								<!-- <button
									class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition hover:border-white/40"
									type="button"
									@click="handleSaveNotes"
								>
									Simpan ke catatan saya
								</button> -->
							</div>
						</div>
					</form>
				</section>

				<footer class="flex w-full flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
					<div v-if="currentChapterOrder && totalChapters" class="flex w-full justify-between items-center gap-3 text-xs text-slate-300">
						<NuxtLink
							v-if="currentChapterOrder > 1"
							class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-semibold text-white transition hover:border-white/40"
							prefetch
							:to="`/courses/${route.params.courseId}/chapters/${previousChapterId}`"
						>
							← Bab sebelumnya
						</NuxtLink>
						<div v-else class="" />
						<NuxtLink
							class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-semibold text-white transition hover:border-white/40"
							:to="`/courses/${route.params.courseId}/overview`"
						>
							Daftar semua bab
						</NuxtLink>
						<NuxtLink
							v-if="currentChapterOrder < totalChapters"
							class="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-semibold text-slate-900 transition hover:bg-slate-200"
							prefetch
							:to="`/courses/${route.params.courseId}/chapters/${nextChapterId}`"
						>
							Bab berikutnya →
						</NuxtLink>
						<div v-else class="" />
					</div>
				</footer>
			</main>
		</div>
	</div>
</template>

<style lang="scss">
#content-container {
	h1 {
		font-size: 1.5rem;
		line-height: 1.2;
		font-weight: 700;
		margin-bottom: 1rem;
	}

 h2 {
    font-size: 1.25rem;
    line-height: 1.75rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }

  h3 {
    font-size: 1.125rem;
    line-height: 1.75rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }

  h4 {
    font-size: 1rem;
    line-height: 1.5rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }

  p {
    margin-bottom: 0.75rem;
    line-height: 1.625;
  }

  ul,
  ol {
    margin-bottom: 0.75rem;
    padding-left: 1.25rem;
    list-style-type: disc;
  }

  li {
    margin-bottom: 0.25rem;
  }
}
</style>
