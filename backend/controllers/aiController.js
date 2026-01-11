import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn('⚠️  GEMINI_API_KEY not set. AI features will not work.');
}

const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;
const model = genAI ? genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' }) : null;

export async function callGeminiAPI(task, text, portfolio = null) {
  if (!GEMINI_API_KEY || !model) {
    return {
      ok: false,
      text: '',
      layout: null,
      notes: [],
      needs_input: [],
      error: 'GEMINI_API_KEY not set. Please set it in your .env file.'
    };
  }

  try {
    const prompts = {
      headline: `Rewrite this professional headline to be concise (MAX 12 words, MAX 100 characters), impactful, and ATS-friendly.

Original: ${text}

CRITICAL RULES:
- Do NOT invent job titles, companies, or achievements
- STRICT LIMIT: Maximum 12 words AND maximum 100 characters total
- Count words and characters before returning
- Use professional keywords
- If information is missing, note it in needs_input
- If original is too long, summarize it to fit the limit

Return JSON:
{
    "text": "<improved headline - MAX 12 words, MAX 100 chars>",
    "notes": ["note1"],
    "needs_input": ["question if needed"]
}`,

      about: `Rewrite this professional summary to be concise (60-110 words, MAX 600 characters), ATS-friendly, and keyword-rich.

Original: ${text}

CRITICAL RULES:
- Do NOT invent facts, companies, metrics, or achievements
- STRICT LIMIT: 60-110 words AND maximum 600 characters total
- Count words and characters before returning
- Use professional language with strong action verbs
- Make it keyword-rich but natural
- If information is missing, note it in needs_input
- If original is too long, condense it to fit the limit

Return JSON:
{
    "text": "<improved summary - 60-110 words, MAX 600 chars>",
    "notes": ["note1"],
    "needs_input": ["question if needed"]
}`,

      bullet: `Rewrite this single bullet point to be action-oriented with impact, but DO NOT invent metrics or numbers.

Original: ${text}

CRITICAL RULES:
- Start with a strong action verb
- Show impact/result if mentioned in original, but DO NOT add fake numbers
- Keep it concise (1 line, max 25 words)
- If the original lacks impact, note it in needs_input instead of inventing

Return JSON:
{
    "text": "<improved bullet>",
    "notes": ["note1"],
    "needs_input": ["question if needed"]
}`,

      project: `Improve this project description for clarity and tech stack visibility (40-90 words).

Original: ${text}

CRITICAL RULES:
- Do NOT invent technologies, features, or metrics
- Clarify what the project does
- Highlight tech stack if mentioned
- Keep description 40-90 words
- If tech stack is missing, note it in needs_input

Return JSON:
{
    "text": "<improved description>",
    "notes": ["note1"],
    "needs_input": ["question if needed"]
}`,

      'github-import': `You are a resume editor. Extract project information from the following README.md content.

README Content:
${text.substring(0, 8000)} ${text.length > 8000 ? '...(truncated)' : ''}

CRITICAL RULES:
- Extract the project TITLE (name) - usually in the first heading or repository name
- Extract a concise DESCRIPTION (2-3 sentences, max 200 words) that explains what the project does
- Extract the TECH STACK (technologies, frameworks, libraries used) as an array
- Do NOT invent information that is not in the README
- If information is missing, use empty string for title/description and empty array for stack
- Return ONLY valid JSON, no markdown formatting

Return JSON format:
{
    "title": "<project title or name>",
    "description": "<concise 2-3 sentence description>",
    "stack": ["Technology1", "Technology2", "Technology3"]
}`,
      
      layout: `Analyze this portfolio and suggest optimal section ordering and variants.

Portfolio data:
${JSON.stringify(portfolio || {}, null, 2)}

CRITICAL RULES:
- For freshers (little/no experience): Projects before Experience
- For experienced (3+ years): Experience before Projects
- Always keep Summary and Skills near top
- Return optimized layout structure

Return JSON:
{
    "sectionOrder": ["summary", "skills", "experience", "projects", "education", "links"],
    "variants": {
        "projects": "cards",
        "experience": "timeline"
    },
    "notes": ["reasoning"],
    "needs_input": []
}`
    };

    const promptText = prompts[task] || prompts.about;

    const generationConfig = {
      temperature: 0.7,
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 2048,
      responseMimeType: 'application/json'
    };

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: promptText }] }],
      generationConfig
    });

    const response = await result.response;
    let responseText = '';
    
    // Get response text - handle different response formats
    try {
      responseText = response.text();
    } catch (e) {
      // Try alternative method
      if (response.candidates && response.candidates[0] && response.candidates[0].content) {
        responseText = response.candidates[0].content.parts[0].text;
      } else {
        throw new Error('Unable to extract response text from AI');
      }
    }

    // Clean response text - remove markdown code blocks if present
    responseText = responseText
      .replace(/```json\s*/g, '')
      .replace(/```\s*/g, '')
      .replace(/^json\s*/i, '')
      .trim();

    // Parse JSON response
    let parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch (e) {
      // Try to extract JSON from text if wrapped in other text
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[0]);
        } catch (e2) {
          // Try to fix common JSON issues
          let cleanedJson = jsonMatch[0]
            .replace(/,\s*}/g, '}')  // Remove trailing commas
            .replace(/,\s*]/g, ']')  // Remove trailing commas in arrays
            .replace(/'/g, '"')      // Replace single quotes with double quotes
            .replace(/(\w+):/g, '"$1":'); // Quote unquoted keys
          
          try {
            parsed = JSON.parse(cleanedJson);
          } catch (e3) {
            console.error('JSON Parse Error:', e3);
            console.error('Response text:', responseText);
            // Try one more time with more aggressive cleaning
            try {
              // Remove any text before first { and after last }
              const firstBrace = cleanedJson.indexOf('{');
              const lastBrace = cleanedJson.lastIndexOf('}');
              if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
                const extracted = cleanedJson.substring(firstBrace, lastBrace + 1);
                parsed = JSON.parse(extracted);
              } else {
                throw e3;
              }
            } catch (e4) {
              // Return a fallback response instead of throwing
              return {
                ok: false,
                text: text, // Return original text
                layout: null,
                notes: [],
                needs_input: [],
                error: 'AI returned invalid JSON format. Please try again.'
              };
            }
          }
        }
      } else {
        // Try to find JSON even if not wrapped properly
        // Look for any JSON-like structure
        const jsonLikeMatch = responseText.match(/\{[^{}]*"text"[^{}]*\}/);
        if (jsonLikeMatch) {
          try {
            parsed = JSON.parse(jsonLikeMatch[0]);
          } catch (e2) {
            // If still fails, return error with original text
            return {
              ok: false,
              text: text,
              layout: null,
              notes: [],
              needs_input: [],
              error: 'AI response format error. Please try again.'
            };
          }
        } else {
          // Last resort: try to extract just the text field if it's plain text
          const textMatch = responseText.match(/"text"\s*:\s*"([^"]+)"/);
          if (textMatch && textMatch[1]) {
            parsed = {
              text: textMatch[1],
              notes: [],
              needs_input: []
            };
          } else {
            // Return a fallback response instead of throwing
            return {
              ok: false,
              text: text, // Return original text
              layout: null,
              notes: [],
              needs_input: [],
              error: 'AI response format error. Please try again.'
            };
          }
        }
      }
    }

    // Clean and process the text
    let improvedText = parsed.text || '';
    
    // Remove unwanted prefixes
    improvedText = improvedText
      .replace(/^Replaced\s*/i, '')
      .replace(/^Note:\s*/i, '')
      .replace(/^Notes:\s*/i, '')
      .trim();

    // Handle malformed JSON in text
    if (improvedText.startsWith('{') || improvedText.startsWith('[')) {
      try {
        const tempParsed = JSON.parse(improvedText);
        if (typeof tempParsed === 'object' && tempParsed.text) {
          improvedText = tempParsed.text.trim();
        }
      } catch (e) {
        // Ignore parsing errors
      }
    }

    // Enforce limits based on task type
    if (task === 'headline') {
      if (improvedText.length > 100) {
        improvedText = improvedText.substring(0, 97) + '...';
      }
      const words = improvedText.split(/\s+/);
      if (words.length > 12) {
        improvedText = words.slice(0, 12).join(' ');
      }
    } else if (task === 'about') {
      if (improvedText.length > 600) {
        improvedText = improvedText.substring(0, 597) + '...';
      }
      const words = improvedText.split(/\s+/);
      if (words.length > 110) {
        improvedText = words.slice(0, 110).join(' ');
      }
    } else if (task === 'bullet') {
      const words = improvedText.split(/\s+/);
      if (words.length > 25) {
        improvedText = words.slice(0, 25).join(' ');
      }
      if (improvedText.length > 150) {
        improvedText = improvedText.substring(0, 147) + '...';
      }
    } else if (task === 'project') {
      const words = improvedText.split(/\s+/);
      if (words.length > 90) {
        improvedText = words.slice(0, 90).join(' ');
      }
      if (improvedText.length > 500) {
        improvedText = improvedText.substring(0, 497) + '...';
      }
    }

    // Clean notes
    let notes = parsed.notes || [];
    if (Array.isArray(notes)) {
      notes = notes
        .filter(n => n && typeof n === 'string')
        .map(n => n.trim())
        .filter(n => !n.toLowerCase().startsWith('replaced'));
    } else {
      notes = [];
    }

    return {
      ok: true,
      text: improvedText,
      layout: parsed.layout || null,
      notes: notes,
      needs_input: parsed.needs_input || [],
      error: null
    };

  } catch (error) {
    console.error('Gemini API Error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    
    let errorMessage = 'Unexpected error occurred';
    if (error.message.includes('timeout')) {
      errorMessage = 'Request timed out. Please try again.';
    } else if (error.message.includes('network') || error.message.includes('fetch')) {
      errorMessage = 'Network error. Please check your internet connection.';
    } else if (error.message.includes('JSON') || error.message.includes('parse')) {
      errorMessage = 'AI response format error. Please try again.';
    } else if (error.message.includes('API_KEY') || error.message.includes('authentication')) {
      errorMessage = 'API authentication error. Please check your API key.';
    } else if (error.message.includes('quota') || error.message.includes('rate limit')) {
      errorMessage = 'API quota exceeded. Please try again later.';
    } else if (error.message) {
      errorMessage = error.message;
    }

    return {
      ok: false,
      text: text || '', // Return original text as fallback
      layout: null,
      notes: [],
      needs_input: [],
      error: errorMessage
    };
  }
}

