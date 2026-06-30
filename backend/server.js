/**
 * ResuAI Optimizer - Backend Server
 * Secure Node.js Express server acting as a proxy for Google's Gemini API.
 */
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');
// Load environment variables from .env
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
// Enable CORS for all requests (allows frontend to call backend)
app.use(cors());
// Enable parsing of JSON bodies (limit raised to handle long texts and resumes)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.warn('⚠️ WARNING: GEMINI_API_KEY is not defined in the backend environment (.env). All API requests will fail until this is configured.');
}
/**
 * Health Check Endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'online',
        apiKeyConfigured: !!apiKey,
        timestamp: new Date()
    });
});
/**
 * Analyze Resume suitability for a Job Description
 * POST /api/analyze
 */
app.post('/api/analyze', async (req, res) => {
    try {
        const { jobTitle, company, jobDescription, resumeText, coverLetterText, model } = req.body;
        // Validation
        if (!jobTitle || !jobDescription || !resumeText) {
            return res.status(400).json({
                error: 'Missing required parameters. "jobTitle", "jobDescription", and "resumeText" are required fields.'
            });
        }
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                error: 'Backend Configuration Error: The server does not have a GEMINI_API_KEY configured in its environment.'
            });
        }
        const modelName = model || 'gemini-1.5-flash';
        console.log(`[API] Processing analysis for "${jobTitle}" using model "${modelName}"...`);
        // Instantiate SDK
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const geminiModel = genAI.getGenerativeModel({
            model: modelName,
            generationConfig: {
                responseMimeType: 'application/json',
                temperature: 0.15
            }
        });
        // Construct Prompt
        const prompt = `
You are a highly selective, elite executive recruiter and expert career consultant. 
Analyze the candidate's resume and (optional) cover letter against the provided job description and role details.
ROLE DETAILS:
- Job Title: ${jobTitle}
- Company Name: ${company || 'Unspecified'}
JOB DESCRIPTION:
${jobDescription}
CANDIDATE RESUME:
${resumeText}
CANDIDATE COVER LETTER (May be empty/unprovided):
${coverLetterText || 'No cover letter provided.'}
Your task is to evaluate this application rigorously and return a complete suitability analysis.
Your response MUST be a single, valid JSON object. Do not wrap the JSON in markdown code blocks, do not output any preamble or postamble.
The JSON structure MUST conform exactly to the following specification:
{
  "matchScore": number (an integer between 0 and 100 representing suitability based on required skills, seniority, and experience),
  "verdict": "Strong Match" | "Potential Match" | "Weak Match" (classification),
  "verdictReason": "string (a concise, 2-sentence summary explaining why the score was awarded)",
  "primaryAlignments": ["string", "string", "string"] (list 2 to 4 major areas where the candidate qualifies perfectly),
  "mainGaps": ["string", "string"] (list 2 to 3 main requirements/skills or experience gaps missing),
  "swot": {
    "strengths": ["string", "string", "string"] (minimum 3 bullet points),
    "weaknesses": ["string", "string", "string"] (minimum 3 bullet points, reflecting alignment gaps),
    "opportunities": ["string", "string"] (minimum 2 bullet points),
    "threats": ["string", "string"] (minimum 2 bullet points)
  },
  "matchedSkills": ["string", "string", ...] (exact technical or soft skills found in both job description and resume, list max 10),
  "missingSkills": ["string", "string", ...] (important skills mentioned in job description but absent/weak in resume, list max 10),
  "resumeSuggestions": [
    {
      "title": "string (concise label for the suggestion)",
      "priority": "high" | "medium" | "low",
      "description": "string (explanation of why this change makes the resume match the job requirements better)",
      "originalBullet": "string (the exact bullet point from their resume to rewrite, or an empty string if suggesting a new bullet/section)",
      "suggestedRewrite": "string (the professionally polished, action-oriented rewritten bullet point)"
    }
  ] (provide 2 to 4 high-quality resume suggestions),
  "coverLetterCritique": ["string", "string"] (if a cover letter was provided, give 2-3 critique points. If not, state "No cover letter was submitted; a customized letter has been written below."),
  "tailoredCoverLetter": "string (a professionally drafted, high-impact cover letter of 3-4 paragraphs customized to the job description and the candidate's resume.)"
}
Ensure all JSON string properties are properly escaped (especially quotes and newlines).
        `.trim();
        // Call Gemini
        const result = await geminiModel.generateContent(prompt);
        const response = await result.response;
        const jsonText = response.text();
        // Parse and return to client
        let parsedResult;
        try {
            parsedResult = JSON.parse(jsonText);
        } catch (parseError) {
            console.error('[API] Failed to parse output from Gemini. Raw text was:', jsonText);
            return res.status(502).json({
                error: 'Bad Gateway: The AI model returned an invalid data structure.',
                rawResponse: jsonText
            });
        }
        res.json(parsedResult);
    } catch (error) {
        console.error('[API] Error during application analysis:', error);
        res.status(500).json({
            error: `Internal Server Error: ${error.message}`
        });
    }
});
// Start Server
app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`🚀 ResuAI Backend running at http://localhost:${PORT}`);
    console.log(`🩺 Health check URL: http://localhost:${PORT}/api/health`);
    console.log(`🔒 API key status: ${apiKey ? 'Loaded Successfully' : 'NOT CONFIGURED (.env)'}`);
    console.log(`==================================================`);
});
