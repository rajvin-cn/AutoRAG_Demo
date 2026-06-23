import { redirect } from "next/navigation";

/** Root route → dashboard. (Auth-aware redirect lands in E-9.) */
export default function HomePage() {
  redirect("/dashboard");
}
