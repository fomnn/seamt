<script lang="ts" setup>
interface QuizQuestion {
  id: number
  question: string
  options: string[]
  answer: number
  explanation: string
}

interface ChapterContentSection {
  title: string
  paragraphs: string[]
  bullets?: string[]
  highlight?: string
}

type ChapterStatus = 'completed' | 'in-progress' | 'locked'

interface ChapterData {
  id: number
  slug: string
  title: string
  subtitle: string
  duration: string
  status: ChapterStatus
  sections: ChapterContentSection[]
  example?: string
  summary?: string
  quiz: {
    title: string
    questions: QuizQuestion[]
  }
}

const route = useRoute('courses-courseId-chapters-chapterId')
const router = useRouter()

const courseId = computed(() => route.params.courseId as string)
const chapterId = computed(() => route.params.chapterId as string)

const chapters = ref<ChapterData[]>([
  {
    id: 1,
    slug: 'pengenalan-ai',
    title: 'Bab 1: Pengenalan AI',
    subtitle: 'Memahami dasar-dasar kecerdasan buatan dan mengapa penting di kehidupan modern.',
    duration: '5 menit',
    status: 'completed',
    sections: [
      {
        title: 'Mengapa AI relevan hari ini?',
        paragraphs: [
          'Kecerdasan buatan (AI) adalah kemampuan sistem komputer untuk meniru proses kecerdasan manusia, seperti belajar, menalar, dan memecahkan masalah.',
          'AI hadir dalam kegiatan sehari-hari: rekomendasi film, filter spam email, hingga teknologi self-driving car.',
        ],
        bullets: [
          'AI belajar dari data historis untuk membuat prediksi.',
          'Model AI perlu divalidasi agar tidak menghasilkan bias.',
          'Keberhasilan AI tergantung pada kualitas data dan tujuan bisnis yang jelas.',
        ],
      },
      {
        title: 'Jenis-jenis utama AI',
        paragraphs: [
          'Secara umum, AI dibagi menjadi Narrow AI (fokus pada satu tugas), General AI (setara manusia), dan Super AI (melampaui manusia). Saat ini, industri banyak menggunakan Narrow AI.',
        ],
        highlight: 'Gunakan pendekatan narrow AI untuk menyelesaikan masalah spesifik dengan data yang kamu miliki sekarang.',
      },
    ],
    example: 'Contoh: Chatbot layanan pelanggan di WhatsApp yang otomatis menjawab pertanyaan umum pelanggan sepanjang hari.',
    summary: 'AI adalah sistem yang dapat mempelajari pola dari data dan membantu otomatisasi proses. Fokus pada tujuan bisnis, data yang bersih, serta evaluasi model yang konsisten.',
    quiz: {
      title: 'Latihan: Bab 1',
      questions: [
        {
          id: 1,
          question: 'Apa yang dimaksud dengan kecerdasan buatan (AI)?',
          options: [
            'Sistem yang ditanamkan chip khusus dengan kecerdasan manusia.',
            'Kemampuan sistem komputer untuk meniru kecerdasan manusia melalui pembelajaran dan penalaran.',
            'Komputer super yang hanya dipakai oleh peneliti.',
            'Robot yang memiliki emosi seperti manusia.',
          ],
          answer: 1,
          explanation: 'AI fokus pada kemampuan sistem memproses data dan meniru kecerdasan manusia lewat algoritma pembelajaran.',
        },
        {
          id: 2,
          question: 'Contoh penerapan AI yang paling sering ditemui sehari-hari adalah…',
          options: [
            'Prediksi cuaca manual oleh BMKG.',
            'Filter spam di email yang memisahkan kotak masuk dan spam secara otomatis.',
            'Mesin ATM yang mengeluarkan uang tunai.',
            'Lampu lalu lintas yang menyala otomatis.',
          ],
          answer: 1,
          explanation: 'Filter spam memanfaatkan model AI untuk mendeteksi pola email yang mencurigakan.',
        },
        {
          id: 3,
          question: 'Mengapa kualitas data penting dalam membangun model AI?',
          options: [
            'Data berkualitas membuat AI tampil keren di presentasi.',
            'Semakin banyak data, semakin cepat perangkat keras bekerja.',
            'Data berkualitas memastikan model belajar pola yang benar dan mengurangi bias.',
            'Data buruk membantu menguji ketahanan model.',
          ],
          answer: 2,
          explanation: 'Model AI belajar dari data. Jika data bias atau berantakan, hasil model juga akan bias dan tidak akurat.',
        },
      ],
    },
  },
  {
    id: 2,
    slug: 'variabel-dan-tipe-data',
    title: 'Bab 2: Variabel & Tipe Data',
    subtitle: 'Cara menyimpan informasi dan bekerja dengan tipe data di Python.',
    duration: '8 menit',
    status: 'in-progress',
    sections: [
      {
        title: 'Memahami variabel',
        paragraphs: [
          'Variabel adalah penampung nilai. Python tidak perlu deklarasi tipe secara eksplisit, sehingga kamu bisa langsung menuliskan nama variabel dan nilainya.',
        ],
        bullets: [
          'Gunakan nama variabel yang deskriptif, misalnya `total_siswa`.',
          'Python bersifat case-sensitive: `Data` berbeda dengan `data`.',
        ],
      },
      {
        title: 'Tipe data dasar',
        paragraphs: [
          'Python memiliki tipe data utama seperti `int`, `float`, `str`, `bool`, dan struktur data seperti `list`, `tuple`, dan `dict`.',
        ],
        highlight: 'Pastikan tipe data sesuai dengan operasi yang ingin dilakukan untuk menghindari runtime error.',
      },
    ],
    example: 'Contoh: `harga = 15000` (int), `nama_produk = "Kopi Susu"` (str), `tersedia = True` (bool).',
    summary: 'Variabel memudahkan kamu menyimpan nilai dan memodifikasi sesuai kebutuhan. Kenali tipe data agar operasi berjalan mulus.',
    quiz: {
      title: 'Latihan: Bab 2',
      questions: [
        {
          id: 4,
          question: 'Apa hasil dari kode `type(3.14)`?',
          options: ['int', 'float', 'str', 'bool'],
          answer: 1,
          explanation: '`3.14` bertipe `float` karena memiliki nilai desimal.',
        },
        {
          id: 5,
          question: 'Variabel yang baik harus…',
          options: [
            'Menggunakan nama yang singkat saja.',
            'Mengandung spasi agar mudah dibaca.',
            'Deskriptif dan mengikuti aturan penamaan Python.',
            'Selalu menggunakan huruf kapital.',
          ],
          answer: 2,
          explanation: 'Variabel yang deskriptif dan mengikuti aturan (snake_case) memudahkan orang lain memahami kode.',
        },
        {
          id: 6,
          question: 'Struktur data mana yang cocok untuk menyimpan pasangan kunci-nilai?',
          options: ['list', 'tuple', 'dict', 'set'],
          answer: 2,
          explanation: '`dict` menyimpan data dalam bentuk pasangan key-value sehingga mudah diakses.',
        },
      ],
    },
  },
  {
    id: 3,
    slug: 'looping',
    title: 'Bab 3: Looping',
    subtitle: 'Mengotomasi perulangan tugas menggunakan `for` dan `while`.',
    duration: '12 menit',
    status: 'locked',
    sections: [
      {
        title: 'Loop for vs while',
        paragraphs: [
          '`for` digunakan ketika jumlah iterasi sudah diketahui, sedangkan `while` berjalan selama kondisi terpenuhi.',
        ],
      },
    ],
    summary: 'Pilih struktur looping sesuai kebutuhan dan tambahkan kondisi penghenti agar tidak terjadi infinite loop.',
    quiz: {
      title: 'Latihan: Bab 3',
      questions: [
        {
          id: 7,
          question: 'Kapan sebaiknya menggunakan `while` dibanding `for`?',
          options: [
            'Saat jumlah iterasi pasti.',
            'Saat melakukan iterasi pada list.',
            'Saat kita hanya ingin menjalankan kode sekali.',
            'Saat tidak tahu berapa kali loop harus berjalan dan bergantung pada kondisi.',
          ],
          answer: 3,
          explanation: '`while` cocok ketika kondisi berhenti ditentukan logika, bukan jumlah iterasi tertentu.',
        },
      ],
    },
  },
  {
    id: 4,
    slug: 'fungsi',
    title: 'Bab 4: Fungsi',
    subtitle: 'Menulis blok kode reusable untuk struktur program yang rapi.',
    duration: '10 menit',
    status: 'locked',
    sections: [
      {
        title: 'Fungsi sebagai blok reusable',
        paragraphs: [
          'Fungsi membantu memecah masalah kompleks menjadi bagian kecil, meningkatkan keterbacaan dan kemudahan testing.',
        ],
      },
    ],
    summary: 'Gunakan fungsi untuk menghindari pengulangan kode dan memudahkan kolaborasi.',
    quiz: {
      title: 'Latihan: Bab 4',
      questions: [
        {
          id: 8,
          question: 'Mengapa fungsi penting dalam pemrograman?',
          options: [
            'Karena Python mewajibkan semua kode berada di dalam fungsi.',
            'Fungsi membuat kode lebih terstruktur, reusable, dan mudah diuji.',
            'Fungsi membuat program berjalan lebih cepat secara otomatis.',
            'Tanpa fungsi, kode tidak bisa berjalan.',
          ],
          answer: 1,
          explanation: 'Fungsi membantu memecah masalah dan menghindari duplikasi kode.',
        },
      ],
    },
  },
  {
    id: 5,
    slug: 'proyek-akhir',
    title: 'Bab 5: Proyek Akhir',
    subtitle: 'Menyatukan konsep variabel, tipe data, looping, dan fungsi.',
    duration: '15 menit',
    status: 'locked',
    sections: [
      {
        title: 'Membangun mini-project',
        paragraphs: [
          'Gunakan seluruh konsep yang telah dipelajari untuk membangun program sederhana, misalnya kalkulator penjualan harian.',
        ],
      },
    ],
    summary: 'Proyek akhir adalah kesempatan untuk mengaplikasikan seluruh konsep secara terpadu.',
    quiz: {
      title: 'Latihan: Bab 5',
      questions: [
        {
          id: 9,
          question: 'Langkah pertama sebelum memulai proyek akhir adalah…',
          options: [
            'Menulis semua kode sekaligus.',
            'Merancang fitur dan alur data yang dibutuhkan.',
            'Mengunduh library sebanyak mungkin.',
            'Memastikan semua variabel menggunakan huruf kapital.',
          ],
          answer: 1,
          explanation: 'Perencanaan fitur dan alur kerja memastikan proyek berjalan terstruktur.',
        },
      ],
    },
  },
])

