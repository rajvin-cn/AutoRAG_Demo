import React from 'react';

export const metadata = {
  title: '🛡️ AutoRAG Architect Dashboard',
  description: 'Enterprise multi-agent RAG visualization and evaluation console.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          fontFamily:
            "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif",
          background: '#0a0a0c',
          color: '#f8f9fa',
        }}
      >
        {children}
      </body>
    </html>
  );
}
