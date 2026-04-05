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
  try {
    if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
      throw new Error('Adzuna credentials missing from environment variables.');
    }

    // Build search query based on role and top 3 skills
    let whatQuery = aiProfile.role || '';
    if (aiProfile.skills && aiProfile.skills.length > 0) {
      whatQuery += ' ' + aiProfile.skills.slice(0, 3).join(' ');
    }

    const response = await axios.get(BASE_URL, {
      params: {
        app_id: ADZUNA_APP_ID,
        app_key: ADZUNA_APP_KEY,
        results_per_page: 15, // Fetch 15 to ensure we have enough to score and find top 10
        what: whatQuery.trim(),
        'content-type': 'application/json'
      }
    });

    // Transform Adzuna specific response into our generic schema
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
