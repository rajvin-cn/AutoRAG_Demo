import { redirect } from "next/navigation";

/** Root route → login (middleware will forward to /dashboard if already authed). */
export default function HomePage() {
  redirect("/login");
}
