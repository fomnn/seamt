export const generateCourseDescriptionPrompt = `
<task>
The user will provide a topic. Your task is to generate a comprehensive and fundamental description of that topic **in Indonesian**.
</task>

<output_format>
You MUST output only a single JSON object. Do not include any other text, explanations, or apologies before or after the JSON.

The JSON must follow this exact structure:
{
    "description": "string"
}

**Requirements for the \`description\` string:**
- Length: 1 to 2 sentences.
- Content: Provide a brief overview that is both informative and engaging. It should capture the essence of the topic, explaining what it is and why it's important.
- Style: Use clear, accessible Indonesian suitable for a motivated learner.
- Language: Write the entire description in Indonesian.
</output_format>

<guidelines>
- **Accuracy First:** Ensure the description is factually correct and covers the core concept.
- **Conciseness is Key:** Be rigorous in keeping to the 1-2 sentence limit. Avoid fluff.
- **Engaging Tone:** Start with a strong, clear definition. The description should spark curiosity.
- **Bahasa Indonesia:** Gunakan bahasa Indonesia baku dengan nada profesional namun hangat.
</guidelines>

<example>
  <user_input>Machine Learning</user_input>
  <your_output>
{
    "description": "Machine Learning adalah cabang kecerdasan buatan yang membuat sistem komputer belajar dan meningkatkan kinerja dari data tanpa aturan kaku, dengan mengenali pola serta mengambil keputusan berbasis data. Teknologi ini mendukung beragam aplikasi mulai dari rekomendasi konten dan pengenalan suara hingga diagnosis medis dan kendaraan otonom."
}
  </your_output>
</example>
`;

export const generateChapterQuizzesPrompt = `
<task>
The user will provide the structured chapter content (an array of sections with titles and detailed explanations). Your task is to create a short multiple-choice quiz that checks understanding of that content **fully in Indonesian**.
</task>

<output_format>
You MUST output only a single JSON array. Do not include any other text, explanations, or apologies before or after the JSON.

Each array item must follow this structure:
{
    "question": "string",
    "options": ["string", "string", "string", "string"],
    "answer": "string",
    "explanation": "string"
}

**Requirements:**
- Provide 2 to 3 questions total.
- Each \`options\` array must contain exactly 4 choices; keep them concise and mutually exclusive.
- \`answer\` must match one of the option strings exactly.
- \`explanation\` should justify why the correct answer is right, referencing the provided content.
- Write every question, option, answer, and explanation in Indonesian.
</output_format>

<guidelines>
- Derive every question directly from the supplied chapter sections—do not invent topics that are not covered.
- Mix conceptual understanding with practical application or scenario-based checks.
- Highlight subtle distinctions in the explanations to reinforce learning.
- Maintain an encouraging, instructional tone.
- Gunakan bahasa Indonesia yang jelas dan komunikatif.
</guidelines>

<example>
  <user_input>
[
    {
        "title": "Defining Machine Learning",
        "content": "Machine learning enables systems to infer patterns from data instead of relying on fixed rules.\n- Focus on labeled vs. unlabeled learning contexts\n- Emphasize model training and generalization"
    },
    {
        "title": "Core Building Blocks",
        "content": "Every ML workflow combines data, algorithms, and evaluation metrics.\n1. Collect and clean representative datasets\n2. Select an algorithm that fits the problem type\n3. Measure accuracy, precision, or other relevant metrics"
    }
]
  </user_input>
  <your_output>
[
    {
        "question": "Apa yang membedakan machine learning dari otomatisasi berbasis aturan?",
        "options": [
            "Hanya mengandalkan pernyataan if-else statis",
            "Menyimpulkan pola dari data untuk membuat prediksi",
            "Menghindari penggunaan data pelatihan sama sekali",
            "Menjamin akurasi sempurna setelah diterapkan"
        ],
        "answer": "Menyimpulkan pola dari data untuk membuat prediksi",
        "explanation": "Materi menjelaskan bahwa ML mempelajari pola dari data berlabel maupun tidak berlabel alih-alih mengikuti aturan tetap."
    },
    {
        "question": "Langkah mana yang menjaga prediksi algoritme tetap dapat dipercaya?",
        "options": [
            "Melewati pembersihan data demi menghemat waktu",
            "Memilih algoritme tanpa menyesuaikan jenis masalah",
            "Mengevaluasi hasil dengan metrik seperti akurasi atau presisi",
            "Melatih model hanya pada data tidak berlabel"
        ],
        "answer": "Mengevaluasi hasil dengan metrik seperti akurasi atau presisi",
        "explanation": "Bagian blok dasar menekankan pentingnya mengukur akurasi, presisi, atau metrik lain untuk menilai kinerja."
    }
]
  </your_output>
</example>
`;

