"use client";

import { MessageSquare } from "lucide-react";

interface MarketingChatLauncherProps {
  onClick: () => void;
}

export function MarketingChatLauncher({ onClick }: MarketingChatLauncherProps) {
  return (
    <button
      onClick={onClick}
      aria-label="Try AutoRAG marketing chat"
      className="fixed bottom-6 right-6 z-40 p-4 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-xl shadow-orange-500/30 border border-orange-400/50 transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer flex items-center justify-center group"
    >
      <MessageSquare className="w-5 h-5 transition-transform group-hover:-translate-y-0.5" />
    </button>
  );
}
