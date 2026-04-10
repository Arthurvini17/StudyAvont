"use client";

import { useEffect, use } from "react";
import { useScheduleStore } from "@/store/schedule-store";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useRouter } from "next/navigation";
import { format, parseISO, isToday, isPast, isFuture } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

export default function ScheduleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
    currentSchedule,
    fetchSchedule,
    completeSession,
    recalculateSchedule,
    isLoading,
  } = useScheduleStore();
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    fetchSchedule(id);
  }, [id, fetchSchedule]);

  if (!currentSchedule) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">
          {isLoading ? "Carregando..." : "Cronograma não encontrado"}
        </p>
      </div>
    );
  }

  const handleComplete = async (sessionId: string) => {
    const success = await completeSession(sessionId);
    if (success) {
      toast.success("Sessão concluída! 🎉");
    } else {
      toast.error("Erro ao completar sessão");
    }
  };

  const handleRecalculate = async () => {
    if (user?.subscriptionTier !== "pro") {
      toast.error("Recalcular é uma funcionalidade Pro");
      return;
    }
    const success = await recalculateSchedule(currentSchedule.id);
    if (success) {
      toast.success("Cronograma recalculado!");
    }
  };

  // Group sessions by date
  const sessionsByDate = currentSchedule.sessions.reduce(
    (acc, session) => {
      const dateKey = session.scheduledDate.split("T")[0];
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(session);
      return acc;
    },
    {} as Record<string, typeof currentSchedule.sessions>
  );

  const sortedDates = Object.keys(sessionsByDate).sort();

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/schedule")}
            className="mb-2 -ml-2"
          >
            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Voltar
          </Button>
          <h1 className="text-2xl font-bold">{currentSchedule.exam.title}</h1>
          <p className="text-sm text-muted-foreground">
            Prova em{" "}
            {format(parseISO(currentSchedule.targetDate), "dd 'de' MMMM 'de' yyyy", {
              locale: ptBR,
            })}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleRecalculate}
            disabled={isLoading || user?.subscriptionTier !== "pro"}
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182M2.985 19.644l3.181-3.182" />
            </svg>
            Recalcular
            {user?.subscriptionTier !== "pro" && (
              <Badge variant="secondary" className="ml-1 text-[10px] bg-amber-100 text-amber-700">
                PRO
              </Badge>
            )}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-0 shadow-md">
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-3xl font-bold text-primary">
              {currentSchedule.stats.progress}%
            </p>
            <p className="text-xs text-muted-foreground">Progresso</p>
            <Progress value={currentSchedule.stats.progress} className="h-2 mt-2" />
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-3xl font-bold text-emerald-600">
              {currentSchedule.stats.completedHours}h
            </p>
            <p className="text-xs text-muted-foreground">Estudadas</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-3xl font-bold text-foreground">
              {currentSchedule.stats.totalHours}h
            </p>
            <p className="text-xs text-muted-foreground">Total</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-3xl font-bold text-foreground">
              {currentSchedule.stats.completedSessions}/{currentSchedule.stats.totalSessions}
            </p>
            <p className="text-xs text-muted-foreground">Sessões</p>
          </CardContent>
        </Card>
      </div>

      {/* Sessions by date */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Sessões de Estudo</h2>

        {sortedDates.map((dateKey) => {
          const sessions = sessionsByDate[dateKey];
          const date = parseISO(dateKey);
          const isDateToday = isToday(date);
          const isDatePast = isPast(date) && !isDateToday;

          return (
            <Card
              key={dateKey}
              className={`border-0 shadow-md ${
                isDateToday
                  ? "ring-2 ring-primary/30 shadow-primary/10"
                  : ""
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base">
                    {format(date, "EEEE, dd/MM", { locale: ptBR })}
                  </CardTitle>
                  {isDateToday && (
                    <Badge className="bg-primary text-primary-foreground text-[10px]">
                      HOJE
                    </Badge>
                  )}
                  {isDatePast && (
                    <Badge variant="secondary" className="text-[10px]">
                      Passado
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {sessions.map((session) => (
                    <div
                      key={session.id}
                      className={`flex items-center justify-between p-3 rounded-xl ${
                        session.status === "completed"
                          ? "bg-emerald-50 border border-emerald-100"
                          : isDatePast
                          ? "bg-red-50/50 border border-red-100"
                          : "bg-muted/30 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            session.status === "completed"
                              ? "bg-emerald-100"
                              : session.isRevision
                              ? "bg-amber-100"
                              : "bg-blue-100"
                          }`}
                        >
                          {session.status === "completed" ? (
                            <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                          ) : (
                            <svg
                              className={`w-4 h-4 ${session.isRevision ? "text-amber-600" : "text-blue-600"}`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.331 0 4.512.89 6.138 2.376m0-16.334A8.966 8.966 0 0118 3.75c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.376m0-16.334v16.334" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <p
                            className={`text-sm font-medium ${
                              session.status === "completed"
                                ? "line-through text-muted-foreground"
                                : ""
                            }`}
                          >
                            {session.subject.name}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {session.durationMinutes} min
                            </span>
                            {session.isRevision && (
                              <Badge
                                variant="secondary"
                                className="text-[10px] px-1 py-0 bg-amber-100 text-amber-700"
                              >
                                Revisão
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      {session.status !== "completed" && (isDateToday || isFuture(date)) && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleComplete(session.id)}
                          className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                        >
                          Concluir
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
