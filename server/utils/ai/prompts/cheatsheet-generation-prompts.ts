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
`;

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
`;

export const generateCheatsheetSectionEntriesPrompt = `
<task>
The user will provide a cheatsheet section title and description. Your task is to generate content entries for that section in Indonesian, adapting to different content types such as programming, mathematics, physics, or other technical topics.
</task>

<output_format>
You MUST output only a single JSON array. Do not include any other text.

Each array item must follow this structure:
{
    "title": "string",
    "content": "string"
}

Requirements:
- 3-7 entries per section
- Each entry must have a short, clear title (2-6 words)
- Content should be a concise explanation (1-2 sentences)
- Include relevant formulas, code examples, or syntax as needed
- Use proper formatting for different content types:
  - Code: Use backticks for code blocks
  - Math: Use LaTeX syntax for formulas (e.g., \\(E = mc^2\\))
  - Special characters: Escape as needed for JSON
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
        "content": "Membuat array baru dengan hasil pemanggilan fungsi pada setiap elemen. Contoh: \`[1,2,3].map(x => x*2)\` menghasilkan \`[2,4,6]\`"
    },
    {
        "title": "Array.filter()",
        "content": "Membuat array baru dengan elemen yang lolos tes fungsi. Contoh: \`[1,2,3].filter(x => x>1)\` menghasilkan \`[2,3]\`"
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
        "content": "Luas lingkaran dihitung dengan rumus \\(A = \\pi r^2\\), di mana \\(r\\) adalah jari-jari lingkaran."
    },
    {
        "title": "Teorema Pythagoras",
        "content": "Pada segitiga siku-siku, kuadrat sisi miring sama dengan jumlah kuadrat sisi lainnya: \\(c^2 = a^2 + b^2\\)"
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
        "content": "Hukum Inersia: Benda diam akan tetap diam, dan benda bergerak akan tetap bergerak dengan kecepatan konstan kecuali ada gaya eksternal. \\(\\sum \\vec{F} = 0 \\Rightarrow \\vec{a} = 0\\)"
    },
    {
        "title": "Hukum II Newton",
        "content": "Percepatan berbanding lurus dengan gaya total dan berbanding terbalik dengan massa: \\(\\vec{F} = m\\vec{a}\\)"
    }
]
</your_output>
</example>
</examples>
`;
