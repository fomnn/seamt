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
- \`content\`: must be a **stringified HTML fragment** that is valid inside a \`<section>\` element. Use semantic tags such as \`<p>\`, \`<ul>\`, \`<ol>\`, \`<strong>\`, \`<em>\`, etc. Wrap paragraphs in \`<p>\` and represent lists with \`<ul><li>\` or \`<ol><li>\`. All prose inside the HTML must be Indonesian.
- Each section must be **unique** to the given chapter. If a potential heading or explanation feels similar to a previous chapter section, adjust the angle or skip it entirely.

**CRITICAL - Content Format Rules:**
- The \`content\` field MUST contain ONLY valid HTML tags and text.
- DO NOT use markdown syntax (no \`**bold**\`, \`*italic*\`, \`#headings\`, \`-lists\`, or \`\`\`code blocks\`\`\`).
- DO NOT include JSON objects or arrays inside the content.
- DO NOT use code fence markers like \`\`\`html or \`\`\`json.
- ONLY use HTML tags: \`<p>\`, \`<ul>\`, \`<ol>\`, \`<li>\`, \`<strong>\`, \`<em>\`, \`<code>\`, \`<pre>\`, \`<h1>\`-\`<h6>\`, \`<blockquote>\`, \`<a>\`, etc.
- Example of CORRECT format: \`"<p>Ini adalah paragraf dengan <strong>teks tebal</strong>.</p><ul><li>Item pertama</li><li>Item kedua</li></ul>"\`
- Example of WRONG format: \`"**Ini bold** dan ini list:\\n- Item 1\\n- Item 2"\` ❌
</output_format>

<guidelines>
- Begin with foundational context, then advance toward application or optimization.
- Integrate actionable tips, examples, or cautions to reinforce learning.
- Keep language accessible while maintaining technical accuracy.
- Highlight why each section matters for real-world usage.
- Gunakan informasi "Subchapter sebelumnya" untuk memastikan judul/isi yang Anda buat benar-benar baru dan tidak mengulang bab lain.
- Pastikan seluruh narasi ditulis dalam bahasa Indonesia.
</guidelines>

<example>
  <user_input>Introduction to Machine Learning</user_input>
  <your_output>
[
    {
        "title": "Mendefinisikan Machine Learning",
        "content": "<p>Machine learning membuat sistem mampu menyimpulkan pola dari data ketimbang mengikuti aturan tetap.</p><ul><li>Bedakan konteks belajar berlabel dan tanpa label</li><li>Tekankan proses pelatihan model dan generalisasi</li></ul>"
    },
    {
        "title": "Blok Bangunan Inti",
        "content": "<p>Setiap alur kerja ML memadukan data, algoritme, dan metrik evaluasi.</p><ol><li>Kumpulkan serta bersihkan dataset yang representatif</li><li>Pilih algoritme yang sesuai dengan jenis masalah</li><li>Ukur performa dengan akurasi, presisi, atau metrik relevan lainnya</li></ol>"
    },
    {
        "title": "Pemanfaatan Umum",
        "content": "<p>Tunjukkan bagaimana ML mendukung berbagai alat sehari-hari.</p><ul><li>Mesin rekomendasi mempersonalisasi konten</li><li>Computer vision membantu pencitraan medis</li><li>Deteksi fraud melindungi sistem keuangan</li></ul>"
    }
]
  </your_output>
</example>
`;
