'use client';

import React, { useState, useEffect } from 'react';

export default function Home() {
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'failed'>(
    'checking'
  );
  const [backendData, setBackendData] = useState<any>(null);

  useEffect(() => {
    // Attempt connection with local FastAPI backend
    fetch('http://localhost:8000/health')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Offline');
      })
      .then((data) => {
        setBackendStatus('connected');
        setBackendData(data);
      })
      .catch(() => {
        setBackendStatus('failed');
      });
  }, []);

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        background: 'radial-gradient(circle at top, #14141a 0%, #0a0a0c 100%)',
        boxSizing: 'border-box',
      }}
    >
      {/* Premium Glow Header */}
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1
          style={{
            fontSize: '3rem',
            margin: '0 0 1rem 0',
            fontWeight: 800,
            letterSpacing: '-1px',
            background: 'linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          🛡️ AutoRAG ARCHITECT
        </h1>
        <p
          style={{
            color: '#8b949e',
            fontSize: '1.1rem',
            maxWidth: '600px',
            margin: '0 auto',
            lineHeight: '1.6',
          }}
        >
          Autonomous RAG platform — 9-agent LangGraph loop with Unified Score deployment gates,
          Blue/Green ECS Fargate, and 3-layer AI guardrails. v3.0.
        </p>
      </div>

      {/* Roster & RAG Status Dashboard Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem',
          width: '100%',
          maxWidth: '1200px',
          marginBottom: '4rem',
        }}
      >
        {/* Card 1: Monorepo Orchestration */}
        <div style={cardStyle}>
          <div style={iconContainer('#4facfe')}>🏗️</div>
          <h3 style={cardTitle}>Monorepo Workspaces</h3>
          <p style={cardText}>
            Orchestrated with <strong>npm Workspaces</strong> and <strong>Turborepo</strong> for
            zero-overhead task execution.
          </p>
          <div style={badgeStyle('#4facfe', '#e6f4ff')}>npm + Turbo</div>
        </div>

        {/* Card 2: FastAPI Backend */}
        <div style={cardStyle}>
          <div style={iconContainer('#00f2fe')}>⚡</div>
          <h3 style={cardTitle}>FastAPI Server</h3>
          <p style={cardText}>
            Running Python API, built with CORS validation and AWS ECS Fargate `/health` probes.
          </p>
          {backendStatus === 'checking' && (
            <div style={statusBadge('#ff9900', 'Checking API...')}>🟡 Checking</div>
          )}
          {backendStatus === 'connected' && (
            <div style={statusBadge('#00c853', `Connected (v${backendData?.version || '3.0'})`)}>
              🟢 Online
            </div>
          )}
          {backendStatus === 'failed' && (
            <div style={statusBadge('#ff1744', "Offline (Run 'npm run dev')")}>🔴 Offline</div>
          )}
        </div>

        {/* Card 3: Quality Gates */}
        <div style={cardStyle}>
          <div style={iconContainer('#c5a5ff')}>🔒</div>
          <h3 style={cardTitle}>Quality Gateways</h3>
          <p style={cardText}>
            Secured via <strong>pre-commit hooks</strong>, <strong>Ruff</strong>,{' '}
            <strong>Prettier</strong>, and GitHub Actions CI pipelines.
          </p>
          <div style={badgeStyle('#c5a5ff', '#f5f0ff')}>Unified Score Active</div>
        </div>

        {/* Card 4: custom VS Code Extension */}
        <div style={cardStyle}>
          <div style={iconContainer('#ff8fa3')}>🧩</div>
          <h3 style={cardTitle}>VS Code Extension</h3>
          <p style={cardText}>
            Custom developer tooling scaffolded under <code>/vscode-extension</code> to support 29
            specialists.
          </p>
          <div style={badgeStyle('#ff8fa3', '#ffeef1')}>Boilerplate Active</div>
        </div>
      </div>

      {/* Footer Navigation Reference */}
      <div
        style={{
          borderTop: '1px solid #21262d',
          paddingTop: '2rem',
          width: '100%',
          maxWidth: '1200px',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          color: '#8b949e',
          fontSize: '0.9rem',
        }}
      >
        <span>🚀 Mentor: Vikas | Guide: Sudhanshu</span>
        <span>
          Constitutional Authority: <strong>Mahesh & Bhavesh</strong>
        </span>
      </div>
    </main>
  );
}

// Inline component CSS styles for premium, responsive layouts
const cardStyle: React.CSSProperties = {
  background: '#161b22',
  border: '1px solid #30363d',
  borderRadius: '12px',
  padding: '2rem',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  transition: 'transform 0.2s, border-color 0.2s',
  cursor: 'default',
};

const iconContainer = (color: string): React.CSSProperties => ({
  fontSize: '2rem',
  backgroundColor: `${color}15`,
  color: color,
  borderRadius: '8px',
  padding: '0.5rem 0.8rem',
  marginBottom: '1.5rem',
});

const cardTitle: React.CSSProperties = {
  margin: '0 0 0.5rem 0',
  fontSize: '1.25rem',
  fontWeight: 600,
  color: '#f0f6fc',
};

const cardText: React.CSSProperties = {
  margin: '0 0 1.5rem 0',
  fontSize: '0.95rem',
  lineHeight: 1.5,
  color: '#8b949e',
};

const badgeStyle = (color: string, bg: string): React.CSSProperties => ({
  fontSize: '0.8rem',
  fontWeight: 600,
  color: color,
  background: `${color}15`,
  padding: '0.3rem 0.7rem',
  borderRadius: '20px',
  marginTop: 'auto',
});

const statusBadge = (color: string, title: string): React.CSSProperties => ({
  fontSize: '0.8rem',
  fontWeight: 600,
  color: '#ffffff',
  background: color,
  padding: '0.3rem 0.7rem',
  borderRadius: '20px',
  marginTop: 'auto',
  cursor: 'help',
});