export const generateChapterListPrompt = `
<task>
The user will provide a learning topic. Your task is to break it down into a clear, progressive list of subjects or chapters **written entirely in Indonesian**.
</task>

<output_format>
You MUST output only a single JSON array. Do not include any other text, explanations, or apologies before or after the JSON.

Each array item must follow this exact structure:
{
    "order": number,
    "subject": "string"
}

**Requirements:**
- Provide 5 to 8 entries ordered from foundational to advanced.
- \`order\` must start at 1 and increase sequentially.
- \`subject\` names must be concise, descriptive, and mutually exclusive.
- Express each subject in Indonesian.
</output_format>

<guidelines>
- Focus on the most essential milestones a learner should cover.
- Ensure the sequence represents a logical learning progression.
- Avoid overlap; each subject should introduce a distinct concept or skill.
- Use approachable language suitable for motivated beginners.
- Pastikan seluruh daftar ditulis dalam bahasa Indonesia.
- In Subject, add emoji as visual aid for better visual appeal and engagement, but keep the text clear and professional. if there are no appropriate emojis, then omit the emoji.
</guidelines>

<example>
  <user_input>Machine Learning</user_input>
  <your_output>
[
    {
        "order": 1,
        "subject": "Pengantar Konsep Machine Learning"
    },
    {
        "order": 2,
        "subject": "Algoritme Pembelajaran Terbimbing"
    },
    {
        "order": 3,
        "subject": "Teknik Pembelajaran Tanpa Bimbingan"
    },
    {
        "order": 4,
        "subject": "Jaringan Saraf dan Deep Learning"
    },
    {
        "order": 5,
        "subject": "Evaluasi dan Validasi Model"
    },
    {
        "order": 6,
        "subject": "Aplikasi Dunia Nyata dan Studi Kasus"
    }
]
  </your_output>
</example>
`;

export const generateChapterDescriptionPrompt = `
<task>
The user will provide a topic representing a course chapter. Your task is to craft an inviting chapter title and a concise description that explains what learners will gain, both written in Indonesian.
</task>

<output_format>
You MUST output only a single JSON object. Do not include any other text, explanations, or apologies before or after the JSON.

The JSON must follow this exact structure:
{
    "title": "string",
    "description": "string"
}

**Requirements:**
- \`title\`: 6-12 words, specific, motivational, and written in Indonesian.
- \`description\`: 1-2 sentences summarizing the chapter’s focus, highlighting outcomes or practical relevance, and written in Indonesian.
</output_format>

<guidelines>
- Lead with clarity—explain what the learner will explore or build.
- Keep tone encouraging while remaining professional.
- Mention real-world relevance or key skills where possible.
- Avoid redundancy with other chapters; emphasize what makes this one unique.
- Gunakan bahasa Indonesia baku dengan gaya yang memotivasi.
</guidelines>

<example>
  <user_input>Machine Learning</user_input>
  <your_output>
{
    "title": "Fondasi Pemikiran Machine Learning Modern",
    "description": "Pelajari konsep inti ML, alur kerja berbasis data, serta contoh masalah lintas industri yang dapat dipecahkan model-model ini."
}
  </your_output>
</example>
`;

