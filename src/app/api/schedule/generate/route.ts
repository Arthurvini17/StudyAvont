import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import {
  generateSchedule,
  type WeeklyHours,
} from "@/lib/schedule-engine";

const generateSchema = z.object({
  examId: z.string().uuid("ID do exame inválido"),
  targetDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Data inválida",
  }),
  weeklyHours: z.object({
    mon: z.number().min(0).max(24),
    tue: z.number().min(0).max(24),
    wed: z.number().min(0).max(24),
    thu: z.number().min(0).max(24),
    fri: z.number().min(0).max(24),
    sat: z.number().min(0).max(24),
    sun: z.number().min(0).max(24),
  }),
});

export async function POST(req: Request) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const body = await req.json();
    const data = generateSchema.parse(body);

    // Check free tier limit (max 1 schedule)
    if (user.profile?.subscriptionTier === "free") {
      const existingSchedules = await prisma.userSchedule.count({
        where: { userId: user.id },
      });

      if (existingSchedules >= 1) {
        return NextResponse.json(
          {
            error:
              "Limite do plano gratuito atingido. Faça upgrade para Pro para criar mais cronogramas.",
            code: "FREE_LIMIT",
          },
          { status: 403 }
        );
      }
    }

    // Verify exam belongs to user or is preset
    const exam = await prisma.exam.findFirst({
      where: {
        id: data.examId,
        OR: [{ userId: user.id }, { userId: null }],
      },
      include: { subjects: true },
    });

    if (!exam) {
      return NextResponse.json(
        { error: "Exame não encontrado" },
        { status: 404 }
      );
    }

    if (exam.subjects.length === 0) {
      return NextResponse.json(
        { error: "O exame precisa ter pelo menos uma matéria" },
        { status: 400 }
      );
    }

    // Generate schedule using engine
    const result = generateSchedule({
      targetDate: new Date(data.targetDate),
      weeklyHours: data.weeklyHours as WeeklyHours,
      subjects: exam.subjects.map((s) => ({
        id: s.id,
        name: s.name,
        weight: s.weight,
      })),
    });

    // Save to database in a transaction
    const schedule = await prisma.userSchedule.create({
      data: {
        userId: user.id,
        examId: exam.id,
        targetDate: new Date(data.targetDate),
        weeklyHours: data.weeklyHours,
        sessions: {
          create: result.sessions.map((session) => ({
            subjectId: session.subjectId,
            scheduledDate: session.scheduledDate,
            durationMinutes: session.durationMinutes,
            isRevision: session.isRevision,
            status: "pending",
          })),
        },
      },
      include: {
        sessions: {
          include: { subject: true },
        },
        exam: {
          include: { subjects: true },
        },
      },
    });

    return NextResponse.json(
      {
        schedule,
        stats: {
          totalHours: result.totalHours,
          studyDays: result.studyDays,
          totalSessions: result.sessions.length,
        },
        warnings: result.warnings,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Schedule generate error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
