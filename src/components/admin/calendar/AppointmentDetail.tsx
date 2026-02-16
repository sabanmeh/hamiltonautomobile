"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Car,
  FileText,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import {
  deleteAppointment,
  updateAppointmentStatus,
} from "@/lib/actions/calendar";
import { AppointmentStatus } from "@/generated/prisma/enums";

interface AppointmentDetailProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment: {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    isAllDay: boolean;
    status: string;
    isTimeBlock: boolean;
    timeBlockLabel: string | null;
    type: { id: string; name: string; color: string };
    advisor: { id: string; firstName: string; lastName: string };
    client: { id: string; firstName: string; lastName: string } | null;
    vehicle: { brand: string; model: string } | null;
    location: string | null;
    notes: string | null;
    description: string | null;
  };
  onEdit: () => void;
  onSuccess?: () => void;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  [AppointmentStatus.SCHEDULED]: { label: "Planifie", variant: "secondary" },
  [AppointmentStatus.CONFIRMED]: { label: "Confirme", variant: "default" },
  [AppointmentStatus.COMPLETED]: { label: "Termine", variant: "default" },
  [AppointmentStatus.CANCELLED]: { label: "Annule", variant: "destructive" },
  [AppointmentStatus.NO_SHOW]: { label: "Absent", variant: "destructive" },
};

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("fr-CH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString("fr-CH", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AppointmentDetail({
  open,
  onOpenChange,
  appointment,
  onEdit,
  onSuccess,
}: AppointmentDetailProps) {
  const [isPending, startTransition] = useTransition();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const statusConfig = STATUS_CONFIG[appointment.status] || {
    label: appointment.status,
    variant: "secondary" as const,
  };

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteAppointment(appointment.id);
      if (result.success) {
        toast.success("Rendez-vous supprime avec succes");
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(result.error || "Erreur lors de la suppression");
      }
    });
  };

  const handleStatusChange = (newStatus: string) => {
    startTransition(async () => {
      const result = await updateAppointmentStatus(appointment.id, newStatus);
      if (result.success) {
        const statusLabel =
          STATUS_CONFIG[newStatus]?.label || newStatus;
        toast.success(`Statut mis a jour : ${statusLabel}`);
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(result.error || "Erreur lors de la mise a jour du statut");
      }
    });
  };

  const canComplete =
    appointment.status !== AppointmentStatus.COMPLETED &&
    appointment.status !== AppointmentStatus.CANCELLED;

  const canCancel =
    appointment.status !== AppointmentStatus.CANCELLED &&
    appointment.status !== AppointmentStatus.COMPLETED;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0 flex-1">
                <DialogTitle className="text-lg">
                  {appointment.title}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Details du rendez-vous
                </DialogDescription>
              </div>
            </div>
            {/* Type and Status badges */}
            <div className="flex items-center gap-2 pt-1">
              <Badge
                className="text-white"
                style={{ backgroundColor: appointment.type.color }}
              >
                {appointment.type.name}
              </Badge>
              <Badge variant={statusConfig.variant}>
                {statusConfig.label}
              </Badge>
            </div>
          </DialogHeader>

          <Separator />

          <div className="space-y-4">
            {/* Date & Time */}
            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 mt-0.5 text-admin-text-secondary shrink-0" />
              <div>
                <p className="text-sm font-medium text-admin-text-primary">
                  {formatDate(appointment.startTime)}
                </p>
                {!appointment.isAllDay && (
                  <p className="text-sm text-admin-text-secondary">
                    {formatTime(appointment.startTime)} -{" "}
                    {formatTime(appointment.endTime)}
                  </p>
                )}
                {appointment.isAllDay && (
                  <p className="text-sm text-admin-text-secondary">
                    Toute la journee
                  </p>
                )}
              </div>
            </div>

            {/* Advisor */}
            <div className="flex items-start gap-3">
              <User className="h-4 w-4 mt-0.5 text-admin-text-secondary shrink-0" />
              <div>
                <p className="text-xs text-admin-text-secondary">Conseiller</p>
                <p className="text-sm font-medium text-admin-text-primary">
                  {appointment.advisor.firstName} {appointment.advisor.lastName}
                </p>
              </div>
            </div>

            {/* Client */}
            {appointment.client && (
              <div className="flex items-start gap-3">
                <User className="h-4 w-4 mt-0.5 text-admin-text-secondary shrink-0" />
                <div>
                  <p className="text-xs text-admin-text-secondary">Client</p>
                  <Link
                    href={`/admin/crm/clients/${appointment.client.id}`}
                    className="text-sm font-medium text-admin-primary hover:underline"
                  >
                    {appointment.client.firstName}{" "}
                    {appointment.client.lastName}
                  </Link>
                </div>
              </div>
            )}

            {/* Vehicle */}
            {appointment.vehicle && (
              <div className="flex items-start gap-3">
                <Car className="h-4 w-4 mt-0.5 text-admin-text-secondary shrink-0" />
                <div>
                  <p className="text-xs text-admin-text-secondary">Vehicule</p>
                  <p className="text-sm font-medium text-admin-text-primary">
                    {appointment.vehicle.brand} {appointment.vehicle.model}
                  </p>
                </div>
              </div>
            )}

            {/* Location */}
            {appointment.location && (
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-0.5 text-admin-text-secondary shrink-0" />
                <div>
                  <p className="text-xs text-admin-text-secondary">Lieu</p>
                  <p className="text-sm text-admin-text-primary">
                    {appointment.location}
                  </p>
                </div>
              </div>
            )}

            {/* Notes */}
            {appointment.notes && (
              <div className="flex items-start gap-3">
                <FileText className="h-4 w-4 mt-0.5 text-admin-text-secondary shrink-0" />
                <div>
                  <p className="text-xs text-admin-text-secondary">Notes</p>
                  <p className="text-sm text-admin-text-primary whitespace-pre-wrap">
                    {appointment.notes}
                  </p>
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Edit button */}
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Pencil className="h-4 w-4" />
              Modifier
            </Button>

            {/* Delete button */}
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={() => setConfirmDeleteOpen(true)}
              disabled={isPending}
            >
              <Trash2 className="h-4 w-4" />
              Supprimer
            </Button>

            <div className="flex-1" />

            {/* Status actions */}
            {canComplete && (
              <Button
                size="sm"
                onClick={() =>
                  handleStatusChange(AppointmentStatus.COMPLETED)
                }
                disabled={isPending}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Terminer
              </Button>
            )}

            {canCancel && (
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() =>
                  handleStatusChange(AppointmentStatus.CANCELLED)
                }
                disabled={isPending}
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                Annuler RDV
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="Supprimer le rendez-vous"
        description={`Etes-vous sur de vouloir supprimer le rendez-vous "${appointment.title}" ? Cette action est irreversible.`}
        onConfirm={handleDelete}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </>
  );
}
