import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Toaster } from "sonner";
import { AdminShell } from "@/components/admin/layout/AdminShell";

type Props = {
  children: React.ReactNode;
};

export default async function AdminLayout({ children }: Props) {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/login");
  }

  return (
    <div className="min-h-screen bg-admin-bg text-admin-text-primary admin-scrollbar">
      <AdminShell
        userName={session.user.name ?? "Admin"}
        userEmail={session.user.email ?? ""}
      >
        {children}
      </AdminShell>
      <Toaster position="bottom-right" theme="light" />
    </div>
  );
}