const totalChapters = computed(() => chapters.value.length)

const currentChapterIndex = computed(() =>
  chapters.value.findIndex(chapter => chapter.id === Number.parseInt(chapterId.value)),
)

const currentChapter = computed(() =>
  currentChapterIndex.value >= 0 ? chapters.value[currentChapterIndex.value] : undefined,
)

const progressPercent = computed(() => {
  if (currentChapterIndex.value < 0)
    return 0
  return Math.round(((currentChapterIndex.value + 1) / totalChapters.value) * 100)
})

const quizState = reactive({
  answers: new Map<number, number>(),
  submitted: false,
  score: 0,
  correctCount: 0,
  randomizedQuestions: [] as QuizQuestion[],
})

function initializeQuiz() {
  if (!currentChapter.value)
    return
  const questions = [...currentChapter.value.quiz.questions]
  quizState.randomizedQuestions = questions
  quizState.answers.clear()
  quizState.submitted = false
  quizState.score = 0
  quizState.correctCount = 0
}

function submitQuiz() {
  if (!currentChapter.value)
    return
  let totalCorrect = 0
  quizState.randomizedQuestions.forEach((question) => {
    const selected = quizState.answers.get(question.id)
    if (selected === question.answer) {
      totalCorrect += 1
    }
  })
  quizState.correctCount = totalCorrect
  quizState.score = Math.round((totalCorrect / quizState.randomizedQuestions.length) * 100)
  quizState.submitted = true
}

