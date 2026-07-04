"use client";

import { useState } from "react";
import { SettingsCard } from "./SettingsCard";

/** /settings/profile — Chapter 26.7 General + personal user settings. */
export function ProfilePanel() {
  const [name, setName] = useState("Mahesh Kumar");
  const [email, setEmail] = useState("aiwithemkay@gmail.com");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Profile</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your personal account details and preferences.
        </p>
      </div>

      <SettingsCard title="Personal Information" description="Your display name and contact email.">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-1.5">
            <label className="text-sm font-medium" htmlFor="full-name">
              Full Name
            </label>
            <input
              id="full-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-sm font-medium" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-sm font-medium" htmlFor="timezone">
              Timezone
            </label>
            <select
              id="timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York (ET)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
            </select>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="rounded-md bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              Save Changes
            </button>
            {saved && (
              <span className="text-sm text-green-500 font-medium">Saved!</span>
            )}
          </div>
        </form>
      </SettingsCard>

      <SettingsCard title="Password" description="Update your account password.">
        <div className="space-y-3">
          <div className="grid gap-1.5">
            <label className="text-sm font-medium" htmlFor="current-pw">
              Current Password
            </label>
            <input
              id="current-pw"
              type="password"
              placeholder="••••••••"
              className="flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-sm font-medium" htmlFor="new-pw">
              New Password
            </label>
            <input
              id="new-pw"
              type="password"
              placeholder="••••••••"
              className="flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>
          <button
            type="button"
            className="mt-1 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
          >
            Update Password
          </button>
        </div>
      </SettingsCard>
    </div>
  );
}
