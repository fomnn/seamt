<script lang="ts" setup>
const highlights = [
	{
		title: "AI-Driven Curriculum",
		description: "Koleksi materi yang terus berkembang dengan dukungan analisis AI real-time.",
	},
	{
		title: "Belajar Dimana Saja",
		description: "Responsif di semua perangkat, sehingga kamu bisa lanjut belajar kapan pun.",
	},
	{
		title: "Komunitas Terbuka",
		description: "Bagikan pengalaman belajar dan kolaborasi dengan kreator dari berbagai latar.",
	},
];

useSeoMeta({
	title: "About | Seamt",
	description: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
	viewport: "width=device-width, initial-scale=1.0",
	robots: "index, follow",
	ogTitle: "Seamt - AI-powered Learning Platform",
	ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
	ogImage: "https://seamt.fomnn.org/illustration.png",
});
</script>

<template>
	<UContainer class="space-y-16">
		<div class="mx-auto flex w-full max-w-4xl flex-col gap-6 text-center">
			<div class="inline-flex items-center gap-2 self-center rounded-full border border-white/10 bg-white/10 px-4 py-2 text-[11px] uppercase tracking-[0.35em] text-slate-200/70">
				Tentang Kami
			</div>
			<h1 class="text-3xl font-semibold leading-tight text-white sm:text-4xl">
				Misi kami adalah membuat pembelajaran modern jadi mudah diakses dan terasa personal.
			</h1>
			<p class="mx-auto max-w-2xl text-sm text-slate-300 sm:text-base">
				Seamt berawal dari kebutuhan tim kecil yang ingin membangun kurikulum onboarding dengan cepat. Kini, kami membantu kreator dan organisasi merancang kelas dinamis, latihan adaptif, serta analitik mendalam dalam hitungan menit.
			</p>
		</div>
		<section class="grid gap-10 rounded-3xl border border-white/10 bg-white/5 p-10 shadow-2xl backdrop-blur sm:grid-cols-[0.8fr_1fr]">
			<div class="space-y-6">
				<h2 class="text-2xl font-semibold text-white">
					Dibangun untuk tim yang ingin belajar lebih cepat
				</h2>
				<p class="text-sm text-slate-300 sm:text-base">
					Kami percaya pengalaman belajar yang relevan dan interaktif bisa mempercepat proses adaptasi produk, onboarding karyawan, maupun pengembangan skill personal. Karena itu, Seamt menggabungkan automasi AI dengan desain yang intuitif agar pengajar bisa fokus pada dampak, bukan pekerjaan repetitif.
				</p>
				<p class="text-sm text-slate-300 sm:text-base">
					Visi kami sederhana: menjembatani materi berkualitas dengan pembelajar yang tepat melalui alur kerja yang elegan. Tanpa perlu instalasi rumit atau tim teknis besar.
				</p>
			</div>
			<div class="grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-slate-300">
				<div class="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
					<span class="text-slate-200">Pengguna aktif</span>
					<span class="text-lg font-semibold text-white">12K+</span>
				</div>
				<div class="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
					<span class="text-slate-200">Materi publik</span>
					<span class="text-lg font-semibold text-white">850+</span>
				</div>
				<div class="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
					<span class="text-slate-200">Tim global</span>
					<span class="text-lg font-semibold text-white">15 zona waktu</span>
				</div>
			</div>
		</section>
		<section class="space-y-8">
			<h3 class="text-2xl font-semibold text-white sm:text-3xl">
				Nilai yang kami pegang
			</h3>
			<div class="grid gap-6 sm:grid-cols-3">
				<article
					v-for="highlight in highlights"
					:key="highlight.title"
					class="group flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg transition hover:-translate-y-1 hover:border-white/20 hover:bg-white/10"
				>
					<h4 class="text-lg font-semibold text-white">
						{{ highlight.title }}
					</h4>
					<p class="text-sm leading-relaxed text-slate-300">
						{{ highlight.description }}
					</p>
				</article>
			</div>
		</section>
		<SectionCallToAction description="Kami sedang memperluas ekosistem partner untuk membuat konten kolaboratif, bootcamp internal, dan onboarding multi-region. Hubungi kami untuk eksplorasi ide atau program beta." title="Mari bangun pengalaman belajar berikutnya bersama-sama">
			<template #actions>
				<div class="flex flex-col items-center justify-center gap-3 sm:flex-row">
					<AppButton
						variant="default"
					>
						Hubungi Tim Seamt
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
</template>
