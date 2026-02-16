"use client";

import {
  Plus,
  Pencil,
  Trash2,
  ArrowRightLeft,
  Activity,
  FileText,
  Eye,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/admin/shared/EmptyState";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ActivityUser {
  firstName: string;
  lastName: string;
}

interface ActivityItem {
  id: string;
  action: string;
  description: string;
  createdAt: Date | string;
  user?: ActivityUser | null;
}

interface ActivityFeedProps {
  activities: ActivityItem[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const actionIconMap: Record<string, { icon: typeof Plus; className: string }> = {
  create: { icon: Plus, className: "bg-green-100 text-green-600" },
  update: { icon: Pencil, className: "bg-blue-100 text-blue-600" },
  delete: { icon: Trash2, className: "bg-red-100 text-red-600" },
  status_change: { icon: ArrowRightLeft, className: "bg-amber-100 text-amber-600" },
  view: { icon: Eye, className: "bg-gray-100 text-gray-600" },
  document: { icon: FileText, className: "bg-purple-100 text-purple-600" },
};

function getActionIcon(action: string) {
  return actionIconMap[action] ?? { icon: Activity, className: "bg-gray-100 text-gray-500" };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <Card className="border-admin-border">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-admin-text-primary">
          Activite recente
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="Aucune activite"
            description="Les actions recentes sur les vehicules apparaitront ici."
          />
        ) : (
          <div className="space-y-1">
            {activities.map((activity) => {
              const { icon: Icon, className: iconClassName } = getActionIcon(
                activity.action
              );
              const createdAt =
                typeof activity.createdAt === "string"
                  ? new Date(activity.createdAt)
                  : activity.createdAt;

              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 rounded-lg p-3 hover:bg-admin-bg-subtle transition-colors"
                >
                  {/* Icon */}
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                      iconClassName
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-admin-text-primary leading-snug">
                      {activity.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {activity.user && (
                        <span className="text-xs font-medium text-admin-text-secondary">
                          {activity.user.firstName} {activity.user.lastName}
                        </span>
                      )}
                      <span className="text-xs text-admin-text-muted">
                        {formatDistanceToNow(createdAt, {
                          addSuffix: true,
                          locale: fr,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
