/**
 * Retrieval Explorer — Chapter 22 Implementation
 * Route: /retrieve
 * Purpose: Inspect and test the 8-stage retrieval pipeline
 * Team: Team 9 (Saurabh Kumar, Manju Yadav)
 * Task: E-10
 */

'use client';

import { useState } from 'react';
import { QueryPanel } from '@/components/retrieval/QueryPanel';
import { RetrievalPipeline } from '@/components/retrieval/RetrievalPipeline';
import { SearchResults } from '@/components/retrieval/SearchResults';
import { MetricsDashboard } from '@/components/retrieval/MetricsDashboard';
import { DebugPanel } from '@/components/retrieval/DebugPanel';
import type { RetrievalRequest, RetrievalResult } from '@/types';

export default function RetrievePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<RetrievalResult | null>(null);

  const handleExecuteRetrieval = async (request: RetrievalRequest) => {
    setIsLoading(true);

    try {
      // TODO: Replace with actual API call when backend is ready
      // const response = await fetch('/api/v1/retrieval/query', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(request),
      // });
      // const data = await response.json();

      // Mock data for development (will be replaced with real API)
      await new Promise((resolve) => setTimeout(resolve, 2000)); // Simulate API delay

      const mockResult: RetrievalResult = {
        query_id: 'qry_' + Date.now(),
        original_query: request.query,
        rewritten_query: 'How can I reset my account password securely?',
        chunks: [
          {
            chunk_id: 'chunk_001',
            text: 'To reset your password, navigate to the login page and click "Forgot Password". Enter your email address, and we will send you a secure reset link. The link expires in 24 hours for security purposes.',
            similarity_score: 0.92,
            source_uri: 'docs/security/password-reset.md',
            chunk_strategy: 'semantic',
            page_number: 3,
            metadata: { category: 'security', language: 'en' },
          },
          {
            chunk_id: 'chunk_002',
            text: 'Password requirements: minimum 12 characters, at least one uppercase letter, one lowercase letter, one number, and one special character. Passwords are encrypted using bcrypt with a cost factor of 12.',
            similarity_score: 0.87,
            source_uri: 'docs/security/password-policy.md',
            chunk_strategy: 'hierarchical',
            page_number: 1,
            metadata: { category: 'security', language: 'en' },
          },
          {
            chunk_id: 'chunk_003',
            text: 'For additional security, enable two-factor authentication (2FA) in your account settings. We support authenticator apps like Google Authenticator and hardware security keys.',
            similarity_score: 0.78,
            source_uri: 'docs/security/2fa-setup.md',
            chunk_strategy: 'semantic',
            page_number: 2,
            metadata: { category: 'security', language: 'en' },
          },
        ],
        stages: [
          { stage_name: 'rewrite', latency_ms: 85, status: 'completed' },
          { stage_name: 'embedding', latency_ms: 120, status: 'completed' },
          { stage_name: 'dense_search', latency_ms: 230, score: 0.89, status: 'completed' },
          { stage_name: 'bm25', latency_ms: 45, score: 0.82, status: 'completed' },
          { stage_name: 'hybrid_merge', latency_ms: 30, status: 'completed' },
          { stage_name: 'reranker', latency_ms: 180, score: 0.92, status: 'completed' },
          { stage_name: 'compression', latency_ms: 95, status: 'completed' },
          { stage_name: 'final_context', latency_ms: 15, status: 'completed' },
        ],
        metrics: {
          total_latency_ms: 800,
          retrieval_time_ms: 275,
          rewrite_time_ms: 85,
          embedding_time_ms: 120,
          search_time_ms: 230,
          rerank_time_ms: 180,
          compression_time_ms: 95,
          retrieved_tokens: 342,
        },
        x_trace_id: 'trace_018fcf7c-0d73-7e8a-b4f5-5e4f8f3a1b2c',
      };

      setResult(mockResult);
    } catch (error) {
      console.error('Retrieval failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
          Retrieval Explorer
        </h1>
        <p className="text-sm md:text-base text-[#94A3B8]">
          Inspect every stage of the retrieval pipeline — from query rewrite to final context delivery
        </p>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6">
        {/* Query Panel */}
        <QueryPanel onExecute={handleExecuteRetrieval} isLoading={isLoading} />

        {/* Results Section - Only shown after query execution */}
        {result && (
          <>
            {/* Retrieval Pipeline Visualization */}
            <RetrievalPipeline stages={result.stages} isLoading={isLoading} />

            {/* Search Results */}
            <SearchResults
              chunks={result.chunks}
              originalQuery={result.original_query}
              rewrittenQuery={result.rewritten_query}
            />

            {/* Metrics Dashboard */}
            <MetricsDashboard metrics={result.metrics} />

            {/* Debug Panel - Collapsible */}
            <DebugPanel result={result} />
          </>
        )}
      </div>
    </div>
  );
}
