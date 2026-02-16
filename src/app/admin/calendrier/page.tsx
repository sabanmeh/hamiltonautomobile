import { Calendar, CalendarDays, Clock, AlertTriangle } from "lucide-react";
import {
  getCalendarStats,
  getAppointments,
  getAppointmentTypes,
  getAdvisorsForCalendar,
} from "@/lib/queries/calendar";
import { PageHeader } from "@/components/admin/shared/PageHeader";
import { StatCard } from "@/components/admin/shared/StatCard";
import { CalendarView } from "@/components/admin/calendar/CalendarView";

export default async function CalendrierPage() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const [stats, appointments, appointmentTypes, advisors] = await Promise.all([
    getCalendarStats(),
    getAppointments({ startDate: startOfMonth, endDate: endOfMonth }),
    getAppointmentTypes(),
    getAdvisorsForCalendar(),
  ]);

  // Serialize Prisma data for client components
  const serializedAppointments = JSON.parse(JSON.stringify(appointments));
  const serializedTypes = JSON.parse(JSON.stringify(appointmentTypes));
  const serializedAdvisors = JSON.parse(JSON.stringify(advisors));

  return (
    <div>
      <PageHeader
        title="Calendrier"
        description="Gestion des rendez-vous"
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Aujourd'hui"
          value={stats.todayAppointments}
          icon={Calendar}
        />
        <StatCard
          title="Cette semaine"
          value={stats.weekAppointments}
          icon={CalendarDays}
        />
        <StatCard
          title="Taches en attente"
          value={stats.pendingTasks}
          icon={Clock}
        />
        <StatCard
          title="Taches en retard"
          value={stats.overdueTasks}
          icon={AlertTriangle}
        />
      </div>

      {/* Calendar */}
      <CalendarView
        appointments={serializedAppointments}
        appointmentTypes={serializedTypes}
        advisors={serializedAdvisors}
      />
    </div>
  );
}
