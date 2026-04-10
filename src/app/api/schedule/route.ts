import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const schedules = await prisma.userSchedule.findMany({
      where: { userId: user.id },
      include: {
        exam: { include: { subjects: true } },
        sessions: { include: { subject: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    // Add stats for each schedule
    const schedulesWithStats = schedules.map((schedule) => {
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

      return {
        ...schedule,
        stats: {
          totalSessions,
          completedSessions,
          progress:
            totalSessions > 0
              ? Math.round((completedSessions / totalSessions) * 100)
              : 0,
          totalHours: Math.round((totalMinutes / 60) * 10) / 10,
          completedHours: Math.round((completedMinutes / 60) * 10) / 10,
        },
      };
    });

    return NextResponse.json({ schedules: schedulesWithStats });
  } catch (error) {
    console.error("Get schedules error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
