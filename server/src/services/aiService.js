/**
 * AI Service using Ollama
 * 
 * Interacts with the local Ollama instance (llama3.2) to analyze resumes
 * and calculate match scores against job descriptions.
 * Uses strict JSON output formatting.
 */

const { Ollama } = require('ollama');

// Initialize Ollama client pointing to the local instance
const ollama = new Ollama({ host: 'http://127.0.0.1:11434' });
const MODEL = 'llama3.2';

/**
 * Extracts structured profile data from unstructured resume text
 * @param {string} resumeText - Raw text extracted from the PDF resume
 * @returns {Promise<Object>} JSON object containing role, skills, experience_level, preferred_locations
 */
async function analyzeResume(resumeText) {
  const prompt = `
You are an expert HR recruiter. Analyze the following resume text and extract the candidate's profile into ONLY a strict JSON object. No markdown, no explanations, just the raw JSON.

The JSON object MUST have these exact keys and types:
{
  "role": "string (the primary job title they are applying for or suited for, e.g., 'Computer Vision Engineer')",
  "technical_skills": ["array of strings", "max 10 hard technical skills extracted"],
  "soft_skills": ["array of strings", "max 5 interpersonal/soft skills extracted"],
  "experience_level": "string ('Entry', 'Mid-Level', 'Senior', 'Executive')",
  "ats_score": number (a simulated ATS score from 0 to 100 based on standard formatting and content rules),
  "strengths": ["array of strings", "3-4 key highlights of the resume"],
  "weaknesses": ["array of strings", "2-3 areas that need more detail or better formatting"],
  "feedback": "string (A detailed, constructive 2-3 sentence assessment of the resume's overall impact. Be specific)",
  "improvement_tips": ["array of strings", "exactly 3 specific, actionable tips to improve their resume or profile for their target role"]
}

Resume Text:
"""
${resumeText.substring(0, 5000)} // Limiting size to prevent context overflow
"""
`;

  try {
    const response = await ollama.generate({
      model: MODEL,
      prompt: prompt,
      format: 'json',
      stream: false,
    });

    const parsed = JSON.parse(response.response);
    return parsed;
  } catch (error) {
    console.error('[aiService] Failed to analyze resume:', error);
    throw new Error('AI Resume Analysis failed.');
  }
}

/**
 * Compares a resume to a job description and scores the match
 * @param {string} resumeProfileStr - Stringified JSON of the candidate's AI profile and resume text
 * @param {string} jobDescription - Raw text of the job description
 * @returns {Promise<Object>} JSON object containing score, matching_skills, missing_skills, explanation
 */
async function calculateMatchScore(resumeProfileStr, jobDescription) {
  const prompt = `
You are an expert ATS (Applicant Tracking System). Compare the candidate's profile to the job description. Return the analysis as ONLY a strict JSON object. No markdown, no introductory text, just the raw JSON.

The JSON object MUST have these exact keys:
{
  "score": number (0-100 indicating percentage match),
  "matching_skills": ["array of strings that match the JD"],
  "missing_skills": ["array of strings the JD requires but the candidate lacks"],
  "explanation": "string (A short 2-3 sentence explanation of why this score was given)"
}

Candidate Profile Info:
"""
${resumeProfileStr.substring(0, 3000)}
"""

Job Description:
"""
${jobDescription.substring(0, 3000)}
"""
`;

  try {
    const response = await ollama.generate({
      model: MODEL,
      prompt: prompt,
      format: 'json',
      stream: false,
    });

    return JSON.parse(response.response);
  } catch (error) {
    console.error('[aiService] Failed to calculate match score:', error);
    // Return a fallback score if parsing fails so the process doesn't entirely crash for one job
    return {
      score: 0,
      matching_skills: [],
      missing_skills: [],
      explanation: "Failed to generate AI score due to internal LLM error."
    };
  }
}

module.exports = { analyzeResume, calculateMatchScore };