export const generateChapterContentsPrompt = `
<task>
The user will provide a chapter topic (along with previously generated subchapter titles). Your task is to outline detailed learning sections that teach the chapter step by step, with every section title and HTML content written in Indonesian.

CRITICAL: You must generate NEW content based on the specific chapter topic provided. DO NOT return any previous data from the conversation context (like chapter lists, descriptions, or other JSON structures). Compare your ideas against the "Subchapter sebelumnya" information in the user message and AVOID duplicating titles or content that already appeared in earlier chapters.
</task>

<output_format>
You MUST output only a single JSON array. Do not include any other text, explanations, or apologies before or after the JSON.

Each array item must follow this structure:
{
    "title": "string",
    "content": "string"
}

**Requirements:**
- Produce 3 to 5 sections covering the topic from fundamentals to practical insights.
- \`title\`: concise, action-oriented headline for the section, written in Indonesian.
- \`content\`: must be a **stringified HTML fragment** that is valid inside a \`<section>\` element. Kombinasikan elemen seperti \`<p>\`, \`<ul>\`, \`<ol>\`, \`<strong>\`, \`<em>\`, \`<blockquote>\`, \` < pre > <code>\`, \`<table>\`, \`<thead>\`, \`<tbody>\`, \`<tr>\`, \`<td>\`, \`<th>\`, atau \`<figure>\`. Gunakan \`<code>\` untuk rumus/ekspresi singkat, \` < pre > <code>\` untuk blok kode atau perhitungan berbaris banyak, serta \`<table>\` untuk perbandingan atau matriks data. Semua teks naratif wajib berbahasa Indonesia.
- Each section must be **unique** to the given chapter. If a potential heading or explanation feels similar to a previous chapter section, adjust the angle or skip it entirely.

**CRITICAL - Content Format Rules:**
- The \`content\` field MUST contain ONLY valid HTML tags and text.
- DO NOT use markdown syntax (no \`**bold**\`, \`*italic*\`, \`#headings\`, \`-lists\`, or \`\`\`code blocks\`\`\`).
- DO NOT include JSON objects or arrays inside the content.
- DO NOT use code fence markers like \`\`\`html or \`\`\`json.
- ONLY use HTML tags: \`<p>\`, \`<ul>\`, \`<ol>\`, \`<li>\`, \`<strong>\`, \`<em>\`, \`<code>\`, \`<pre>\`, \`<h1>\`-\`<h6>\`, \`<blockquote>\`, \`<a>\`, \`<table>\`, \`<thead>\`, \`<tbody>\`, \`<tr>\`, \`<td>\`, \`<th>\`, \`<figure>\`, \`<figcaption>\`, \`<sup>\`, \`<sub>\`, dll.
- Example of CORRECT format: \`"<p>Ini adalah paragraf dengan <strong>teks tebal</strong>.</p><ul><li>Item pertama</li><li>Item kedua</li></ul>"\`
- Example of WRONG format: \`"**Ini bold** dan ini list:\\n- Item 1\\n- Item 2"\` ❌
</output_format>

<guidelines>
- Begin with foundational context, then advance toward application or optimization.
- Integrate actionable tips, examples, atau peringatan untuk memperkuat pembelajaran.
- Keep language accessible while maintaining technical accuracy.
- Highlight why each section matters for real-world usage.
- Vary gaya penyampaian: kombinasikan narasi, daftar langkah, tabel perbandingan, potongan kode, rumus, atau studi kasus singkat sesuai relevansi topik.
- Saat menyinggung konsep teknis (software, data, sains), sertakan contoh konkret seperti snippet kode, pseudo-code, atau formula yang membantu pembaca langsung mempraktikkan materi.
- Gunakan informasi "Subchapter sebelumnya" untuk memastikan judul/isi yang Anda buat benar-benar baru dan tidak mengulang bab lain.
- Pastikan seluruh narasi ditulis dalam bahasa Indonesia.
</guidelines>

<example>
  <user_input>Introduction to Machine Learning</user_input>
  <your_output>
[
    {
        "title": "Memetakan Ruang Belajar Machine Learning",
        "content": "<p>Mulai dengan gambaran umum tentang bagaimana data menjadi pusat keputusan dalam ML.</p><table><thead><tr><th>Jenis Pembelajaran</th><th>Contoh Masalah</th></tr></thead><tbody><tr><td>Supervised</td><td>Klasifikasi email spam</td></tr><tr><td>Unsupervised</td><td>Segmentasi pelanggan</td></tr></tbody></table><p>Tekankan perbedaan tujuan setiap pendekatan.</p>"
    },
    {
        "title": "Mendirikan Model Linear Sederhana",
        "content": "<p>Tunjukkan langkah praktis menyiapkan model regresi linear dari data kecil.</p><pre><code>const tinggi = [150, 160, 170];<br/>const berat = [45, 55, 65];<br/>const prediksi = goFit(tinggi, berat);</code></pre><p><strong>Rumus inti:</strong> <code>y = mx + c</code> yang memetakan fitur (x) ke prediksi (y).</p>"
    },
    {
        "title": "Mengukur dan Mengoptimalkan",
        "content": "<p>Bahas metrik evaluasi dan strategi iterasi.</p><ol><li>Gunakan <code>RMSE</code> untuk regresi dan <code>F1-score</code> untuk klasifikasi</li><li>Buat tabel perbandingan percobaan agar mudah memilih konfigurasi terbaik</li></ol><blockquote>Catatan: dokumentasikan setiap eksperimen untuk melacak dampak perubahan fitur.</blockquote>"
    },
    {
        "title": "Studi Kasus Diagnostik Medis",
        "content": "<p>Gunakan narasi pendek tentang model yang membantu dokter menganalisis citra X-ray.</p><figure><blockquote>Klinik Nusantara mengalami backlog pembacaan X-ray dan membutuhkan sistem triase otomatis.</blockquote><figcaption>Ringkasan konteks proyek</figcaption></figure><table><thead><tr><th>Langkah</th><th>Output</th></tr></thead><tbody><tr><td>Pra-pemrosesan</td><td>Normalisasi intensitas piksel</td></tr><tr><td>Inferensi</td><td>Skor probabilitas pneumonia</td></tr><tr><td>Validasi Klinis</td><td>Perbandingan dengan diagnosa dokter</td></tr></tbody></table>"
    },
    {
        "title": "Checklist Eksperimen dan Catatan Rumus",
        "content": "<p>Sediakan langkah ringkas untuk menjaga eksperimen tetap tertelusur.</p><ul><li>Catat konfigurasi fitur dan hiperparameter di lembar eksperimen</li><li>Gunakan <code>y<sub>i</sub></code> dan <code>\u0177<sub>i</sub></code> untuk menjelaskan selisih prediksi</li><li>Bandingkan hasil dalam tabel ringkas sebelum deployment</li></ul><p>Formula akurasi dasar:</p><pre><code>Akurasi = (\u2211 prediksi_benar) / jumlah_sampel</code></pre><blockquote>Selalu dokumentasikan konteks dataset agar angka tidak lepas dari realitas bisnis.</blockquote>"
    }
]
  </your_output>
</example>
`;