function regenerateQuiz() {
  if (!currentChapter.value)
    return
  const questions = [...currentChapter.value.quiz.questions]
  for (let i = questions.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const questionI = questions[i]
    const questionJ = questions[j]
    if (!questionI || !questionJ)
      continue
    questions[i] = questionJ
    questions[j] = questionI
  }
  quizState.randomizedQuestions = questions
  quizState.answers.clear()
  quizState.submitted = false
  quizState.score = 0
  quizState.correctCount = 0
}

function goToChapter(index: number) {
  const target = chapters.value[index]
  if (!target)
    return
  router.push({
    name: 'courses-courseId-chapters-chapterId',
    params: { courseId: courseId.value, chapterId: target.id },
  })
}

function goToNextChapter() {
  goToChapter(currentChapterIndex.value + 1)
}

function goToPreviousChapter() {
  goToChapter(currentChapterIndex.value - 1)
}

function handleSaveNotes() {
  console.info('Catatan disimpan untuk chapter', currentChapter.value?.slug)
}

watch(
  () => chapterId.value,
  () => {
    initializeQuiz()
  },
  { immediate: true },
)

definePageMeta({
  layout: 'detail-course',
})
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
              {{ currentChapter?.title ?? 'Bab' }}
            </h2>
            <p class="mt-2 text-xs text-slate-300">
              {{ currentChapter?.subtitle }}
            </p>
            <div class="mt-6">
              <div class="flex items-center justify-between text-xs text-slate-300">
                <span>{{ progressPercent }}% selesai</span>
                <span>{{ currentChapterIndex + 1 }}/{{ totalChapters }}</span>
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
                v-for="(chapter, index) in chapters"
                :key="chapter.id"
              >
                <button
                  class="flex w-full items-center justify-between rounded-2xl border border-white/10 px-4 py-3 text-left text-xs font-semibold transition hover:border-white/20 hover:bg-white/10"
                  :class="{
                    'border-white/40 bg-white/20 text-white': index === currentChapterIndex,
                    'text-emerald-200 border-emerald-400/40 bg-emerald-500/10': chapter.status === 'completed' && index !== currentChapterIndex,
                    'text-amber-200 border-amber-400/40 bg-amber-500/10': chapter.status === 'in-progress' && index !== currentChapterIndex,
                  }"
                  type="button"
                  @click="goToChapter(index)"
                >
                  <span class="flex flex-col gap-1">
                    <span>Bab {{ index + 1 }}</span>
                    <span class="text-[10px] font-normal text-slate-300" :class="{ 'text-white/90': index === currentChapterIndex }">{{ chapter.title }}</span>
                  </span>
                  <span v-if="chapter.status === 'completed'">✔️</span>
                  <span v-else-if="chapter.status === 'in-progress'">🟡</span>
                  <span v-else>○</span>
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </aside>

      <main class="flex-1 space-y-12">
        <header class="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
            Bab {{ currentChapterIndex + 1 }}
          </p>
          <h1 class="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            {{ currentChapter?.title }}
          </h1>
          <p class="mt-3 text-sm text-slate-300 sm:text-base">
            {{ currentChapter?.subtitle }}
          </p>
          <div class="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">Durasi: {{ currentChapter?.duration }}</span>
            <span class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">Status: {{ currentChapter?.status === 'completed' ? 'Selesai' : currentChapter?.status === 'in-progress' ? 'Sedang dipelajari' : 'Belum dibuka' }}</span>
          </div>
        </header>

        <section class="space-y-8">
          <article
            v-for="section in currentChapter?.sections ?? []"
            :key="section.title"
            class="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur"
          >
            <h2 class="text-xl font-semibold text-white">
              {{ section.title }}
            </h2>
            <div class="mt-4 space-y-4 text-sm text-slate-300">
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
            </div>
          </article>

          <article v-if="currentChapter?.example" class="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
            <h2 class="text-xl font-semibold text-white">
              Contoh Kasus
            </h2>
            <p class="mt-4 text-sm text-slate-300">
              {{ currentChapter?.example }}
            </p>
          </article>

          <article v-if="currentChapter?.summary" class="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-indigo-900/30 to-slate-950 p-8 shadow-2xl">
            <h2 class="text-xl font-semibold text-white">
              Ringkasan Bab
            </h2>
            <p class="mt-4 text-sm text-slate-200">
              {{ currentChapter?.summary }}
            </p>
          </article>
        </section>

        <section class="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
          <header class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 class="text-xl font-semibold text-white">
                {{ currentChapter?.quiz.title }}
              </h2>
              <p class="text-xs text-slate-300">
                Kerjakan soal setelah membaca materi untuk memperkuat pemahaman.
              </p>
            </div>
            <button
              class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition hover:border-white/40"
              type="button"
              @click="regenerateQuiz"
            >
              Generate ulang soal
            </button>
          </header>

          <form class="mt-6 space-y-6" @submit.prevent="submitQuiz">
            <div
              v-for="(question, index) in quizState.randomizedQuestions"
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
                  v-for="(option, optionIndex) in question.options"
                  :key="option"
                  class="flex items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 transition hover:border-white/20 hover:bg-white/10"
                  :class="{
                    'border-emerald-300/50 bg-emerald-500/10 text-emerald-100': quizState.submitted && optionIndex === question.answer,
                    'border-rose-400/60 bg-rose-500/10 text-rose-100': quizState.submitted && quizState.answers.get(question.id) === optionIndex && optionIndex !== question.answer,
                  }"
                >
                  <input
                    :checked="quizState.answers.get(question.id) === optionIndex"
                    class="h-4 w-4 border-white/20 bg-white/10 text-indigo-400 focus:ring-indigo-400"
                    :disabled="quizState.submitted"
                    :name="`question-${question.id}`"
                    type="radio"
                    :value="optionIndex"
                    @change="quizState.answers.set(question.id, optionIndex)"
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
                :disabled="quizState.submitted || quizState.answers.size < quizState.randomizedQuestions.length"
                type="submit"
              >
                Kirim jawaban
              </button>
              <div v-if="quizState.submitted" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <p class="rounded-full border border-emerald-400/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-100">
                  ✔️ {{ quizState.correctCount }}/{{ quizState.randomizedQuestions.length }} benar — skor {{ quizState.score }}%
                </p>
                <button
                  class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition hover:border-white/40"
                  type="button"
                  @click="handleSaveNotes"
                >
                  Simpan ke catatan saya
                </button>
              </div>
            </div>
          </form>
        </section>

        <footer class="flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <button
              v-if="currentChapterIndex > 0"
              class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-semibold text-white transition hover:border-white/40"
              type="button"
              @click="goToPreviousChapter"
            >
              ← Bab sebelumnya
            </button>
            <button
              v-if="currentChapterIndex < totalChapters - 1"
              class="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-semibold text-slate-900 transition hover:bg-slate-200"
              type="button"
              @click="goToNextChapter"
            >
              Bab berikutnya →
            </button>
            <NuxtLink
              class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-semibold text-white transition hover:border-white/40"
              to="{ name: 'courses-courseId-overview', params: { courseId: courseId } }"
            >
              Daftar semua bab
            </NuxtLink>
          </div>
        </footer>
      </main>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
