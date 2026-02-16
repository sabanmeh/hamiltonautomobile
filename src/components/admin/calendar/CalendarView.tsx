"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import type {
  EventClickArg,
  EventDropArg,
  EventContentArg,
} from "@fullcalendar/core";
import type { DateClickArg, EventResizeDoneArg } from "@fullcalendar/interaction";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { rescheduleAppointment } from "@/lib/actions/calendar";
import { AppointmentDialog } from "./AppointmentDialog";
import { AppointmentDetail } from "./AppointmentDetail";

interface Appointment {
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
}

interface CalendarViewProps {
  appointments: Appointment[];
  appointmentTypes: Array<{
    id: string;
    name: string;
    color: string;
    duration: number;
  }>;
  advisors: Array<{ id: string; firstName: string; lastName: string }>;
}

export function CalendarView({
  appointments,
  appointmentTypes,
  advisors,
}: CalendarViewProps) {
  const router = useRouter();
  const calendarRef = useRef<FullCalendar>(null);

  const [selectedAdvisorId, setSelectedAdvisorId] = useState<string>("all");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [defaultDate, setDefaultDate] = useState<Date | undefined>(undefined);

  // Filter appointments by advisor
  const filteredAppointments =
    selectedAdvisorId === "all"
      ? appointments
      : appointments.filter((a) => a.advisor.id === selectedAdvisorId);

  // Map to FullCalendar events
  const events = filteredAppointments.map((appointment) => ({
    id: appointment.id,
    title: appointment.isTimeBlock
      ? appointment.timeBlockLabel || appointment.title
      : appointment.title,
    start: appointment.startTime,
    end: appointment.endTime,
    allDay: appointment.isAllDay,
    backgroundColor: appointment.type.color,
    borderColor: appointment.type.color,
    extendedProps: { ...appointment },
  }));

  // Handle event drag/drop reschedule
  const handleEventDrop = useCallback(
    async (info: EventDropArg) => {
      const { event } = info;
      const startTime = event.start?.toISOString();
      const endTime = event.end?.toISOString();

      if (!startTime || !endTime) {
        info.revert();
        return;
      }

      const result = await rescheduleAppointment(event.id, startTime, endTime);

      if (result.success) {
        toast.success("Rendez-vous deplace avec succes");
        router.refresh();
      } else {
        toast.error(result.error || "Erreur lors du deplacement");
        info.revert();
      }
    },
    [router]
  );

  // Handle event resize
  const handleEventResize = useCallback(
    async (info: EventResizeDoneArg) => {
      const { event } = info;
      const startTime = event.start?.toISOString();
      const endTime = event.end?.toISOString();

      if (!startTime || !endTime) {
        info.revert();
        return;
      }

      const result = await rescheduleAppointment(event.id, startTime, endTime);

      if (result.success) {
        toast.success("Duree du rendez-vous modifiee");
        router.refresh();
      } else {
        toast.error(result.error || "Erreur lors de la modification");
        info.revert();
      }
    },
    [router]
  );

  // Handle event click (show details)
  const handleEventClick = useCallback((info: EventClickArg) => {
    const appointment = info.event.extendedProps as Appointment;
    setSelectedAppointment({
      ...appointment,
      id: info.event.id,
    });
    setDetailOpen(true);
  }, []);

  // Handle date click (create new appointment)
  const handleDateClick = useCallback((info: DateClickArg) => {
    setDefaultDate(info.date);
    setCreateDialogOpen(true);
  }, []);

  // Open edit dialog from detail view
  const handleEditFromDetail = useCallback(() => {
    setDetailOpen(false);
    setEditDialogOpen(true);
  }, []);

  const handleSuccess = useCallback(() => {
    router.refresh();
  }, [router]);

  // Custom event content rendering
  const renderEventContent = useCallback((eventInfo: EventContentArg) => {
    const appointment = eventInfo.event.extendedProps as Appointment;
    const isListView = eventInfo.view.type === "listWeek";

    if (isListView) {
      return (
        <div className="flex items-center gap-2">
          <span className="font-medium">{eventInfo.event.title}</span>
          <span className="text-xs text-admin-text-secondary">
            {appointment.type.name}
          </span>
          {appointment.client && (
            <span className="text-xs text-admin-text-secondary">
              - {appointment.client.firstName} {appointment.client.lastName}
            </span>
          )}
        </div>
      );
    }

    return (
      <div className="overflow-hidden px-1 py-0.5 text-xs leading-tight">
        <div className="font-medium truncate">{eventInfo.event.title}</div>
        {appointment.client && (
          <div className="truncate opacity-80">
            {appointment.client.firstName} {appointment.client.lastName}
          </div>
        )}
      </div>
    );
  }, []);

  return (
    <div>
      {/* Advisor filter */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-admin-text-secondary">
            Conseiller :
          </label>
          <Select
            value={selectedAdvisorId}
            onValueChange={setSelectedAdvisorId}
          >
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Tous les conseillers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les conseillers</SelectItem>
              {advisors.map((advisor) => (
                <SelectItem key={advisor.id} value={advisor.id}>
                  {advisor.firstName} {advisor.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Calendar wrapper */}
      <div className="rounded-xl border border-admin-border bg-white p-4 shadow-sm calendar-admin">
        <FullCalendar
          ref={calendarRef}
          plugins={[
            dayGridPlugin,
            timeGridPlugin,
            interactionPlugin,
            listPlugin,
          ]}
          initialView="dayGridMonth"
          locale="fr"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
          }}
          buttonText={{
            today: "Aujourd'hui",
            month: "Mois",
            week: "Semaine",
            day: "Jour",
            list: "Liste",
          }}
          events={events}
          editable={true}
          selectable={true}
          selectMirror={true}
          dayMaxEvents={true}
          weekends={true}
          nowIndicator={true}
          eventDrop={handleEventDrop}
          eventResize={handleEventResize}
          eventClick={handleEventClick}
          dateClick={handleDateClick}
          eventContent={renderEventContent}
          height="calc(100vh - 320px)"
          slotMinTime="07:00:00"
          slotMaxTime="20:00:00"
          slotDuration="00:30:00"
          allDayText="Journee"
          noEventsText="Aucun rendez-vous"
          moreLinkText={(n) => `+${n} autres`}
          firstDay={1}
        />
      </div>

      {/* Create appointment dialog */}
      <AppointmentDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        mode="create"
        defaultDate={defaultDate}
        appointmentTypes={appointmentTypes}
        advisors={advisors}
        onSuccess={handleSuccess}
      />

      {/* Edit appointment dialog */}
      {selectedAppointment && (
        <AppointmentDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          mode="edit"
          appointment={selectedAppointment}
          appointmentTypes={appointmentTypes}
          advisors={advisors}
          onSuccess={handleSuccess}
        />
      )}

      {/* Appointment detail view */}
      {selectedAppointment && (
        <AppointmentDetail
          open={detailOpen}
          onOpenChange={setDetailOpen}
          appointment={selectedAppointment}
          onEdit={handleEditFromDetail}
          onSuccess={handleSuccess}
        />
      )}

      {/* Calendar admin theme styles */}
      <style jsx global>{`
        .calendar-admin .fc {
          --fc-border-color: #e5e7eb;
          --fc-button-bg-color: #2563eb;
          --fc-button-border-color: #2563eb;
          --fc-button-hover-bg-color: #1d4ed8;
          --fc-button-hover-border-color: #1d4ed8;
          --fc-button-active-bg-color: #1e40af;
          --fc-button-active-border-color: #1e40af;
          --fc-today-bg-color: #eff6ff;
          --fc-neutral-bg-color: #f9fafb;
          --fc-page-bg-color: #ffffff;
          --fc-event-text-color: #ffffff;
          font-family: inherit;
        }

        .calendar-admin .fc .fc-toolbar-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: #111827;
        }

        .calendar-admin .fc .fc-button {
          font-size: 0.875rem;
          font-weight: 500;
          padding: 0.375rem 0.75rem;
          border-radius: 0.375rem;
          transition: all 150ms ease;
        }

        .calendar-admin .fc .fc-button:not(.fc-button-active):not(:hover) {
          background-color: #ffffff;
          border-color: #e5e7eb;
          color: #374151;
        }

        .calendar-admin .fc .fc-button-active,
        .calendar-admin .fc .fc-button:hover {
          background-color: #2563eb !important;
          border-color: #2563eb !important;
          color: #ffffff !important;
        }

        .calendar-admin .fc .fc-button:focus {
          box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2);
        }

        .calendar-admin .fc .fc-col-header-cell {
          padding: 0.5rem 0;
          font-weight: 600;
          font-size: 0.75rem;
          text-transform: uppercase;
          color: #6b7280;
          background-color: #f9fafb;
        }

        .calendar-admin .fc .fc-daygrid-day-number {
          font-size: 0.875rem;
          color: #374151;
          padding: 0.375rem 0.5rem;
        }

        .calendar-admin .fc .fc-daygrid-day.fc-day-today .fc-daygrid-day-number {
          background-color: #2563eb;
          color: #ffffff;
          border-radius: 9999px;
          width: 1.75rem;
          height: 1.75rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .calendar-admin .fc .fc-event {
          border-radius: 0.25rem;
          font-size: 0.75rem;
          cursor: pointer;
          border-width: 0;
          border-left-width: 3px;
        }

        .calendar-admin .fc .fc-event:hover {
          opacity: 0.9;
          filter: brightness(0.95);
        }

        .calendar-admin .fc .fc-timegrid-slot {
          height: 2.5rem;
        }

        .calendar-admin .fc .fc-timegrid-slot-label-cushion {
          font-size: 0.75rem;
          color: #6b7280;
        }

        .calendar-admin .fc .fc-list-event:hover td {
          background-color: #f3f4f6;
        }

        .calendar-admin .fc .fc-list-day-cushion {
          background-color: #f9fafb;
          font-weight: 600;
          color: #111827;
        }

        .calendar-admin .fc .fc-scrollgrid {
          border-radius: 0.5rem;
          overflow: hidden;
        }

        .calendar-admin .fc .fc-more-link {
          color: #2563eb;
          font-weight: 500;
          font-size: 0.75rem;
        }

        .calendar-admin .fc .fc-now-indicator-line {
          border-color: #ef4444;
        }

        .calendar-admin .fc .fc-now-indicator-arrow {
          border-color: #ef4444;
        }
      `}</style>
    </div>
  );
}
