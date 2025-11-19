<script lang="ts" setup>
const features = [
  {
    title: 'AI-Crafted Lessons',
    description: 'Materi dikurasi otomatis dan diperbarui dengan insight terbaru dari model AI kami.',
  },
  {
    title: 'Interactive Practice',
    description: 'Latih pemahaman dengan kuis adaptif dan feedback instan yang ramah pemula.',
  },
  {
    title: 'Progress Tracking',
    description: 'Pantau perjalanan belajar kamu dengan visualisasi capaian yang intuitif.',
  },
]
</script>

<template>
  <div>
    <UContainer class="space-y-16">
      <section class="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div class="space-y-8">
          <SectionHeader position="left">
            Belajar cerdas
          </SectionHeader>
          <h1 class="text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
            Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.
          </h1>
          <p class="max-w-xl text-base text-slate-300 sm:text-lg">
            Kurasi materi dalam hitungan menit, siapkan latihan adaptif, dan hadirkan pengalaman belajar yang terasa personal untuk setiap peserta.
          </p>
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <AppButton as-link to="/auth/signup">
              Coba Sekarang
            </AppButton>
            <AppButton
              as-link
              to="/courses"
              variant="link"
            >
              Jelajahi materi publik
              <span aria-hidden="true">→</span>
            </AppButton>
          </div>
          <div class="grid gap-4 text-xs text-slate-300 sm:grid-cols-2">
            <AppCard size="sm">
              <p class="font-semibold text-white">
                60% waktu lebih efisien
              </p>
              <p class="mt-1 text-slate-400">
                Tim pendidikan internal mempercepat produksi materi yang konsisten.
              </p>
            </AppCard>
            <AppCard size="sm">
              <p class="font-semibold text-white">
                4.9/5 rating pengguna
              </p>
              <p class="mt-1 text-slate-400">
                Pengajar independen menyukai fleksibilitas dan alur kerja otomatis.
              </p>
            </AppCard>
          </div>
        </div>
        <div class="relative">
          <div class="absolute -left-8 -top-8 h-24 w-24 rounded-full border border-white/10" />
          <div class="absolute -bottom-10 -right-6 h-28 w-28 rounded-full border border-white/10" />
          <AppCard>
            <div class="flex items-center justify-between text-[11px] text-slate-300">
              <span>Realtime builder</span>
              <span>Live preview</span>
            </div>
            <div class="mt-6 space-y-6">
              <div class="rounded-2xl bg-slate-900/60 p-4 shadow-inner">
                <p class="text-sm text-slate-300">
                  “Seamt bikin onboarding produk baru jauh lebih engaging.”
                </p>
                <div class="mt-4 flex items-center gap-3">
                  <span class="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/40 text-sm font-semibold">AL</span>
                  <div>
                    <p class="text-sm font-semibold text-white">
                      Anita L.
                    </p>
                    <p class="text-[11px] uppercase tracking-wider text-slate-400">
                      Head of Learning
                    </p>
                  </div>
                </div>
              </div>
              <div class="grid gap-3 text-sm">
                <div class="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4">
                  <span class="text-slate-200">AI Lesson Generator</span>
                  <span class="rounded-full bg-indigo-500/20 px-3 py-1 text-[11px] text-indigo-100">Realtime</span>
                </div>
                <div class="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4">
                  <span class="text-slate-200">Adaptive Quiz Engine</span>
                  <span class="rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] text-emerald-100">Baru</span>
                </div>
                <div class="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4">
                  <span class="text-slate-200">Rich Analytics</span>
                  <span class="rounded-full bg-fuchsia-500/20 px-3 py-1 text-[11px] text-fuchsia-100">Beta</span>
                </div>
              </div>
            </div>
          </AppCard>
        </div>
      </section>
      <section class="space-y-12">
        <div class="flex flex-col gap-3 text-center">
          <h2 class="text-3xl font-semibold text-white sm:text-4xl">
            Fitur yang bikin kamu fokus belajar
          </h2>
          <p class="text-sm text-slate-400 sm:text-base">
            Dirancang untuk kolaborasi lintas disiplin dengan alur kerja yang mulus.
          </p>
        </div>
        <div class="grid gap-6 md:grid-cols-3">
          <AppCard
            v-for="feature in features"
            :key="feature.title"
            hover-effect
          >
            <div class="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-0 transition group-hover:opacity-100 -z-10" />
            <h3 class="text-lg font-semibold text-white">
              {{ feature.title }}
            </h3>
            <p class="mt-3 text-sm leading-relaxed text-slate-300">
              {{ feature.description }}
            </p>
            <NuxtLink class="mt-8 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-indigo-200" to="/courses">
              Explore
              <span aria-hidden="true">→</span>
            </NuxtLink>
          </AppCard>
        </div>
      </section>
      <SectionCallToAction
        description="Kolaborasikan mentor, kurasi perjalanan belajar personal, dan otomatisasi evaluasi tanpa ribet."
        title="Bangun pengalaman belajar yang bikin orang terus kembali"
      >
        <template #actions>
          <div class="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <AppButton
              as-link
              to="/courses/new"
              variant="default"
            >
              Buat Kursus Pertamamu
            </AppButton>
            <AppButton
              as-link
              to="/auth/login"
              variant="link"
              with-border
            >
              Lihat Dashboard
              <span aria-hidden="true">→</span>
            </AppButton>
          </div>
        </template>
      </SectionCallToAction>
    </UContainer>
  </div>
</template>
