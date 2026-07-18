"use client";

import { useState } from "react";
import { UserPlus, UserX } from "lucide-react";
import { SettingsCard } from "./SettingsCard";

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "invited" | "disabled";
  lastLogin: string;
}

const DEMO_MEMBERS: Member[] = [
  { id: "u1", name: "Mahesh Kumar",   email: "aiwithemkay@gmail.com",  role: "Platform Admin",   status: "active",  lastLogin: "2026-07-04" },
  { id: "u2", name: "Bhavesh Patel",  email: "bhavesh@autorag.ai",     role: "Platform Admin",   status: "active",  lastLogin: "2026-07-04" },
  { id: "u3", name: "Saurabh Kumar",  email: "saurabh@autorag.ai",     role: "AI Engineer",      status: "active",  lastLogin: "2026-07-04" },
  { id: "u4", name: "Mrityunjay",     email: "mrityunjay@autorag.ai",  role: "AI Engineer",      status: "active",  lastLogin: "2026-07-03" },
  { id: "u5", name: "Ashish Singh",   email: "ashish@autorag.ai",      role: "ML Engineer",      status: "active",  lastLogin: "2026-07-02" },
];

const ROLE_COLORS: Record<string, string> = {
  "Platform Admin":    "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  "Organization Admin":"bg-purple-500/10 text-purple-600 dark:text-purple-400",
  "AI Engineer":       "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  "ML Engineer":       "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  "Reviewer":          "bg-gray-500/10 text-slate-300 dark:text-slate-500",
};

/** /settings/members — Chapter 26.9 User Management. */
export function MembersPanel() {
  const [members] = useState<Member[]>(DEMO_MEMBERS);
  const [inviteEmail, setInviteEmail] = useState("");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Members</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Manage team members, roles, and access control.
        </p>
      </div>

      <SettingsCard title="Invite Member">
        <div className="flex gap-2">
          <input
            type="email"
            placeholder="engineer@company.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            className="flex h-9 flex-1 rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
          <button className="flex items-center gap-2 rounded-md bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 transition-colors">
            <UserPlus className="h-4 w-4" />
            Invite
          </button>
        </div>
      </SettingsCard>

      <SettingsCard title="Team Members">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-2 font-medium pr-4">Name</th>
                <th className="pb-2 font-medium pr-4">Email</th>
                <th className="pb-2 font-medium pr-4">Role</th>
                <th className="pb-2 font-medium pr-4">Status</th>
                <th className="pb-2 font-medium pr-4">Last Login</th>
                <th className="pb-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {members.map((m) => (
                <tr key={m.id} className="group">
                  <td className="py-3 pr-4 font-medium">{m.name}</td>
                  <td className="py-3 pr-4 text-muted-foreground font-mono text-xs">{m.email}</td>
                  <td className="py-3 pr-4">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${ROLE_COLORS[m.role] ?? "bg-muted text-muted-foreground"}`}>
                      {m.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium ${
                      m.status === "active" ? "text-green-600 dark:text-green-400" : "text-muted-foreground"
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${m.status === "active" ? "bg-green-500" : "bg-gray-400"}`} />
                      {m.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 tabular-nums text-muted-foreground">{m.lastLogin}</td>
                  <td className="py-3">
                    <button
                      aria-label="Remove member"
                      className="opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive/80 transition-opacity"
                    >
                      <UserX className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SettingsCard>
    </div>
  );
}
