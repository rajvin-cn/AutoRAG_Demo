import { AppShell } from "@/components/layout/AppShell";
import { ChatPageClient } from "@/components/chat/ChatPageClient";

export default function ChatPage() {
  return (
    <AppShell title="AI Chat Playground">
      <ChatPageClient />
    </AppShell>
  );
}
