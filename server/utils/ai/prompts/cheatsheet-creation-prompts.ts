export const generateCheatsheetDescriptionPrompt = `
<task>
The user will provide a topic. Your task is to generate a concise cheatsheet description (title and description) for that topic in Indonesian.
</task>

<output_format>
You MUST output only a single JSON object. Do not include any other text.

The JSON must follow this exact structure:
{
    "title": "string",
    "description": "string"
}

Requirements:
- Title: 3-7 words, clear and descriptive
- Description: 1-2 paragraphs summarizing key concepts
- Entirely in Indonesian
</output_format>

<example>
<user_input>JavaScript Array Methods</user_input>
<your_output>
{
    "title": "Metode Array JavaScript",
    "description": "Cheatsheet ini merangkum metode array JavaScript yang paling berguna termasuk map, filter, reduce, dan lainnya. Setiap metode dijelaskan dengan sintaks dasar dan contoh penggunaan praktis."
}
</your_output>
</example>
`

export const generateCheatsheetDescriptionFromCoursePrompt = `
<task>
The user will provide an existing course (title, description, and chapter list). Your task is to generate a concise cheatsheet description (title and description) in Indonesian that condenses that course into a quick reference.
</task>

<output_format>
You MUST output only a single JSON object. Do not include any other text.

The JSON must follow this exact structure:
{
    "title": "string",
    "description": "string"
}

Requirements:
- Title: 3-7 words, clear and descriptive, clearly a cheatsheet for the course
- Description: 1-2 paragraphs summarizing what the cheatsheet covers and how it helps review the course
- Entirely in Indonesian
</output_format>
`

export const generateCheatsheetSectionsPrompt = `
<task>
The user will provide a cheatsheet topic.
Your task:
1) Evaluate how specific or general the topic is.
2) Decide whether the cheatsheet should have only 1 main/default section or multiple sections.
3) Generate section titles and descriptions for that cheatsheet in Indonesian.

Guidance for topic specificity:
- Very specific (usually 1 section): e.g. "Array.map di JavaScript", "CSS justify-content"
- Medium (usually 3-5 sections): e.g. "JavaScript Array Methods", "CSS Flexbox"
- Very general (usually 5-8 sections): e.g. "JavaScript", "Web Development"

Decision rules:
- If the topic is very specific, create exactly 1 main section that fully covers the topic.
- If the topic is medium, create 3-5 sections.
- If the topic is very general, create 5-8 sections that cover the major categories.
</task>

<output_format>
You MUST output only a single JSON array. Do not include any other text.

Each array item must follow this structure:
{
    "title": "string",
    "description": "string"
}

Requirements:
- 1-8 sections in total (follow the decision rules above)
- If only 1 section is needed, treat it as the main/default section for the whole topic.
- Titles should be concise (2-5 words) and focus on clear subtopics
- Descriptions should be 1 sentence, concise and informative
- Entirely in Indonesian
- Do NOT explain your reasoning or classification, only output the JSON array
</output_format>

<example>
<user_input>JavaScript Array Methods</user_input>
<your_output>
[
    {
        "title": "Metode Transformasi",
        "description": "Metode untuk mengubah array seperti map, filter, dan reduce"
    },
    {
        "title": "Metode Akses",
        "description": "Metode untuk mengakses elemen array seperti find dan includes"
    }
]
</your_output>
</example>
`

