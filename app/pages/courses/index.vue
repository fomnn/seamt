<script lang="ts" setup>
const { data: courses } = await useFetch("/api/courses");

const searchText = ref("");

useSeoMeta({
	title: "Public Courses | Seamt",
	description: "Jelajahi materi gratis yang siap pakai untuk siapa pun.",
	viewport: "width=device-width, initial-scale=1.0",
	robots: "index, follow",
	ogTitle: "Seamt - AI-powered Learning Platform",
	ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
	ogImage: "https://seamt.fomnn.org/illustration.png",
});
</script>

<template>
	<UContainer>
		<main class="mx-auto flex w-full max-w-6xl flex-col gap-16">
			<section class="space-y-6 text-center">
				<SectionHeader position="center">
					Materi Publik
				</SectionHeader>
				<h1 class="text-4xl font-semibold leading-tight text-white sm:text-5xl">
					Jelajahi materi gratis yang siap pakai untuk siapa pun.
				</h1>
				<p class="mx-auto max-w-2xl text-sm text-slate-300 sm:text-base">
					Pelajari topik baru, perkuat dasar skill kamu, dan bagikan pengalaman belajar dengan komunitas global — tanpa perlu akun.
				</p>
			</section>

			<section class="space-y-10">
				<FilterCourses v-model:search-text="searchText" />

				<div v-if="courses && courses.length" class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
					<AppCard
						v-for="course in courses"
						:key="course.id"
						size="lg-with-smaller-rounded"
					>
						<div class="flex items-start justify-between">
							<div class="space-y-3">
								<h2 class="text-lg font-semibold text-white">
									{{ course.topic }}
								</h2>
								<div class="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-300">
									<span class="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-200">{{ course.chapters.length }} Bab</span>
									<!-- <span class="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-200">{{ course.questions }} Soal</span> -->
								</div>
							</div>
							<span aria-label="Materi publik" class="text-xl">🌐</span>
						</div>
						<div class="flex items-center justify-end">
							<NuxtLink
								class="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-slate-100 transition hover:border-white/40"
								:to="`/courses/${course.id}/overview`"
							>
								Lihat Materi
								<span aria-hidden="true">→</span>
							</NuxtLink>
						</div>
					</AppCard>
				</div>
				<div v-else class="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/20 bg-white/5 px-8 py-16 text-center text-slate-200">
					<div class="text-5xl">
						📖
					</div>
					<h3 class="mt-4 text-lg font-semibold text-white">
						Tidak ada materi untuk ‘{{ searchText }}’.
					</h3>
					<p class="mt-2 max-w-md text-sm text-slate-300">
						Coba kata kunci lain atau pilih tingkat kesulitan yang berbeda untuk menemukan materi menarik.
					</p>
				</div>
			</section>

			<section class="flex flex-col items-center gap-4 text-center">
				<AppButton
					as-link
					to="/auth/signup"
					variant="link"
					with-border
				>
					Butuh akun? Daftar gratis
					<span aria-hidden="true">→</span>
				</AppButton>
			</section>
		</main>
	</UContainer>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
