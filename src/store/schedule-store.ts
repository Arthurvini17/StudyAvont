import { create } from "zustand";

interface StudySession {
  id: string;
  subjectId: string;
  scheduledDate: string;
  durationMinutes: number;
  isRevision: boolean;
  status: string;
  completedAt: string | null;
  subject: {
    id: string;
    name: string;
    weight: number;
  };
}

interface Schedule {
  id: string;
  examId: string;
  targetDate: string;
  weeklyHours: Record<string, number>;
  createdAt: string;
  sessions: StudySession[];
  exam: {
    id: string;
    title: string;
    agency: string | null;
    subjects: { id: string; name: string; weight: number }[];
  };
  stats: {
    totalSessions: number;
    completedSessions: number;
    progress: number;
    totalHours: number;
    completedHours: number;
  };
}

interface Exam {
  id: string;
  title: string;
  agency: string | null;
  isCustom: boolean;
  subjects: { id: string; name: string; weight: number }[];
}

interface ScheduleState {
  schedules: Schedule[];
  currentSchedule: Schedule | null;
  exams: Exam[];
  isLoading: boolean;
  error: string | null;

  fetchSchedules: () => Promise<void>;
  fetchSchedule: (id: string) => Promise<void>;
  fetchExams: () => Promise<void>;
  generateSchedule: (data: {
    examId: string;
    targetDate: string;
    weeklyHours: Record<string, number>;
  }) => Promise<{ success: boolean; warnings?: string[] }>;
  completeSession: (sessionId: string) => Promise<boolean>;
  deleteSchedule: (id: string) => Promise<boolean>;
  recalculateSchedule: (scheduleId: string) => Promise<boolean>;
  createExam: (data: {
    title: string;
    agency?: string;
    subjects: { name: string; weight: number }[];
  }) => Promise<boolean>;
  clearError: () => void;
}

export const useScheduleStore = create<ScheduleState>((set, get) => ({
  schedules: [],
  currentSchedule: null,
  exams: [],
  isLoading: false,
  error: null,

  fetchSchedules: async () => {
    try {
      set({ isLoading: true });
      const res = await fetch("/api/schedule");
      const data = await res.json();

      if (res.ok) {
        set({ schedules: data.schedules, isLoading: false });
      } else {
        set({ error: data.error, isLoading: false });
      }
    } catch {
      set({ error: "Erro ao carregar cronogramas", isLoading: false });
    }
  },

  fetchSchedule: async (id) => {
    try {
      set({ isLoading: true });
      const res = await fetch(`/api/schedule/${id}`);
      const data = await res.json();

      if (res.ok) {
        set({ currentSchedule: data.schedule ? { ...data.schedule, stats: data.stats } : null, isLoading: false });
      } else {
        set({ error: data.error, isLoading: false });
      }
    } catch {
      set({ error: "Erro ao carregar cronograma", isLoading: false });
    }
  },

  fetchExams: async () => {
    try {
      const res = await fetch("/api/exams");
      const data = await res.json();

      if (res.ok) {
        set({ exams: data.exams });
      }
    } catch {
      // silent fail
    }
  },

  generateSchedule: async (data) => {
    try {
      set({ isLoading: true, error: null });
      const res = await fetch("/api/schedule/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok) {
        // Refresh schedules list
        await get().fetchSchedules();
        set({ isLoading: false });
        return { success: true, warnings: result.warnings };
      } else {
        set({ error: result.error, isLoading: false });
        return { success: false };
      }
    } catch {
      set({ error: "Erro ao gerar cronograma", isLoading: false });
      return { success: false };
    }
  },

  completeSession: async (sessionId) => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}/complete`, {
        method: "PATCH",
      });

      if (res.ok) {
        // Update local state
        const { currentSchedule } = get();
        if (currentSchedule) {
          const updatedSessions = currentSchedule.sessions.map((s) =>
            s.id === sessionId
              ? { ...s, status: "completed", completedAt: new Date().toISOString() }
              : s
          );
          const completedCount = updatedSessions.filter(
            (s) => s.status === "completed"
          ).length;
          const completedMinutes = updatedSessions
            .filter((s) => s.status === "completed")
            .reduce((sum, s) => sum + s.durationMinutes, 0);

          set({
            currentSchedule: {
              ...currentSchedule,
              sessions: updatedSessions,
              stats: {
                ...currentSchedule.stats,
                completedSessions: completedCount,
                progress: Math.round(
                  (completedCount / updatedSessions.length) * 100
                ),
                completedHours:
                  Math.round((completedMinutes / 60) * 10) / 10,
              },
            },
          });
        }
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  deleteSchedule: async (id) => {
    try {
      const res = await fetch(`/api/schedule/${id}`, { method: "DELETE" });

      if (res.ok) {
        set((state) => ({
          schedules: state.schedules.filter((s) => s.id !== id),
          currentSchedule:
            state.currentSchedule?.id === id
              ? null
              : state.currentSchedule,
        }));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  recalculateSchedule: async (scheduleId) => {
    try {
      set({ isLoading: true });
      const res = await fetch("/api/schedule/recalculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduleId }),
      });

      if (res.ok) {
        await get().fetchSchedule(scheduleId);
        set({ isLoading: false });
        return true;
      }
      const data = await res.json();
      set({ error: data.error, isLoading: false });
      return false;
    } catch {
      set({ error: "Erro ao recalcular", isLoading: false });
      return false;
    }
  },

  createExam: async (data) => {
    try {
      set({ isLoading: true, error: null });
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        await get().fetchExams();
        set({ isLoading: false });
        return true;
      }

      const result = await res.json();
      set({ error: result.error, isLoading: false });
      return false;
    } catch {
      set({ error: "Erro ao criar exame", isLoading: false });
      return false;
    }
  },

  clearError: () => set({ error: null }),
}));
