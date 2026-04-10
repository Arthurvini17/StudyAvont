"use client";

import { useEffect, useMemo } from "react";
import { useScheduleStore } from "@/store/schedule-store";
import { useAuthStore } from "@/store/auth-store";
import { ProgressCard } from "@/components/dashboard/progress-card";
import { StatsCard } from "@/components/dashboard/stats-card";
import { TodayTasks } from "@/components/dashboard/today-tasks";
import { ProgressChart } from "@/components/dashboard/progress-chart";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { format, isToday, parseISO, startOfDay, subDays } from "date-fns";

export default function DashboardPage() {
  const { schedules, fetchSchedules, completeSession } = useScheduleStore();
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  // Aggregate stats across all schedules
  const stats = useMemo(() => {
    let totalSessions = 0;
    let completedSessions = 0;
    let totalMinutes = 0;
    let completedMinutes = 0;

    for (const schedule of schedules) {
      totalSessions += schedule.stats.totalSessions;
      completedSessions += schedule.stats.completedSessions;
      totalMinutes += schedule.stats.totalHours * 60;
      completedMinutes += schedule.stats.completedHours * 60;
    }

    return {
      totalSessions,
      completedSessions,
      progress: totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0,
      totalHours: Math.round((totalMinutes / 60) * 10) / 10,
      completedHours: Math.round((completedMinutes / 60) * 10) / 10,
    };
  }, [schedules]);

  // Today's sessions
  const todaySessions = useMemo(() => {
    const sessions: Array<{
      id: string;
      durationMinutes: number;
      isRevision: boolean;
      status: string;
      subject: { name: string };
    }> = [];

    for (const schedule of schedules) {
      for (const session of schedule.sessions) {
        try {
          if (isToday(parseISO(session.scheduledDate))) {
            sessions.push(session);
          }
        } catch {
          // skip invalid dates
        }
      }
    }

    return sessions.sort((a, b) => {
      if (a.status === "completed" && b.status !== "completed") return 1;
      return -1;
    });
  }, [schedules]);

  // Chart data — last 7 days
  const chartData = useMemo(() => {
    const data: { date: string; hours: number; sessions: number }[] = [];

    for (let i = 6; i >= 0; i--) {
      const day = subDays(new Date(), i);
      const dayStr = format(day, "dd/MM");
      let hours = 0;
      let sessionCount = 0;

      for (const schedule of schedules) {
        for (const session of schedule.sessions) {
          try {
            const sessionDate = startOfDay(parseISO(session.scheduledDate));
            if (
              session.status === "completed" &&
              sessionDate.getTime() === startOfDay(day).getTime()
            ) {
              hours += session.durationMinutes / 60;
              sessionCount++;
            }
          } catch {
            // skip
          }
        }
      }

      data.push({
        date: dayStr,
        hours: Math.round(hours * 10) / 10,
        sessions: sessionCount,
      });
    }

    return data;
  }, [schedules]);

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Acompanhe seu progresso de estudos
          </p>
        </div>
        {schedules.length === 0 && (
          <Button
            onClick={() => router.push("/schedule")}
            className="bg-gradient-to-r from-primary to-blue-700 shadow-lg shadow-primary/25"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Criar primeiro cronograma
          </Button>
        )}
      </div>

      {schedules.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary/10 to-blue-500/10 flex items-center justify-center mb-6">
            <svg className="w-12 h-12 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
          </div>
          <h2 className="text-xl font-bold mb-2">Nenhum cronograma ainda</h2>
          <p className="text-muted-foreground max-w-sm mb-6">
            Crie seu primeiro cronograma de estudo e comece a acompanhar seu progresso aqui.
          </p>
          <Button
            onClick={() => router.push("/schedule")}
            size="lg"
            className="bg-gradient-to-r from-primary to-blue-700 shadow-lg shadow-primary/25"
          >
            Criar cronograma
          </Button>
        </div>
      ) : (
        <>
          {/* Stats grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ProgressCard
              progress={stats.progress}
              completedSessions={stats.completedSessions}
              totalSessions={stats.totalSessions}
            />
            <StatsCard
              title="Horas Estudadas"
              value={`${stats.completedHours}h`}
              subtitle={`de ${stats.totalHours}h total`}
              gradient="bg-gradient-to-br from-emerald-500/20 to-green-500/20"
              icon={
                <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
            <StatsCard
              title="Cronogramas"
              value={String(schedules.length)}
              subtitle={user?.subscriptionTier === "pro" ? "Ilimitados" : "Máx 1 (Free)"}
              gradient="bg-gradient-to-br from-violet-500/20 to-purple-500/20"
              icon={
                <svg className="w-5 h-5 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                </svg>
              }
            />
            <StatsCard
              title="Tarefas Hoje"
              value={String(todaySessions.filter((s) => s.status !== "completed").length)}
              subtitle={`${todaySessions.filter((s) => s.status === "completed").length} concluídas`}
              gradient="bg-gradient-to-br from-amber-500/20 to-orange-500/20"
              icon={
                <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0118 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3l1.5 1.5 3-3.75" />
                </svg>
              }
            />
          </div>

          {/* Charts and tasks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TodayTasks sessions={todaySessions} onComplete={completeSession} />
            <ProgressChart data={chartData} />
          </div>
        </>
      )}
    </div>
  );
}
