import { GoogleGenAI } from '@google/genai';

// Lazily initialized client — reads env vars at call time so dotenvx has time to inject them.
let aiClient = null;

const MODEL_NAME = 'gemini-1.5-flash';

// Intercept global fetch to support new AQ. authentication tokens automatically
const originalFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (init && init.headers) {
    const headers = new Headers(init.headers);
    const apiKey = headers.get('x-goog-api-key');
    if (apiKey && apiKey.startsWith('AQ.')) {
      headers.delete('x-goog-api-key');
      headers.set('Authorization', `Bearer ${apiKey}`);
      init.headers = headers;
    }
  }
  return originalFetch(url, init);
};

/**
 * Gets the active AI client or initializes it from environment
 * @returns {GoogleGenAI} client instance
 */
const getClient = () => {
  if (aiClient) return aiClient;
  const envKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!envKey) {
    throw new Error('Gemini API key is missing. Please add GEMINI_API_KEY to your backend/.env file.');
  }
  aiClient = new GoogleGenAI({ apiKey: envKey });
  return aiClient;
};

/**
 * Generates a clean, comprehensive summary of a document
 * @param {string} text - The extracted text of the document
 * @returns {Promise<string>} Summary in markdown format
 */
export const generateSummary = async (text) => {
  try {
    const cleanText = (typeof text === 'string' ? text : String(text || '')).trim();
    if (!cleanText) {
      throw new Error('Input text content is empty or invalid.');
    }
    const ai = getClient();
    const prompt = `
You are an expert academic tutor. Please write a comprehensive, beautifully structured summary of the following document content. 
Use clean markdown with headings, bullet points, and bold text for key terms. Highlight the core concepts, main arguments, and key takeaways.
Make sure the summary is easy to read and understand.

Here is the document content:
---
${cleanText.substring(0, 100000)} // Truncate text if it is exceptionally large to fit context window safely
---
`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error('Error in geminiService.generateSummary:', error);
    throw new Error(`Failed to generate summary: ${error.message}`);
  }
};

/**
 * Generates flashcards from document text
 * @param {string} text - The extracted text of the document
 * @returns {Promise<Array<{question: string, answer: string, difficulty: string}>>} Array of flashcards
 */
export const generateFlashcards = async (text) => {
  try {
    const cleanText = (typeof text === 'string' ? text : String(text || '')).trim();
    if (!cleanText) {
      throw new Error('Input text content is empty or invalid.');
    }
    const ai = getClient();
    const prompt = `
Generate a list of exactly 10 high-yield flashcards (question and answer pairs) to help a student study the key concepts in the document text provided.
Make the questions clear and specific, and the answers concise but informative. Assort the difficulties ('easy', 'medium', 'hard') based on the complexity of the question.

Here is the document content:
---
${cleanText.substring(0, 80000)}
---
`;

    const responseSchema = {
      type: "OBJECT",
      properties: {
        cards: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              question: { type: "STRING" },
              answer: { type: "STRING" },
              difficulty: { type: "STRING", enum: ["easy", "medium", "hard"] }
            },
            required: ["question", "answer", "difficulty"]
          }
        }
      },
      required: ["cards"]
    };

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    const parsedData = JSON.parse(response.text);
    return parsedData.cards || [];
  } catch (error) {
    console.error('Error in geminiService.generateFlashcards:', error);
    throw new Error(`Failed to generate flashcards: ${error.message}`);
  }
};

/**
 * Generates a multiple-choice quiz from document text
 * @param {string} text - The extracted text of the document
 * @param {number} numQuestions - Number of questions to generate (default 10)
 * @returns {Promise<{title: string, questions: Array}>} Generated quiz object
 */
export const generateQuizObj = async (text, numQuestions = 10) => {
  try {
    const cleanText = (typeof text === 'string' ? text : String(text || '')).trim();
    if (!cleanText) {
      throw new Error('Input text content is empty or invalid.');
    }
    const ai = getClient();
    const prompt = `
Generate a multiple-choice quiz based on the document text provided.
It must contain exactly ${numQuestions} questions.
For each question:
1. Provide a clear, educational multiple-choice question.
2. Provide exactly 4 options.
3. Define the correct answer (it must match one of the 4 options exactly).
4. Provide a detailed explanation explaining why the correct answer is correct and why the others are wrong.
5. Set the difficulty level ('easy', 'medium', 'hard').

Here is the document content:
---
${cleanText.substring(0, 80000)}
---
`;

    const responseSchema = {
      type: "OBJECT",
      properties: {
        title: { type: "STRING" },
        questions: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              question: { type: "STRING" },
              options: {
                type: "ARRAY",
                items: { type: "STRING" }
              },
              correctAnswer: { type: "STRING" },
              explanation: { type: "STRING" },
              difficulty: { type: "STRING", enum: ["easy", "medium", "hard"] }
            },
            required: ["question", "options", "correctAnswer", "explanation", "difficulty"]
          }
        }
      },
      required: ["title", "questions"]
    };

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error('Error in geminiService.generateQuiz:', error);
    throw new Error(`Failed to generate quiz: ${error.message}`);
  }
};

/**
 * Interacts with Gemini based on document content and message history
 * @param {Array<{role: string, content: string}>} history - Past chat messages
 * @param {string} documentText - The text content of the PDF document
 * @param {string} newMessage - The new question or message from the user
 * @returns {Promise<string>} Gemini chatbot response
 */
export const chatWithDocument = async (history, documentText, newMessage) => {
  try {
    const cleanDocText = (typeof documentText === 'string' ? documentText : String(documentText || '')).trim();
    if (!cleanDocText) {
      throw new Error('Document text content is empty or invalid.');
    }
    const ai = getClient();
    
    // Construct systems instructions to inject document context
    const systemInstruction = `You are an AI Learning Assistant designed to tutor the user on the provided document.
Use the document contents below to answer all the user's questions. 
If the user asks questions that cannot be answered using the document, try to help using your general knowledge but clearly state that the answer is not in the document.
Keep your answers educational, highly engaging, clean, and write in easy-to-read markdown.

Document Content:
---
${cleanDocText.substring(0, 80000)}
---
`;

    // Map the database history message roles to what Gemini expects.
    // Gemini expects 'user' and 'model' roles. In our DB, we store 'user' and 'assistant'.
    const formattedContents = history.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    // Add the new message
    formattedContents.push({
      role: 'user',
      parts: [{ text: newMessage }]
    });

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: formattedContents,
      config: {
        systemInstruction: systemInstruction
      }
    });

    return response.text;
  } catch (error) {
    console.error('Error in geminiService.chatWithDocument:', error);
    throw new Error(`Chat assistant failed: ${error.message}`);
  }
};
