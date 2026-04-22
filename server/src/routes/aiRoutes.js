/**
 * AI Routes
 * 
 * POST /api/ai/analyze-and-match  - Uploads a PDF resume, parses text, 
 *                                   extracts AI profile, fetches Adzuna jobs, 
 *                                   scores matches, and returns top 10.
 */

const express = require('express');
const multer = require('multer');
const verifyToken = require('../middleware/auth');
const { extractTextFromPDF } = require('../utils/pdfParser');
const { analyzeResume, calculateMatchScore } = require('../services/aiService');
const { fetchJobsFromAdzuna } = require('../services/jobService');

const router = express.Router();

// Setup Multer for handling file uploads (stored in memory)
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed.'), false);
    }
  }
});

/**
 * Dedicated Endpoint for Resume Analysis Feedback
 * Returns only the profile/feedback without fetching matched jobs.
 */
router.post('/analyze-only', verifyToken, upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF resume.' });
    }

    console.log('[AI Analysis] Step 1: Parsing PDF...');
    const resumeText = await extractTextFromPDF(req.file.buffer);
    if (!resumeText || resumeText.length < 50) {
      return res.status(400).json({ success: false, message: 'Could not extract enough text from the PDF.' });
    }

    console.log('[AI Analysis] Step 2: Extracting detailed profile with Ollama...');
    const aiProfile = await analyzeResume(resumeText);
    
    res.status(200).json({
      success: true,
      message: 'Resume Analysis complete.',
      data: aiProfile
    });

  } catch (error) {
    if (error.message.includes('Only PDF files')) {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error('[AI Analysis Error]', error);
    next(error);
  }
});

router.post('/analyze-and-match', verifyToken, upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF resume.' });
    }

    console.log('[AI Pipeline] Step 1: Parsing PDF...');
    const resumeText = await extractTextFromPDF(req.file.buffer);
    if (!resumeText || resumeText.length < 50) {
      return res.status(400).json({ success: false, message: 'Could not extract enough text from the PDF.' });
    }

    console.log('[AI Pipeline] Step 2: Analyzing Resume with Ollama...');
    const aiProfile = await analyzeResume(resumeText);
    console.log('AI Profile extracted:', aiProfile.role);

    console.log('[AI Pipeline] Step 3: Fetching jobs from Adzuna...');
    const fetchedJobs = await fetchJobsFromAdzuna(aiProfile);
    if (fetchedJobs.length === 0) {
      return res.status(200).json({ 
        success: true, 
        message: 'No jobs found matching your profile.',
        data: { profile: aiProfile, matches: [] }
      });
    }

    console.log(`[AI Pipeline] Step 4: Scoring ${fetchedJobs.length} jobs with Ollama... (This might take a moment)`);
    
    // Stringify profile to send to scoring prompt
    const profileStr = JSON.stringify(aiProfile);
    
    // Prepare match scoring concurrently (can be heavy on local LLM, but Ollama manages queueing)
    const matchPromises = fetchedJobs.map(async (job) => {
      // Calculate score based on job description vs resume profile
      const scoreData = await calculateMatchScore(profileStr, job.description);
      
      return {
        ...job,
        aiScore: scoreData.score || 0,
        matching_skills: scoreData.matching_skills || [],
        missing_skills: scoreData.missing_skills || [],
        explanation: scoreData.explanation || 'Analyzed'
      };
    });

    const scoredJobs = await Promise.all(matchPromises);

    console.log('[AI Pipeline] Step 5: Sorting and returning Top 10 matches.');
    // Sort descending by score
    scoredJobs.sort((a, b) => b.aiScore - a.aiScore);

    // Return only top 10
    const topMatches = scoredJobs.slice(0, 10);

    res.status(200).json({
      success: true,
      message: 'AI Analysis complete.',
      data: {
        profile: aiProfile,
        matches: topMatches
      }
    });

  } catch (error) {
    if (error.message.includes('Only PDF files')) {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error('[AI Route Error]', error);
    next(error);
  }
});

module.exports = router;
