"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  Building2,
  Bell,
  KeyRound,
  Users,
  Palette,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SETTINGS_TABS = [
  { tab: "profile",       label: "Profile",        icon: User },
  { tab: "organization",  label: "Organization",   icon: Building2 },
  { tab: "members",       label: "Members",        icon: Users },
  { tab: "notifications", label: "Notifications",  icon: Bell },
  { tab: "api-keys",      label: "API Keys",       icon: KeyRound },
  { tab: "theme",         label: "Theme",          icon: Palette },
];

export function SettingsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-52 shrink-0">
      <nav className="flex flex-col gap-1">
        {SETTINGS_TABS.map(({ tab, label, icon: Icon }) => {
          const href = `/settings/${tab}`;
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={tab}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-orange-500/10 text-orange-500"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
