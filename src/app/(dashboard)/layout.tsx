import { getCurrentUserAndProfile } from "@/lib/supabase/current-user";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await getCurrentUserAndProfile();

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#FDF2F8] md:flex-row">
      <DashboardSidebar
        userName={profile?.full_name}
        userPhone={profile?.phone}
        userRole={profile?.role}
      />
      <main className="min-w-0 flex-1 p-4 pb-24 sm:p-8 md:pb-10 lg:p-10">
        {children}
      </main>
    </div>
  );
}
