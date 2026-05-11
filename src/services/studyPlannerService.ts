import { GoogleGenAI, Type } from "@google/genai";

export interface Task {
  title: string;
  details: string;
  minutes: number;
}

export interface DailySchedule {
  date: string;
  hours_required: number;
  tasks: Task[];
}

export interface StudyPlan {
  plan_metadata: {
    generated_on: string;
    document_name: string;
  };
  daily_schedule: DailySchedule[];
}

export async function generateStudyPlan(
  fileBase64: string,
  fileName: string,
  mimeType: string,
  dailyCapacityHours: number,
  examDate: string,
  currentDate: string
): Promise<StudyPlan> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Gemini API key is missing. Please configure it in the Secrets panel.');
  }

  if (mimeType !== 'application/pdf') {
    throw new Error('Unsupported file type. Only PDF uploads are supported at this time.');
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    You are an expert Study Planner. analyze the provided syllabus and create a detailed study plan.
    
    ENVIRONMENT CONTEXT:
    - Current Date: ${currentDate}
    - Exam Date: ${examDate}
    - Daily Study Capacity: ${dailyCapacityHours} hours
    
    TASK:
    1. Parse the syllabus: Extract topics, modules, or learning objectives.
    2. Assess priority: Identify core topics that require more time.
    3. Calculate timeline: Distribute all topics between ${currentDate} and ${examDate}.
    4. Constrain: Ensure total minutes per day does not exceed ${dailyCapacityHours * 60} minutes.
    5. Include a "Pre-Exam Simulation" day 24 hours before the exam (${examDate}).
    6. If the document lacks specific dates, follow the logical progression of topics.
    
    OUTPUT:
    Return a structured JSON study plan following the provided schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType,
                data: fileBase64,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            plan_metadata: {
              type: Type.OBJECT,
              properties: {
                generated_on: { type: Type.STRING },
                document_name: { type: Type.STRING },
              },
              required: ["generated_on", "document_name"],
            },
            daily_schedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  hours_required: { type: Type.NUMBER },
                  tasks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        details: { type: Type.STRING },
                        minutes: { type: Type.NUMBER },
                      },
                      required: ["title", "details", "minutes"],
                    },
                  },
                },
                required: ["date", "hours_required", "tasks"],
              },
            },
          },
          required: ["plan_metadata", "daily_schedule"],
        },
      },
    });

    const resultText = response.text || "{}";
    return JSON.parse(resultText);
  } catch (error) {
    console.error("Error generating study plan:", error);
    throw error;
  }
}
