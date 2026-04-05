/**
 * Navbar Component
 * 
 * Top navigation bar with logo, nav links, and user menu.
 * Shows Dashboard/Kanban links when authenticated.
 */

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const [showMenu, setShowMenu] = useState(false);

  // Helper to check if a nav link is active
  const isActive = (path) => location.pathname === path;

  if (!isAuthenticated) return null;

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(148, 163, 184, 0.08)',
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          padding: '0 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 64,
        }}
      >
        {/* Logo */}
        <Link
          to="/dashboard"
          style={{
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              color: 'white',
              fontSize: '1rem',
            }}
          >
            JT
          </div>
          <span
            style={{
              fontWeight: 700,
              fontSize: '1.15rem',
              background: 'linear-gradient(135deg, #a5b4fc, #818cf8)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            JobTracker
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <NavLink to="/dashboard" active={isActive('/dashboard')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            Dashboard
          </NavLink>
          <NavLink to="/kanban" active={isActive('/kanban')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="4" y="3" width="4" height="18" rx="1" />
              <rect x="10" y="3" width="4" height="12" rx="1" />
              <rect x="16" y="3" width="4" height="15" rx="1" />
            </svg>
            Kanban
          </NavLink>
          <NavLink to="/discovery" active={isActive('/discovery')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z"/>
              <circle cx="10" cy="10" r="2" fill="currentColor"/>
            </svg>
            AI Matches
          </NavLink>
        </div>

        {/* User Menu */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: 'rgba(148, 163, 184, 0.08)',
              border: '1px solid rgba(148, 163, 184, 0.12)',
              borderRadius: 12,
              padding: '0.4rem 0.75rem',
              color: '#e2e8f0',
              cursor: 'pointer',
              fontSize: '0.875rem',
              transition: 'all 0.2s',
            }}
          >
            {/* Avatar */}
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.75rem',
                color: 'white',
              }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <span style={{ fontWeight: 500 }}>{user?.name}</span>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>

          {/* Dropdown */}
          {showMenu && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: '100%',
                marginTop: 8,
                background: 'rgba(30, 41, 59, 0.95)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(148, 163, 184, 0.15)',
                borderRadius: 12,
                padding: '0.5rem',
                minWidth: 180,
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.4)',
              }}
              className="animate-scale-in"
            >
              <div
                style={{
                  padding: '0.5rem 0.75rem',
                  color: '#94a3b8',
                  fontSize: '0.8rem',
                  borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
                  marginBottom: '0.25rem',
                }}
              >
                {user?.email}
              </div>
              <button
                onClick={() => { setShowMenu(false); logout(); }}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: 'none',
                  border: 'none',
                  borderRadius: 8,
                  color: '#f87171',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  transition: 'background 0.2s',
                }}
                onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)')}
                onMouseOut={(e) => (e.currentTarget.style.background = 'none')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
                </svg>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

/**
 * Reusable nav link with active state styling
 */
function NavLink({ to, active, children }) {
  return (
    <Link
      to={to}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: '0.5rem 1rem',
        borderRadius: 10,
        textDecoration: 'none',
        fontSize: '0.9rem',
        fontWeight: 500,
        transition: 'all 0.2s',
        color: active ? '#a5b4fc' : '#94a3b8',
        background: active ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
      }}
    >
      {children}
    </Link>
  );
}
