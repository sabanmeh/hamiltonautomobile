"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { AdminSidebarMobile } from "./AdminSidebar";

const pageLabels: Record<string, string> = {
  "/admin/dashboard": "Tableau de bord",
  "/admin/vehicules": "Vehicules",
  "/admin/crm": "CRM",
  "/admin/calendrier": "Calendrier",
  "/admin/documents": "Documents",
  "/admin/equipe": "Equipe",
  "/admin/rapports": "Rapports",
  "/admin/finances": "Finances",
  "/admin/emails": "Emails",
  "/admin/parametres": "Parametres",
};

function getPageTitle(pathname: string): string {
  // Check exact match first
  if (pageLabels[pathname]) return pageLabels[pathname];

  // Check prefix match for nested pages (e.g. /admin/vehicules/123)
  const match = Object.entries(pageLabels).find(([path]) =>
    pathname.startsWith(path + "/")
  );
  return match ? match[1] : "Administration";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

interface AdminTopBarProps {
  sidebarCollapsed: boolean;
  userName: string;
  userEmail: string;
}

export function AdminTopBar({
  sidebarCollapsed,
  userName,
  userEmail,
}: AdminTopBarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pageTitle = getPageTitle(pathname);
  const initials = getInitials(userName);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-30 h-16 bg-white border-b border-admin-border flex items-center px-4 lg:px-8 transition-all duration-300",
          sidebarCollapsed ? "lg:ml-[72px]" : "lg:ml-[260px]"
        )}
      >
        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden mr-3"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Page title (breadcrumb style) */}
        <div className="flex-1">
          <h2 className="text-lg font-medium text-admin-text-primary">
            {pageTitle}
          </h2>
        </div>

        {/* User section */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-admin-text-primary">
              {userName}
            </p>
            <p className="text-xs text-admin-text-muted">{userEmail}</p>
          </div>

          {/* User avatar */}
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-admin-primary text-white text-sm font-semibold">
            {initials}
          </div>

          {/* Logout */}
          <a
            href="/api/auth/signout"
            className="inline-flex items-center gap-1.5 text-sm text-admin-text-secondary hover:text-admin-text-primary transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Deconnexion</span>
          </a>
        </div>
      </header>

      {/* Mobile sidebar sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="w-[280px] p-0 border-0 bg-admin-sidebar-bg [&>button]:text-white [&>button]:hover:text-white"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <AdminSidebarMobile onClose={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
