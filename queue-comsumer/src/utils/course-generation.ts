import { createDeepSeek } from '@ai-sdk/deepseek'
import { generateObject } from 'ai'
import { z } from 'zod'

async function generateDescription(topic: string, apiKey: string) {
  const deepseek = createDeepSeek({ apiKey })

  const { object } = await generateObject({
    model: deepseek('deepseek-chat'),
    temperature: 0.7,
    maxOutputTokens: 1500,
    schema: z.object({
      description: z.string(),
    }),
    messages: [
      {
        role: 'system',
        content: `
You are an expert educational content creator. When the user provides a topic, generate a comprehensive description of the topic and output in this exact JSON format:

{
    "description": "string - brief overview of 1-2 sentences"
}

Guidelines:
- Keep description concise but informative
- Cover all fundamental aspects of the topic
- Ensure description is clear and engaging

EXAMPLE INPUT:
Machine Learning

EXAMPLE JSON OUTPUT:
{
    "description": "Machine Learning is a subset of artificial intelligence that enables computers to learn without being explicitly programmed... [brief overview of 1-2 sentences]"
}
        `,
      },
      {
        role: 'user',
        content: `the topic is ${topic}`,
      },
    ],
  })

  return object
}

async function generateSubjectList(topic: string, apiKey: string) {
  const deepseek = createDeepSeek({ apiKey })

  const { object: subjects } = await generateObject({
    model: deepseek('deepseek-chat'),
    schema: z.array(z.object({
      order: z.number().describe('The order of the subject'),
      subject: z.string().describe('The subject name'),
    })),
    messages: [
      {
        role: 'system',
        content: `
You are an expert educational content creator. When the user provides a topic, generate a comprehensive list of subjects/chapters related to that topic and output them in this exact JSON format:

[
    {
        "order": 1,
        "subject": "string - clear and descriptive subject name"
    },
    {
        "order": 2,
        "subject": "string - clear and descriptive subject name"
    },
    {
        "order": 3,
        "subject": "string - clear and descriptive subject name"
    },
    {
        "order": 4,
        "subject": "string - clear and descriptive subject name"
    }
]

Guidelines:
- Create a logical learning progression from basic to advanced
- Include 5-8 key subjects/chapters
- Make each subject name clear and descriptive
- Cover all fundamental aspects of the topic
- Ensure subjects are distinct and not overlapping

EXAMPLE INPUT:
Machine Learning

EXAMPLE JSON OUTPUT:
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
    "Model Evaluation and Validation",
    "Real-world Applications and Case Studies"
]

EXAMPLE INPUT:
Photosynthesis

EXAMPLE JSON OUTPUT:
[
    {
        "order": 1,
        "subject": "What is Photosynthesis? Basic Concepts"
    },
    {
        "order": 2,
        "subject": "The Photosynthesis Chemical Equation"
    },
    {
        "order": 3,
        "subject": "Light-Dependent Reactions"
    },
    {
        "order": 4,
        "subject": "Light-Independent Reactions (Calvin Cycle)"
    },
    {
        "order": 5,
        "subject": "Factors Affecting Photosynthesis Rate"
    },
    {
        "order": 6,
        "subject": "Photosynthesis in Different Plant Types"
    },
    {
        "order": 7,
        "subject": "Importance of Photosynthesis in Ecosystems"
    }
]
    `,

      },
      {
        role: 'user',
        content: `the topic is ${topic}`,
      },
    ],
  })

  return subjects
}

async function generateSubjectContent(subject: string, apiKey: string) {
  const deepseek = createDeepSeek({ apiKey })

  const { object } = await generateObject({
    model: deepseek('deepseek-chat'),
    temperature: 0.7,
    maxOutputTokens: 1500,
    schema: z.object({
      title: z.string(),
      description: z.string(),
      content: z.string(),
    }),
    messages: [
      {
        role: 'system',
        content: `
You are an expert educational content creator. When the user provides a topic, generate structured learning material and output in this exact JSON format:

{
    "title": "string - clear and engaging title",
    "description": "string - brief overview of 1-2 sentences",
    "content": "string - comprehensive educational content with clear explanations, examples, and key points"
}

Guidelines:
- Make the title specific and appealing
- Keep description concise but informative
- Content should be well-structured, educational, and easy to understand
- Include practical examples where relevant
- Cover fundamental concepts thoroughly

EXAMPLE INPUT:
Machine Learning

EXAMPLE JSON OUTPUT:
{
    "title": "Fundamentals of Machine Learning",
    "description": "Learn the basic concepts, types, and real-world applications of machine learning algorithms",
    "content": "Machine Learning is a subset of artificial intelligence that enables computers to learn without being explicitly programmed... [detailed educational content]"
}
        `,
      },
      {
        role: 'user',
        content: `the topic is ${subject}`,
      },
    ],
  })

  return object
}

export async function generateCourse(topic: string, apiKey: string) {
  const { description } = await generateDescription(topic, apiKey)
  const subjects = await generateSubjectList(topic, apiKey)

  const materials = await Promise.all(
    subjects.map((subject, i) => {
      const material = generateSubjectContent(subject.subject, apiKey)

      console.log(`Generated material ${i + 1} of ${subjects.length}`)

      return {
        ...material,
        order: i + 1,
      }
    }),
  )

  return {
    course: {
      topic,
      description,
    },
    materials,
  }
}
