/**
 * Job Fetching Service (Adzuna)
 * 
 * Interacts with the Adzuna API to search for jobs based on
 * the AI-extracted candidate profile.
 */

const axios = require('axios');

const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;
const BASE_URL = 'https://api.adzuna.com/v1/api/jobs/in/search/1'; // Using 'in' for India/Global search as requested

/**
 * Fetch jobs from Adzuna based on AI profile
 * @param {Object} aiProfile - The extracted AI profile containing role and skills
 * @returns {Promise<Array>} Array of job listings
 */
async function fetchJobsFromAdzuna(aiProfile) {
  // --- MOCK MODE: If credentials are missing, return high-quality sample data ---
  if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY || ADZUNA_APP_ID === 'your_app_id_here') {
    console.warn('[jobService] Adzuna credentials missing. Using Mock Mode with sample jobs.');
    
    // Simulate a network delay for realism
    await new Promise(resolve => setTimeout(resolve, 1000));

    const role = aiProfile.role || 'Software Engineer';
    
    return [
      {
        id: 'mock-1',
        company_name: 'TechFlow Systems',
        role: `Senior ${role}`,
        job_link: 'https://example.com/job/1',
        location: 'Remote / Bangalore',
        description: `We are looking for a ${role} to join our high-growth team. You should have experience with ${aiProfile.technical_skills?.slice(0, 3).join(', ') || 'modern web technologies'}.`,
        date_created: new Date().toISOString()
      },
      {
        id: 'mock-2',
        company_name: 'Creative Pulse',
        role: `${role} Lead`,
        job_link: 'https://example.com/job/2',
        location: 'Hyderabad, India',
        description: `Join us as a ${role} Lead and help shape the future of our product. Expertise in ${aiProfile.technical_skills?.[0] || 'software architecture'} is required.`,
        date_created: new Date().toISOString()
      },
      {
        id: 'mock-3',
        company_name: 'Stellar Labs',
        role: `Associate ${role}`,
        job_link: 'https://example.com/job/3',
        location: 'Mumbai (Hybrid)',
        description: `Exciting opportunity for a ${role} to work on cutting-edge AI projects. Candidates with ${aiProfile.soft_skills?.[0] || 'good communication'} skills are preferred.`,
        date_created: new Date().toISOString()
      }
    ];
  }

  try {
    // Build search query based on role and technical skills
    let whatQuery = aiProfile.role || '';
    const skills = aiProfile.technical_skills || aiProfile.skills || [];
    if (skills.length > 0) {
      whatQuery += ' ' + skills.slice(0, 3).join(' ');
    }

    const response = await axios.get(BASE_URL, {
      params: {
        app_id: ADZUNA_APP_ID,
        app_key: ADZUNA_APP_KEY,
        results_per_page: 15,
        what: whatQuery.trim(),
        'content-type': 'application/json'
      }
    });

    const jobs = response.data.results.map(job => ({
      id: job.id,
      company_name: job.company?.display_name || 'Unknown Company',
      role: job.title,
      job_link: job.redirect_url,
      location: job.location?.display_name || 'Unknown',
      description: job.description,
      date_created: job.created,
      salary_min: job.salary_min,
      salary_max: job.salary_max
    }));

    return jobs;
  } catch (error) {
    console.error('[jobService] Error fetching jobs from Adzuna:', error.response?.data || error.message);
    throw new Error('Failed to fetch jobs from the job matching provider.');
  }
}

module.exports = { fetchJobsFromAdzuna };
