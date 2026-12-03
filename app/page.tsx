import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const profile = await getSessionProfile();
  redirect(profile ? (profile.role === "viewer" ? "/my-dashboard" : "/dashboard") : "/login");
}
