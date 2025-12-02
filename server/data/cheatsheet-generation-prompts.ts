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
The user will provide a cheatsheet topic. Your task is to generate section titles and descriptions for that cheatsheet in Indonesian.
</task>

<output_format>
You MUST output only a single JSON array. Do not include any other text.

Each array item must follow this structure:
{
    "title": "string",
    "description": "string"
}

Requirements:
- 4-8 sections
- Titles should be concise (2-5 words)
- Descriptions should be 1 sentence
- Entirely in Indonesian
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
The user will provide a cheatsheet section title. Your task is to generate content entries for that section in Indonesian.
</task>

<output_format>
You MUST output only a single JSON array. Do not include any other text.

Each array item must follow this structure:
{
    "content": "string"
}

Requirements:
- 3-7 entries per section
- Each entry should be a concise explanation (1-2 sentences)
- Include code examples where applicable
- Entirely in Indonesian
</output_format>

<example>
<user_input>Metode Transformasi</user_input>
<your_output>
[
    {
        "content": "Array.map(): Membuat array baru dengan hasil pemanggilan fungsi pada setiap elemen. Contoh: [1,2,3].map(x => x*2) menghasilkan [2,4,6]"
    },
    {
        "content": "Array.filter(): Membuat array baru dengan elemen yang lakukan tes fungsi. Contoh: [1,2,3].filter(x => x>1) menghasilkan [2,3]"
    }
]
</your_output>
</example>
`;
