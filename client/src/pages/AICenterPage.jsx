/**
 * AICenterPage
 * 
 * Unified Hub for AI-powered Resume Analysis and Job Discovery.
 * Features:
 * - Two-tab interface (Analysis vs Matches).
 * - Shared upload state for seamless transitions.
 * - Detailed feedback: Skills, ATS Score, Strengths/Weaknesses, and Tips.
 */

import React, { useState, useRef, useEffect } from 'react';
import api from '../api/axios';
import { useToast } from '../hooks/useToast';
import { useApplications } from '../hooks/useApplications';

export default function AICenterPage() {
  const { addToast } = useToast();
  const { createApplication } = useApplications();
  
  const [file, setFile] = useState(null);
  const [activeTab, setActiveTab] = useState('analysis'); // 'analysis' or 'matches'
  const [isDragActive, setIsDragActive] = useState(false);
  const [loadingStep, setLoadingStep] = useState(null);
  const [results, setResults] = useState(null); // Full results from analyze-and-match
  const [analysisOnly, setAnalysisOnly] = useState(null); // Results from analyze-only
  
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
    // Clear previous results when new file is selected
    setResults(null);
    setAnalysisOnly(null);
    setActiveTab('analysis');
  };

  // --- Start Full AI Pipeline (Analysis + Jobs) ---
  const handleFullAnalysis = async () => {
    if (!file) return;

    setLoadingStep('Uploading and reading resume...');
    setResults(null);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setLoadingStep('Extracting AI profile with Ollama...');

      const response = await api.post('/ai/analyze-and-match', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setResults(response.data.data);
      setAnalysisOnly(response.data.data.profile); // Sync profile data
      addToast('Job matching complete!', 'success');
      setActiveTab('matches');
    } catch (error) {
      addToast(error.response?.data?.message || 'Error occurred during AI analysis.', 'error');
    } finally {
      setLoadingStep(null);
    }
  };

  // --- Start Analysis Only ---
  const handleAnalysisOnly = async () => {
    if (!file) return;

    setLoadingStep('Parsing your resume for feedback...');
    setAnalysisOnly(null);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const response = await api.post('/ai/analyze-only', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setAnalysisOnly(response.data.data);
      addToast('Analysis complete!', 'success');
      setActiveTab('analysis');
    } catch (error) {
      addToast(error.response?.data?.message || 'Error occurred during analysis.', 'error');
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
        status: 'Applied',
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
      <div style={{ marginBottom: '2.5rem' }}>
        <h1
          style={{
            fontSize: '2.25rem',
            fontWeight: 800,
            background: 'linear-gradient(135deg, #e2e8f0, #a5b4fc)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '0.5rem',
          }}
        >
          AI Center
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: '600px', lineHeight: 1.6 }}>
          Your intelligent career companion. Get instant feedback on your resume or discover tailored job opportunities using local AI.
        </p>
      </div>

      {/* Shared Upload Section */}
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '3rem' }}>
        <div 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${isDragActive ? '#818cf8' : 'rgba(148, 163, 184, 0.3)'}`,
            borderRadius: '20px',
            padding: '2.5rem 2rem',
            textAlign: 'center',
            cursor: 'pointer',
            backgroundColor: isDragActive ? 'rgba(99, 102, 241, 0.05)' : 'rgba(15, 23, 42, 0.4)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            marginBottom: '2rem'
          }}
        >
          <input
            type="file"
            accept=".pdf"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          <div style={{ fontSize: '3.5rem', marginBottom: '1.25rem' }}>📄</div>
          {file ? (
            <div>
              <p style={{ fontWeight: 700, color: '#e2e8f0', fontSize: '1.1rem', marginBottom: '0.4rem' }}>{file.name}</p>
              <p style={{ color: '#818cf8', fontSize: '0.9rem', fontWeight: 600 }}>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          ) : (
            <div>
              <p style={{ fontWeight: 600, color: '#e2e8f0', marginBottom: '0.5rem', fontSize: '1.1rem' }}>
                Drag & Drop your resume (PDF)
              </p>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                or click to browse files
              </p>
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <button 
            className="btn btn-secondary" 
            onClick={handleAnalysisOnly} 
            disabled={!file || !!loadingStep}
            style={{ padding: '1rem', fontSize: '1rem', background: 'rgba(99, 102, 241, 0.1)', borderColor: 'rgba(99, 102, 241, 0.2)' }}
          >
            {loadingStep && activeTab === 'analysis' ? 'Analyzing...' : '🔍 Analyze Resume Only'}
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleFullAnalysis} 
            disabled={!file || !!loadingStep}
            style={{ padding: '1rem', fontSize: '1rem' }}
          >
            {loadingStep && activeTab === 'matches' ? 'Finding matches...' : '🚀 Discover & Match Jobs'}
          </button>
        </div>

        {loadingStep && (
          <div style={{ marginTop: '2rem', textAlign: 'center', color: '#a5b4fc', fontSize: '0.95rem' }}>
            <span className="animate-spin" style={{ display: 'inline-block', marginRight: '0.75rem' }}>⌛</span>
            {loadingStep}
          </div>
        )}
      </div>

      {/* Tabs and Results Section */}
      {(analysisOnly || results) && !loadingStep && (
        <div className="animate-fade-in">
          {/* Tab Navigation */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', background: 'rgba(15, 23, 42, 0.4)', padding: '0.4rem', borderRadius: '12px', width: 'fit-content' }}>
            <button
              onClick={() => setActiveTab('analysis')}
              style={{
                padding: '0.6rem 1.5rem',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === 'analysis' ? '#6366f1' : 'transparent',
                color: activeTab === 'analysis' ? 'white' : '#94a3b8',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontSize: '0.9rem'
              }}
            >
              Resume Analysis
            </button>
            <button
              onClick={() => setActiveTab('matches')}
              style={{
                padding: '0.6rem 1.5rem',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === 'matches' ? '#6366f1' : 'transparent',
                color: activeTab === 'matches' ? 'white' : '#94a3b8',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontSize: '0.9rem'
              }}
            >
              Job Matches
            </button>
          </div>

          {/* TAB 1: RESUME ANALYSIS */}
          {activeTab === 'analysis' && analysisOnly && (
            <div className="animate-scale-in">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start', marginBottom: '2rem' }}>
                
                {/* Score and Overview */}
                <div className="glass-card" style={{ padding: '2rem', flex: 1 }}>
                  <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ 
                      width: 120, 
                      height: 120, 
                      borderRadius: '50%', 
                      border: '8px solid rgba(99, 102, 241, 0.1)',
                      borderTop: '8px solid #6366f1',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 1rem',
                      background: 'rgba(99, 102, 241, 0.05)'
                    }}>
                      <span style={{ fontSize: '2rem', fontWeight: 800, color: '#e2e8f0' }}>{analysisOnly.ats_score}</span>
                      <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 600 }}>ATS Score</span>
                    </div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#e2e8f0' }}>{analysisOnly.role}</h3>
                    <p style={{ color: '#818cf8', fontSize: '0.9rem', fontWeight: 500 }}>{analysisOnly.experience_level} Level Candidate</p>
                  </div>
                  
                  <div style={{ background: 'rgba(99, 102, 241, 0.05)', borderRadius: '12px', padding: '1.25rem', border: '1px solid rgba(99, 102, 241, 0.1)' }}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#a5b4fc', marginBottom: '0.5rem' }}>AI Assessment</h4>
                    <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
                      {analysisOnly.feedback}
                    </p>
                  </div>
                </div>

                {/* Skills Section */}
                <div className="glass-card" style={{ padding: '2rem', flex: 1 }}>
                   <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>🛠️</span> Technical Skills
                   </h4>
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '2rem' }}>
                     {analysisOnly.technical_skills?.map(skill => (
                       <span key={skill} style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', color: '#a5b4fc', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 500 }}>
                         {skill}
                       </span>
                     ))}
                   </div>

                   <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>🤝</span> Soft Skills
                   </h4>
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                     {analysisOnly.soft_skills?.map(skill => (
                       <span key={skill} style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: '#34d399', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 500 }}>
                         {skill}
                       </span>
                     ))}
                   </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {/* Strengths */}
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <h4 style={{ color: '#34d399', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>✅</span> Key Strengths
                  </h4>
                  <ul style={{ padding: 0, margin: 0, listStyle: 'none' }}>
                    {analysisOnly.strengths?.map((s, i) => (
                      <li key={i} style={{ marginBottom: '0.75rem', color: '#e2e8f0', fontSize: '0.9rem', display: 'flex', gap: '0.5rem' }}>
                        <span style={{ color: '#34d399' }}>•</span> {s}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <h4 style={{ color: '#f87171', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>⚠️</span> Areas for Improvement
                  </h4>
                  <ul style={{ padding: 0, margin: 0, listStyle: 'none' }}>
                    {analysisOnly.weaknesses?.map((w, i) => (
                      <li key={i} style={{ marginBottom: '0.75rem', color: '#e2e8f0', fontSize: '0.9rem', display: 'flex', gap: '0.5rem' }}>
                        <span style={{ color: '#f87171' }}>•</span> {w}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tips */}
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <h4 style={{ color: '#fbbf24', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>💡</span> Actionable Tips
                  </h4>
                  <ul style={{ padding: 0, margin: 0, listStyle: 'none' }}>
                    {analysisOnly.improvement_tips?.map((t, i) => (
                      <li key={i} style={{ marginBottom: '0.75rem', color: '#e2e8f0', fontSize: '0.9rem', display: 'flex', gap: '0.5rem' }}>
                        <span style={{ color: '#fbbf24' }}>•</span> {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: JOB MATCHES */}
          {activeTab === 'matches' && (
            <div className="animate-scale-in">
              {!results ? (
                <div style={{ textAlign: 'center', padding: '4rem 2rem' }} className="glass-card">
                  <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>You haven't run a job discovery scan yet for this resume.</p>
                  <button className="btn btn-primary" onClick={handleFullAnalysis}>Run Match Scan Now</button>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                  {results.matches.length === 0 ? (
                    <p style={{ color: '#94a3b8' }}>No matches found for your profile at this time.</p>
                  ) : (
                    results.matches.map((job) => (
                      <div key={job.id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                          <div>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '0.25rem' }}>{job.role}</h3>
                            <p style={{ color: '#94a3b8', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span>🏢 {job.company_name}</span>
                              <span>📍 {job.location}</span>
                            </p>
                          </div>
                          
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

                        <div style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '1rem', borderRadius: '8px' }}>
                          <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.6 }}>
                            {job.explanation}
                          </p>
                        </div>

                        {job.missing_skills?.length > 0 && (
                          <div>
                            <p style={{ color: '#ef4444', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>Skill Gaps:</p>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                              {job.missing_skills.map(skill => (
                                <span key={skill} style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', padding: '0.2rem 0.5rem', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '4px', fontSize: '0.75rem' }}>
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.5rem' }}>
                          <a href={job.job_link} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
                            View Details ↗
                          </a>
                          <button className="btn btn-primary" onClick={() => handleSaveJob(job)} style={{ fontSize: '0.85rem' }}>
                            + Save to Tracker
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
