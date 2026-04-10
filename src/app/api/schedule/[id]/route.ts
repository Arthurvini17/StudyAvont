import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const { id } = await params;

    const schedule = await prisma.userSchedule.findFirst({
      where: { id, userId: user.id },
      include: {
        sessions: {
          include: { subject: true },
          orderBy: { scheduledDate: "asc" },
        },
        exam: { include: { subjects: true } },
      },
    });

    if (!schedule) {
      return NextResponse.json(
        { error: "Cronograma não encontrado" },
        { status: 404 }
      );
    }

    // Calculate stats
    const totalSessions = schedule.sessions.length;
    const completedSessions = schedule.sessions.filter(
      (s) => s.status === "completed"
    ).length;
    const totalMinutes = schedule.sessions.reduce(
      (sum, s) => sum + s.durationMinutes,
      0
    );
    const completedMinutes = schedule.sessions
      .filter((s) => s.status === "completed")
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    return NextResponse.json({
      schedule,
      stats: {
        totalSessions,
        completedSessions,
        progress: totalSessions > 0
          ? Math.round((completedSessions / totalSessions) * 100)
          : 0,
        totalHours: Math.round((totalMinutes / 60) * 10) / 10,
        completedHours: Math.round((completedMinutes / 60) * 10) / 10,
      },
    });
  } catch (error) {
    console.error("Get schedule error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const { id } = await params;

    const schedule = await prisma.userSchedule.findFirst({
      where: { id, userId: user.id },
    });

    if (!schedule) {
      return NextResponse.json(
        { error: "Cronograma não encontrado" },
        { status: 404 }
      );
    }

    await prisma.userSchedule.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete schedule error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
