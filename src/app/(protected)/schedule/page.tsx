"use client";

import { useEffect, useState } from "react";
import { useScheduleStore } from "@/store/schedule-store";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

const DAYS = [
  { key: "mon", label: "Seg" },
  { key: "tue", label: "Ter" },
  { key: "wed", label: "Qua" },
  { key: "thu", label: "Qui" },
  { key: "fri", label: "Sex" },
  { key: "sat", label: "Sáb" },
  { key: "sun", label: "Dom" },
];

export default function SchedulePage() {
  const {
    schedules,
    exams,
    fetchSchedules,
    fetchExams,
    generateSchedule,
    deleteSchedule,
    isLoading,
    error,
  } = useScheduleStore();
  const { user } = useAuthStore();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [examId, setExamId] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [weeklyHours, setWeeklyHours] = useState<Record<string, number>>({
    mon: 2,
    tue: 2,
    wed: 2,
    thu: 2,
    fri: 2,
    sat: 3,
    sun: 3,
  });

  useEffect(() => {
    fetchSchedules();
    fetchExams();
  }, [fetchSchedules, fetchExams]);

  const handleGenerate = async () => {
    if (!examId || !targetDate) {
      toast.error("Preencha todos os campos");
      return;
    }

    const result = await generateSchedule({
      examId,
      targetDate,
      weeklyHours,
    });

    if (result.success) {
      toast.success("Cronograma gerado com sucesso!");
      if (result.warnings && result.warnings.length > 0) {
        result.warnings.forEach((w) => toast.warning(w));
      }
      setOpen(false);
    } else {
      toast.error(error || "Erro ao gerar cronograma");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este cronograma?")) {
      const success = await deleteSchedule(id);
      if (success) {
        toast.success("Cronograma excluído");
      }
    }
  };

  const canCreate =
    user?.subscriptionTier === "pro" || schedules.length < 1;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Cronogramas</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie seus cronogramas de estudo
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button
                disabled={!canCreate}
                className="bg-gradient-to-r from-primary to-blue-700 shadow-lg shadow-primary/25"
              />
            }
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Novo cronograma
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Gerar Cronograma</DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* Exam selection */}
              <div className="space-y-2">
                <Label>Exame</Label>
                {exams.length === 0 ? (
                  <div className="p-4 rounded-xl bg-muted/50 text-center">
                    <p className="text-sm text-muted-foreground mb-2">
                      Nenhum exame cadastrado
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setOpen(false);
                        router.push("/subjects");
                      }}
                    >
                      Criar exame primeiro
                    </Button>
                  </div>
                ) : (
                  <Select value={examId} onValueChange={(v) => setExamId(v ?? "")}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o exame" />
                    </SelectTrigger>
                    <SelectContent>
                      {exams.map((exam) => (
                        <SelectItem key={exam.id} value={exam.id}>
                          {exam.title} {exam.agency && `(${exam.agency})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Target date */}
              <div className="space-y-2">
                <Label htmlFor="target-date">Data da prova</Label>
                <Input
                  id="target-date"
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>

              {/* Weekly hours */}
              <div className="space-y-3">
                <Label>Horas disponíveis por dia</Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {DAYS.map((day) => (
                    <div key={day.key} className="space-y-1">
                      <Label className="text-xs text-muted-foreground">
                        {day.label}
                      </Label>
                      <Input
                        type="number"
                        min={0}
                        max={24}
                        step={0.5}
                        value={weeklyHours[day.key]}
                        onChange={(e) =>
                          setWeeklyHours((prev) => ({
                            ...prev,
                            [day.key]: parseFloat(e.target.value) || 0,
                          }))
                        }
                        className="h-9"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={isLoading || !examId || !targetDate}
                className="w-full bg-gradient-to-r from-primary to-blue-700"
              >
                {isLoading ? "Gerando..." : "Gerar Cronograma"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {!canCreate && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
          <p className="text-sm font-medium">
            ⚡ Limite do plano gratuito atingido. Faça upgrade para Pro para
            criar cronogramas ilimitados.
          </p>
        </div>
      )}

      {/* Schedule list */}
      {schedules.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <svg className="w-10 h-10 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-1">Nenhum cronograma</h3>
          <p className="text-sm text-muted-foreground">
            Crie seu primeiro cronograma para começar
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {schedules.map((schedule) => (
            <Card
              key={schedule.id}
              className="border-0 shadow-lg shadow-primary/5 hover:shadow-xl transition-all duration-300 cursor-pointer animate-fade-in"
              onClick={() => router.push(`/schedule/${schedule.id}`)}
            >
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold">
                        {schedule.exam.title}
                      </h3>
                      {schedule.exam.agency && (
                        <Badge variant="secondary" className="text-xs">
                          {schedule.exam.agency}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Prova em{" "}
                      {format(parseISO(schedule.targetDate), "dd 'de' MMMM 'de' yyyy", {
                        locale: ptBR,
                      })}
                    </p>
                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                      <span>{schedule.stats.totalSessions} sessões</span>
                      <span>{schedule.stats.totalHours}h total</span>
                      <span>{schedule.stats.completedHours}h estudadas</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">
                        {schedule.stats.progress}%
                      </p>
                      <Progress
                        value={schedule.stats.progress}
                        className="h-2 w-24"
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(schedule.id);
                      }}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
