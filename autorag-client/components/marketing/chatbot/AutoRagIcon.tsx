"use client";

interface AutoRagIconProps {
  size?: number;
  thinking?: boolean;
  showNotificationBadge?: boolean;
  className?: string;
}

/**
 * Squircle-framed AutoRAG assistant mark: gradient chat bubble containing a
 * small "A"-shaped neural graph (User Prompt -> Retrieval Core -> AI Model),
 * used for the chatbot header, its launcher button, and the Hero CTA.
 */
export function AutoRagIcon({ size = 44, thinking = false, showNotificationBadge = false, className = "" }: AutoRagIconProps) {
  return (
    <div
      className={`relative inline-flex shrink-0 transition-transform duration-200 ease-out hover:scale-[1.03] hover:-translate-y-0.5 active:scale-[0.96] ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className={thinking ? "animate-pulse" : ""}
        style={{ filter: "drop-shadow(0 0 10px rgba(249, 115, 22, 0.35))" }}
      >
        <defs>
          <linearGradient id="autorag-icon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFB347" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
        </defs>

        {/* Squircle canvas */}
        <rect x="1" y="1" width="62" height="62" rx="19" fill="url(#autorag-icon-grad)" />

        {/* Geometric chat bubble, lower-left tail */}
        <path
          d="M14 20 h36 a4 4 0 0 1 4 4 v16 a4 4 0 0 1 -4 4 H24 l-8 7 v-7 h-2 a4 4 0 0 1 -4 -4 v-16 a4 4 0 0 1 4 -4 Z"
          fill="none"
          stroke="white"
          strokeWidth="2.75"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* "A"-shaped neural graph: User Prompt -> Retrieval Core -> AI Model */}
        <line x1="32" y1="24" x2="24" y2="36" stroke="white" strokeWidth="1.5" strokeOpacity="0.85" />
        <line x1="32" y1="24" x2="40" y2="36" stroke="white" strokeWidth="1.5" strokeOpacity="0.85" />
        <line x1="27" y1="31.5" x2="37" y2="31.5" stroke="white" strokeWidth="1.5" strokeOpacity="0.85" />

        <circle cx="24" cy="36" r="2.4" fill="white" />
        <circle cx="40" cy="36" r="2.4" fill="white" />
        <circle cx="32" cy="24" r="2.6" fill="white" className={thinking ? "animate-ping" : ""} />

        {/* Central intelligence sparkle */}
        <path d="M32 18.5 l1.1 2.7 2.7 1.1 -2.7 1.1 -1.1 2.7 -1.1 -2.7 -2.7 -1.1 2.7 -1.1 Z" fill="white" />
      </svg>

      {showNotificationBadge && (
        <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-orange-500 border-2 border-slate-950 animate-pulse" />
      )}
    </div>
  );
}
