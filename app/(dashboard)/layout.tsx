import { AppShell } from "@/components/app-shell";
import { requireTenantProfile } from "@/lib/auth";
import { getUnreadNotificationCount } from "@/lib/data";
export const dynamic="force-dynamic";
export default async function DashboardLayout({children}:{children:React.ReactNode}){ const profile=await requireTenantProfile(); const unreadCount=await getUnreadNotificationCount(); return <AppShell profile={profile} unreadCount={unreadCount}>{children}</AppShell>; }
