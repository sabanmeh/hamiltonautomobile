import { type LucideIcon } from "lucide-react";
import { type ReactNode } from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-admin-bg-subtle mb-4">
        <Icon className="h-6 w-6 text-admin-text-muted" />
      </div>
      <h3 className="text-lg font-medium text-admin-text-primary mb-1">
        {title}
      </h3>
      <p className="text-sm text-admin-text-secondary text-center max-w-sm mb-6">
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
}
