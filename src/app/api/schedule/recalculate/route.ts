import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { recalculateSchedule, type WeeklyHours } from "@/lib/schedule-engine";

const recalculateSchema = z.object({
  scheduleId: z.string().uuid("ID do cronograma inválido"),
});

export async function POST(req: Request) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    // PRO only feature
    if (user.profile?.subscriptionTier !== "pro") {
      return NextResponse.json(
        { error: "Recalcular é uma funcionalidade Pro", code: "PRO_ONLY" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const data = recalculateSchema.parse(body);

    // Find schedule
    const schedule = await prisma.userSchedule.findFirst({
      where: { id: data.scheduleId, userId: user.id },
      include: {
        exam: { include: { subjects: true } },
        sessions: true,
      },
    });

    if (!schedule) {
      return NextResponse.json(
        { error: "Cronograma não encontrado" },
        { status: 404 }
      );
    }

    // Calculate completed minutes per subject
    const completedMinutes: Record<string, number> = {};
    for (const session of schedule.sessions) {
      if (session.status === "completed") {
        completedMinutes[session.subjectId] =
          (completedMinutes[session.subjectId] || 0) +
          session.durationMinutes;
      }
    }

    // Recalculate
    const result = recalculateSchedule(
      {
        targetDate: schedule.targetDate,
        weeklyHours: schedule.weeklyHours as unknown as WeeklyHours,
        subjects: schedule.exam.subjects.map((s) => ({
          id: s.id,
          name: s.name,
          weight: s.weight,
        })),
      },
      completedMinutes
    );

    // Delete pending sessions and create new ones
    await prisma.$transaction([
      prisma.studySession.deleteMany({
        where: {
          scheduleId: schedule.id,
          status: "pending",
        },
      }),
      ...result.sessions.map((session) =>
        prisma.studySession.create({
          data: {
            scheduleId: schedule.id,
            subjectId: session.subjectId,
            scheduledDate: session.scheduledDate,
            durationMinutes: session.durationMinutes,
            isRevision: session.isRevision,
            status: "pending",
          },
        })
      ),
    ]);

    // Fetch updated schedule
    const updatedSchedule = await prisma.userSchedule.findUnique({
      where: { id: schedule.id },
      include: {
        sessions: { include: { subject: true } },
        exam: { include: { subjects: true } },
      },
    });

    return NextResponse.json({
      schedule: updatedSchedule,
      warnings: result.warnings,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    console.error("Recalculate error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
