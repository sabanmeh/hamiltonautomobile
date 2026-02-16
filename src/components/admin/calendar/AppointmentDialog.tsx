"use client";

import { useState, useEffect, useTransition } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { createAppointment, updateAppointment } from "@/lib/actions/calendar";
import { AppointmentStatus } from "@/generated/prisma/enums";

interface AppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  appointment?: {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    isAllDay: boolean;
    status: string;
    type: { id: string; name: string; color: string };
    advisor: { id: string; firstName: string; lastName: string };
    client: { id: string; firstName: string; lastName: string } | null;
    vehicle: { brand: string; model: string } | null;
    location: string | null;
    notes: string | null;
  };
  defaultDate?: Date;
  appointmentTypes: Array<{
    id: string;
    name: string;
    color: string;
    duration: number;
  }>;
  advisors: Array<{ id: string; firstName: string; lastName: string }>;
  onSuccess?: () => void;
}

function formatDateForInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTimeForInput(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function addMinutesToTime(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const totalMinutes = h * 60 + m + minutes;
  const newH = Math.floor(totalMinutes / 60) % 24;
  const newM = totalMinutes % 60;
  return `${String(newH).padStart(2, "0")}:${String(newM).padStart(2, "0")}`;
}

const STATUS_LABELS: Record<string, string> = {
  [AppointmentStatus.SCHEDULED]: "Planifie",
  [AppointmentStatus.CONFIRMED]: "Confirme",
  [AppointmentStatus.COMPLETED]: "Termine",
  [AppointmentStatus.CANCELLED]: "Annule",
  [AppointmentStatus.NO_SHOW]: "Absent",
};

export function AppointmentDialog({
  open,
  onOpenChange,
  mode,
  appointment,
  defaultDate,
  appointmentTypes,
  advisors,
  onSuccess,
}: AppointmentDialogProps) {
  const [isPending, startTransition] = useTransition();

  // Form state
  const [title, setTitle] = useState("");
  const [typeId, setTypeId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [isAllDay, setIsAllDay] = useState(false);
  const [advisorId, setAdvisorId] = useState("");
  const [clientId, setClientId] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<string>(AppointmentStatus.SCHEDULED);

  // Initialize form values when dialog opens or appointment changes
  useEffect(() => {
    if (!open) return;

    if (mode === "edit" && appointment) {
      const startDate = new Date(appointment.startTime);
      const endDate = new Date(appointment.endTime);

      setTitle(appointment.title || "");
      setTypeId(appointment.type?.id || "");
      setDate(formatDateForInput(startDate));
      setStartTime(formatTimeForInput(startDate));
      setEndTime(formatTimeForInput(endDate));
      setIsAllDay(appointment.isAllDay || false);
      setAdvisorId(appointment.advisor?.id || "");
      setClientId(appointment.client?.id || "");
      setLocation(appointment.location || "");
      setNotes(appointment.notes || "");
      setStatus(appointment.status || AppointmentStatus.SCHEDULED);
    } else {
      // Create mode - reset form
      const dateValue = defaultDate
        ? formatDateForInput(defaultDate)
        : formatDateForInput(new Date());
      const timeValue = defaultDate
        ? formatTimeForInput(defaultDate)
        : "09:00";

      setTitle("");
      setTypeId(appointmentTypes.length > 0 ? appointmentTypes[0].id : "");
      setDate(dateValue);
      setStartTime(timeValue);
      setEndTime(addMinutesToTime(timeValue, 60));
      setIsAllDay(false);
      setAdvisorId(advisors.length > 0 ? advisors[0].id : "");
      setClientId("");
      setLocation("");
      setNotes("");
      setStatus(AppointmentStatus.SCHEDULED);
    }
  }, [open, mode, appointment, defaultDate, appointmentTypes, advisors]);

  // Auto-adjust endTime when type changes
  useEffect(() => {
    if (!typeId) return;
    const selectedType = appointmentTypes.find((t) => t.id === typeId);
    if (selectedType && startTime) {
      setEndTime(addMinutesToTime(startTime, selectedType.duration));
    }
  }, [typeId, startTime, appointmentTypes]);

  const handleSubmit = () => {
    if (!title.trim()) {
      toast.error("Le titre est requis");
      return;
    }
    if (!typeId) {
      toast.error("Le type de rendez-vous est requis");
      return;
    }
    if (!date) {
      toast.error("La date est requise");
      return;
    }
    if (!advisorId) {
      toast.error("Le conseiller est requis");
      return;
    }

    const startDateTime = isAllDay
      ? new Date(`${date}T00:00:00`)
      : new Date(`${date}T${startTime}:00`);

    const endDateTime = isAllDay
      ? new Date(`${date}T23:59:59`)
      : new Date(`${date}T${endTime}:00`);

    if (!isAllDay && endDateTime <= startDateTime) {
      toast.error("L'heure de fin doit etre apres l'heure de debut");
      return;
    }

    const formData: Record<string, unknown> = {
      title: title.trim(),
      typeId,
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
      isAllDay,
      advisorId,
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
      status,
    };

    if (clientId.trim()) {
      formData.clientId = clientId.trim();
    }

    startTransition(async () => {
      const result =
        mode === "edit" && appointment
          ? await updateAppointment(appointment.id, formData)
          : await createAppointment(formData);

      if (result.success) {
        toast.success(
          mode === "edit"
            ? "Rendez-vous mis a jour avec succes"
            : "Rendez-vous cree avec succes"
        );
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(result.error || "Une erreur est survenue");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "edit"
              ? "Modifier le rendez-vous"
              : "Nouveau rendez-vous"}
          </DialogTitle>
          <DialogDescription>
            {mode === "edit"
              ? "Modifiez les details du rendez-vous"
              : "Remplissez les informations pour creer un nouveau rendez-vous"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="appointment-title">Titre</Label>
            <Input
              id="appointment-title"
              placeholder="Titre du rendez-vous"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Type */}
          <div className="space-y-2">
            <Label>Type de rendez-vous</Label>
            <Select value={typeId} onValueChange={setTypeId}>
              <SelectTrigger>
                <SelectValue placeholder="Choisir un type" />
              </SelectTrigger>
              <SelectContent>
                {appointmentTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: type.color }}
                      />
                      <span>{type.name}</span>
                      <span className="text-xs text-admin-text-secondary">
                        ({type.duration} min)
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="appointment-date">Date</Label>
            <Input
              id="appointment-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          {/* All Day toggle */}
          <div className="flex items-center justify-between">
            <Label htmlFor="appointment-allday">Toute la journee</Label>
            <Switch
              id="appointment-allday"
              checked={isAllDay}
              onCheckedChange={setIsAllDay}
            />
          </div>

          {/* Time inputs (hidden when all day) */}
          {!isAllDay && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="appointment-start">Heure de debut</Label>
                <Input
                  id="appointment-start"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="appointment-end">Heure de fin</Label>
                <Input
                  id="appointment-end"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Advisor */}
          <div className="space-y-2">
            <Label>Conseiller</Label>
            <Select value={advisorId} onValueChange={setAdvisorId}>
              <SelectTrigger>
                <SelectValue placeholder="Choisir un conseiller" />
              </SelectTrigger>
              <SelectContent>
                {advisors.map((advisor) => (
                  <SelectItem key={advisor.id} value={advisor.id}>
                    {advisor.firstName} {advisor.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Client ID (optional) */}
          <div className="space-y-2">
            <Label htmlFor="appointment-client">
              ID Client{" "}
              <span className="text-admin-text-secondary font-normal">
                (optionnel)
              </span>
            </Label>
            <Input
              id="appointment-client"
              placeholder="Identifiant du client"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="appointment-location">
              Lieu{" "}
              <span className="text-admin-text-secondary font-normal">
                (optionnel)
              </span>
            </Label>
            <Input
              id="appointment-location"
              placeholder="Lieu du rendez-vous"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="appointment-notes">
              Notes{" "}
              <span className="text-admin-text-secondary font-normal">
                (optionnel)
              </span>
            </Label>
            <Textarea
              id="appointment-notes"
              placeholder="Notes additionnelles..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          {/* Status (edit mode only) */}
          {mode === "edit" && (
            <div className="space-y-2">
              <Label>Statut</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un statut" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "edit" ? "Enregistrer" : "Creer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