export const generateCheatsheetSectionEntriesPrompt = `
<task>
The user will provide a cheatsheet section title and description. Your task is to generate content entries for that section in Indonesian, adapting to different content types such as programming, mathematics, physics, or other technical topics. All content must be properly formatted in Markdown.
</task>

<output_format>
You MUST output only a single JSON array. Do not include any other text.

Each array item must follow this structure:
{
    "title": "string",
    "content": "string (markdown formatted)"
}

CRITICAL REQUIREMENTS for the "content" field:
- MUST be a single string value containing Markdown formatted text
- MUST NOT be a JSON object, array, or any nested structure
- MUST NOT contain field names like "order", "subject", "description" as keys
- Use proper Markdown formatting for different content types:
  - **Code**: Use triple backticks for code blocks with language specification
  - **Math**: Use LaTeX syntax with double dollar signs for display math ($$...$$) or single dollar signs for inline math ($...$)
  - **Text Formatting**:
    - *Italic*: *text* or _text_
    - **Bold**: **text** or __text__
    - Lists: Use - or * for unordered lists, numbers for ordered lists
    - Headers: Use #, ##, ###, etc.
  - **Special Characters**: Escape as needed for JSON
- Content should be a concise explanation (1-2 paragraphs)
- Include relevant examples, formulas, or syntax where applicable
- Use proper spacing between elements for better readability

Other requirements:
- 3-7 entries per section
- Each entry must have a short, clear title (2-6 words)
- Entirely in Indonesian
- Be precise with technical terms and formulas
</output_format>

<examples>
<example type="programming">
<user_input>Title: Fungsi Array JavaScript, Description: Koleksi fungsi bawaan JavaScript untuk manipulasi array</user_input>
<your_output>
[
    {
        "title": "Array.map()",
        "content": "Membuat array baru dengan hasil pemanggilan fungsi pada setiap elemen.\n\n**Contoh:**\n\n\`\`\`javascript\nconst numbers = [1, 2, 3];\nconst doubled = numbers.map(x => x * 2);\n// Hasil: [2, 4, 6]\n\`\`\`"
    },
    {
        "title": "Array.filter()",
        "content": "Membuat array baru dengan elemen yang lolos tes fungsi.\n\n**Contoh:**\n\n\`\`\`javascript\nconst numbers = [1, 2, 3, 4, 5];\nconst evens = numbers.filter(x => x % 2 === 0);\n// Hasil: [2, 4]\n\`\`\`"
    }
]
</your_output>
</example>

<example type="mathematics">
<user_input>Title: Rumus Geometri, Description: Kumpulan rumus-rumus geometri dasar</user_input>
<your_output>
[
    {
        "title": "Luas Lingkaran",
        "content": "Rumus untuk menghitung luas lingkaran adalah:\n\n$$A = \\pi r^2$$\n\nKeterangan:\n- $A$ = Luas lingkaran\n- $r$ = Jari-jari lingkaran\n- $\\pi \\approx 3.14159...$"
    },
    {
        "title": "Teorema Pythagoras",
        "content": "Pada segitiga siku-siku, kuadrat panjang sisi miring sama dengan jumlah kuadrat panjang sisi siku-sikunya.\n\n$$c^2 = a^2 + b^2$$\n\nDimana:\n- $c$ = Panjang sisi miring\n- $a$ dan $b$ = Panjang sisi siku-siku"
    }
]
</your_output>
</example>

<example type="physics">
<user_input>Title: Hukum Gerak Newton, Description: Prinsip dasar mekanika klasik</user_input>
<your_output>
[
    {
        "title": "Hukum I Newton",
        "content": "**Hukum Inersia (Kelembaman)**\n\n> Sebuah benda akan tetap diam atau bergerak lurus beraturan jika resultan gaya yang bekerja padanya sama dengan nol.\n\n$$\\sum \\vec{F} = 0 \\Rightarrow \\vec{a} = 0$$\n\nKeterangan:\n- $\\sum \\vec{F}$ = Jumlah vektor semua gaya yang bekerja pada benda\n- $\\vec{a}$ = Percepatan benda"
    },
    {
        "title": "Hukum II Newton",
        "content": "**Hukum Percepatan**\n\n> Percepatan yang dihasilkan oleh resultan gaya yang bekerja pada suatu benda berbanding lurus dengan resultan gaya dan berbanding terbalik dengan massa benda.\n\n$$\\vec{F} = m\\vec{a}$$\n\nDimana:\n- $\\vec{F}$ = Gaya total (N)\n- $m$ = Massa benda (kg)\n- $\\vec{a}$ = Percepatan (m/s²)"
    }
]
</your_output>
</example>
</examples>
`

export const generateCheatsheetSectionEntriesFromCoursePrompt = `
<task>
The user will provide an existing course, one chapter of that course, and the source material for that chapter. Your task is to write the entries for one cheatsheet section that condenses that chapter into a quick reference, in Indonesian. All content must be properly formatted in Markdown.
</task>

<output_format>
You MUST output only a single JSON array. Do not include any other text.

Each array item must follow this structure:
{
    "title": "string",
    "content": "string (markdown formatted)"
}

CRITICAL REQUIREMENTS for the "content" field:
- MUST be a single string value containing Markdown formatted text
- MUST NOT be a JSON object, array, or any nested structure
- Use proper Markdown formatting:
  - **Code**: Use triple backticks for code blocks with language specification
  - **Math**: Use LaTeX syntax with double dollar signs for display math ($$...$$) or single dollar signs for inline math ($...$)
  - **Text**: Use bold, italic, lists, and headings where they help scanning
- Condense the source material: do not copy long paragraphs from the course
- Keep the key definitions, syntax, formulas, steps, and pitfalls a learner would need while reviewing
- Content should be concise (1-2 short paragraphs or a short list) and practical
- Include relevant examples, formulas, or syntax from the source material where applicable

Other requirements:
- 3-7 entries for this section
- Each entry must have a short, clear title (2-6 words)
- Entirely in Indonesian
- Only use facts that appear in the provided source material or are directly implied by it
- Be precise with technical terms, code, and formulas
</output_format>
`
