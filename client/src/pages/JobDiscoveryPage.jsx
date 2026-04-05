/**
 * JobDiscoveryPage
 * 
 * AI-powered resume matching page.
 * Users drag-and-drop their resume (PDF), which is sent to the backend.
 * The backend parses it, extracts an AI profile, fetches Adzuna jobs,
 * scores them, and returns top matches.
 * Matches can be saved to the tracker using the existing app API.
 */

import React, { useState, useRef } from 'react';
import api from '../api/axios';
import { useToast } from '../hooks/useToast';
import { useApplications } from '../hooks/useApplications';

export default function JobDiscoveryPage() {
  const { addToast } = useToast();
  const { createApplication } = useApplications();
  
  const [file, setFile] = useState(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [loadingStep, setLoadingStep] = useState(null);
  const [results, setResults] = useState(null);
  
  const fileInputRef = useRef(null);

  // --- Handlers for File Input ---
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (selectedFile) => {
    if (selectedFile.type !== 'application/pdf') {
      addToast('Please upload a PDF file.', 'error');
      setFile(null);
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      addToast('File too large. Maximum size is 5MB.', 'error');
      setFile(null);
      return;
    }
    setFile(selectedFile);
  };

  // --- Start AI Analysis ---
  const handleAnalyze = async () => {
    if (!file) return;

    setLoadingStep('Uploading and reading your resume...');
    setResults(null);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      // Small simulated delay for UX on the first step
      await new Promise(resolve => setTimeout(resolve, 800));
      setLoadingStep('Extracting AI profile with Ollama...');

      // The API handles the rest of the flow: parsing -> Ollama extraction -> Adzuna -> Ollama scoring
      const response = await api.post('/ai/analyze-and-match', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.loaded === progressEvent.total) {
             setLoadingStep('Calling Adzuna API and generating match scores with local AI. This may take 15-30+ seconds depending on hardware...');
          }
        }
      });

      setResults(response.data.data);
      addToast('Analysis complete!', 'success');
    } catch (error) {
      addToast(error.response?.data?.message || 'Error occurred during AI analysis.', 'error');
    } finally {
      setLoadingStep(null);
    }
  };

  // --- Save Job to Tracker ---
  const handleSaveJob = async (job) => {
    try {
      await createApplication({
        company_name: job.company_name,
        role: job.role,
        job_link: job.job_link || '',
        status: 'Applied', // Set default to Applied, user can change later
        applied_date: new Date().toISOString().split('T')[0],
        notes: `AI Match Score: ${job.aiScore}%\n\nWhy it matches: ${job.explanation}`
      });
      addToast(`Saved ${job.role} at ${job.company_name} to Tracker!`, 'success');
    } catch (error) {
      addToast('Failed to save job.', 'error');
    }
  };

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1
          style={{
            fontSize: '1.75rem',
            fontWeight: 800,
            background: 'linear-gradient(135deg, #e2e8f0, #a5b4fc)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '0.35rem',
          }}
        >
          AI Job Discovery
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.925rem' }}>
          Upload your resume. Our local AI will analyze your skills and find the best matching jobs.
        </p>
      </div>

      {/* Upload Section */}
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${isDragActive ? '#818cf8' : 'rgba(148, 163, 184, 0.3)'}`,
            borderRadius: '16px',
            padding: '3rem 2rem',
            textAlign: 'center',
            cursor: 'pointer',
            backgroundColor: isDragActive ? 'rgba(99, 102, 241, 0.05)' : 'rgba(15, 23, 42, 0.4)',
            transition: 'all 0.2s ease',
            marginBottom: '1.5rem'
          }}
        >
          <input
            type="file"
            accept=".pdf"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
          {file ? (
            <div>
              <p style={{ fontWeight: 600, color: '#e2e8f0', marginBottom: '0.5rem' }}>{file.name}</p>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          ) : (
            <div>
              <p style={{ fontWeight: 600, color: '#e2e8f0', marginBottom: '0.5rem' }}>
                Drag &amp; Drop your resume (PDF)
              </p>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                or click to browse files
              </p>
            </div>
          )}
        </div>

        <button 
          className="btn btn-primary" 
          onClick={handleAnalyze} 
          disabled={!file || !!loadingStep}
          style={{ width: '100%', padding: '1rem', fontSize: '1.05rem' }}
        >
          {loadingStep ? 'Analyzing...' : 'Discover Jobs'}
        </button>

        {loadingStep && (
          <div style={{ marginTop: '1.5rem', textAlign: 'center', color: '#a5b4fc' }}>
            <span className="animate-spin" style={{ display: 'inline-block', marginRight: '0.5rem' }}>⏳</span>
            {loadingStep}
          </div>
        )}
      </div>

      {/* Results Section */}
      {results && (
        <div className="animate-fade-in">
          {/* AI Profile Summary */}
          <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '2.5rem', borderTop: '4px solid #6366f1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#e2e8f0', marginBottom: '0.25rem' }}>Your AI Profile</h3>
                <p style={{ color: '#818cf8', fontWeight: 600, fontSize: '1.1rem' }}>
                  {results.profile.role} <span style={{ color: '#64748b', fontWeight: 400 }}>· {results.profile.experience_level} Level</span>
                </p>
              </div>
            </div>

            {/* Feedback Section */}
            {results.profile.feedback && (
              <div style={{ background: 'rgba(99, 102, 241, 0.05)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem', border: '1px solid rgba(99, 102, 241, 0.1)' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#a5b4fc', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>🧠</span> Profile Assessment
                </h4>
                <p style={{ color: '#cbd5e1', fontSize: '0.925rem', lineHeight: 1.6 }}>
                  {results.profile.feedback}
                </p>
              </div>
            )}

            {/* Improvement Tips Section */}
            {results.profile.improvement_tips && results.profile.improvement_tips.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fcd34d', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>💡</span> Top 3 Tips to Improve
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {results.profile.improvement_tips.map((tip, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', background: 'rgba(252, 211, 77, 0.05)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid rgba(252, 211, 77, 0.1)' }}>
                      <span style={{ background: 'rgba(252, 211, 77, 0.2)', color: '#fbbf24', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>
                        {idx + 1}
                      </span>
                      <p style={{ margin: 0, color: '#e2e8f0', fontSize: '0.9rem', lineHeight: 1.5 }}>{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            <div>
              <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', marginBottom: '0.75rem', fontWeight: 600 }}>Extracted Skills</h4>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {results.profile.skills?.map(skill => (
                  <span key={skill} style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(148, 163, 184, 0.2)', color: '#cbd5e1', padding: '0.35rem 0.85rem', borderRadius: '99px', fontSize: '0.8rem', fontWeight: 500 }}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem', color: '#e2e8f0' }}>Top Matches</h2>

          {results.matches.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>No matches found for your profile at this time.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
              {results.matches.map((job) => (
                <div key={job.id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  
                  {/* Job Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '0.25rem' }}>{job.role}</h3>
                      <p style={{ color: '#94a3b8', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span>🏢 {job.company_name}</span>
                        <span>📍 {job.location}</span>
                      </p>
                    </div>
                    
                    {/* Score Badge */}
                    <div style={{ 
                      background: 'rgba(16, 185, 129, 0.1)', 
                      border: '1px solid rgba(16, 185, 129, 0.3)', 
                      color: '#34d399', 
                      padding: '0.5rem 1rem', 
                      borderRadius: '8px',
                      fontWeight: 800,
                      fontSize: '1.2rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center'
                    }}>
                      {job.aiScore}%
                      <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#94a3b8' }}>Match</span>
                    </div>
                  </div>

                  {/* AI Explanation */}
                  <div style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '1rem', borderRadius: '8px' }}>
                    <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.6 }}>
                      {job.explanation}
                    </p>
                  </div>

                  {/* Missing Skills */}
                  {job.missing_skills && job.missing_skills.length > 0 && (
                    <div>
                      <p style={{ color: '#ef4444', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>Missing Skills / Gap:</p>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {job.missing_skills.map(skill => (
                          <span key={skill} style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', padding: '0.2rem 0.5rem', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '4px', fontSize: '0.75rem' }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.5rem' }}>
                    <a 
                      href={job.job_link} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="btn btn-secondary"
                      style={{ fontSize: '0.85rem' }}
                    >
                      View Details ↗
                    </a>
                    <button 
                      className="btn btn-primary"
                      onClick={() => handleSaveJob(job)}
                      style={{ fontSize: '0.85rem' }}
                    >
                      + Save to Tracker
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
