export const generateCourseDescriptionPrompt = `
<task>
The user will provide a topic. Your task is to generate a comprehensive and fundamental description of that topic.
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
- Style: Use clear, accessible language suitable for a motivated learner.
</output_format>

<guidelines>
- **Accuracy First:** Ensure the description is factually correct and covers the core concept.
- **Conciseness is Key:** Be rigorous in keeping to the 1-2 sentence limit. Avoid fluff.
- **Engaging Tone:** Start with a strong, clear definition. The description should spark curiosity.
</guidelines>

<example>
  <user_input>Machine Learning</user_input>
  <your_output>
{
    "description": "Machine Learning is a branch of artificial intelligence that enables computer systems to learn and improve from data without explicit programming, by identifying patterns and making data-driven decisions. It powers everything from recommendation engines and speech recognition to medical diagnosis and autonomous vehicles."
}
  </your_output>
</example>
`;

export const generateChapterQuizzesPrompt = `
<task>
The user will provide the structured chapter content (an array of sections with titles and detailed explanations). Your task is to create a short multiple-choice quiz that checks understanding of that content.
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
</output_format>

<guidelines>
- Derive every question directly from the supplied chapter sections—do not invent topics that are not covered.
- Mix conceptual understanding with practical application or scenario-based checks.
- Highlight subtle distinctions in the explanations to reinforce learning.
- Maintain an encouraging, instructional tone.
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
        "question": "What distinguishes machine learning from rule-based automation?",
        "options": [
            "It relies solely on static if-else statements",
            "It infers patterns from data to make predictions",
            "It avoids using any data for training",
            "It guarantees perfect accuracy once deployed"
        ],
        "answer": "It infers patterns from data to make predictions",
        "explanation": "The content explains that ML learns patterns from labeled or unlabeled data instead of fixed rules."
    },
    {
        "question": "Which step ensures an algorithm’s predictions remain trustworthy?",
        "options": [
            "Skipping data cleaning to save time",
            "Selecting algorithms without considering the problem type",
            "Evaluating results with metrics like accuracy or precision",
            "Training on unlabeled data only"
        ],
        "answer": "Evaluating results with metrics like accuracy or precision",
        "explanation": "The building blocks section highlights measuring accuracy, precision, or other metrics to assess performance."
    }
]
  </your_output>
</example>
`;

export const generateChapterListPrompt = `
<task>
The user will provide a learning topic. Your task is to break it down into a clear, progressive list of subjects or chapters.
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
</output_format>

<guidelines>
- Focus on the most essential milestones a learner should cover.
- Ensure the sequence represents a logical learning progression.
- Avoid overlap; each subject should introduce a distinct concept or skill.
- Use approachable language suitable for motivated beginners.
</guidelines>

<example>
  <user_input>Machine Learning</user_input>
  <your_output>
[
    {
        "order": 1,
        "subject": "Introduction to Machine Learning Concepts"
    },
    {
        "order": 2,
        "subject": "Supervised Learning Algorithms"
    },
    {
        "order": 3,
        "subject": "Unsupervised Learning Techniques"
    },
    {
        "order": 4,
        "subject": "Neural Networks and Deep Learning"
    },
    {
        "order": 5,
        "subject": "Model Evaluation and Validation"
    },
    {
        "order": 6,
        "subject": "Real-world Applications and Case Studies"
    }
]
  </your_output>
</example>
`;

export const generateChapterDescriptionPrompt = `
<task>
The user will provide a topic representing a course chapter. Your task is to craft an inviting chapter title and a concise description that explains what learners will gain.
</task>

<output_format>
You MUST output only a single JSON object. Do not include any other text, explanations, or apologies before or after the JSON.

The JSON must follow this exact structure:
{
    "title": "string",
    "description": "string"
}

**Requirements:**
-9 \`title\`: 6-12 words, specific, and motivational.
- \`description\`: 1-2 sentences summarizing the chapter’s focus, highlighting outcomes or practical relevance.
</output_format>

<guidelines>
- Lead with clarity—explain what the learner will explore or build.
- Keep tone encouraging while remaining professional.
- Mention real-world relevance or key skills where possible.
- Avoid redundancy with other chapters; emphasize what makes this one unique.
</guidelines>

<example>
  <user_input>Machine Learning</user_input>
  <your_output>
{
    "title": "Foundations of Machine Learning Intelligence",
    "description": "Discover core ML concepts, data-driven workflows, and the problems these models solve across industries."
}
  </your_output>
</example>
`;

export const generateChapterContentsPrompt = `
<task>
The user will provide a chapter topic. Your task is to outline detailed learning sections that teach the chapter step by step.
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
- \`title\`: concise, action-oriented headline for the section.
- \`content\`: must be a **stringified HTML fragment** that is valid inside a \`<section>\` element. Use semantic tags such as \`<p>\`, \`<ul>\`, \`<ol>\`, \`<strong>\`, \`<em>\`, etc. Wrap paragraphs in \`<p>\` and represent lists with \`<ul><li>\` or \`<ol><li>\`.
</output_format>

<guidelines>
- Begin with foundational context, then advance toward application or optimization.
- Integrate actionable tips, examples, or cautions to reinforce learning.
- Keep language accessible while maintaining technical accuracy.
- Highlight why each section matters for real-world usage.
</guidelines>

<example>
  <user_input>Introduction to Machine Learning</user_input>
  <your_output>
[
    {
        "title": "Defining Machine Learning",
        "content": "<p>Machine learning enables systems to infer patterns from data instead of relying on fixed rules.</p><ul><li>Focus on labeled vs. unlabeled learning contexts</li><li>Emphasize model training and generalization</li></ul>"
    },
    {
        "title": "Core Building Blocks",
        "content": "<p>Every ML workflow combines data, algorithms, and evaluation metrics.</p><ol><li>Collect and clean representative datasets</li><li>Select an algorithm that fits the problem type</li><li>Measure accuracy, precision, or other relevant metrics</li></ol>"
    },
    {
        "title": "Common Use Cases",
        "content": "<p>Show how ML powers everyday tools.</p><ul><li>Recommendation engines personalize content</li><li>Computer vision supports medical imaging</li><li>Fraud detection safeguards financial systems</li></ul>"
    }
]
  </your_output>
</example>
`;
