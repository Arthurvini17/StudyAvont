import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const { id } = await params;

    // Find session and verify ownership
    const session = await prisma.studySession.findFirst({
      where: {
        id,
        schedule: { userId: user.id },
      },
    });

    if (!session) {
      return NextResponse.json(
        { error: "Sessão não encontrada" },
        { status: 404 }
      );
    }

    if (session.status === "completed") {
      return NextResponse.json(
        { error: "Sessão já foi completada" },
        { status: 400 }
      );
    }

    // Update session
    const updatedSession = await prisma.studySession.update({
      where: { id },
      data: {
        status: "completed",
        completedAt: new Date(),
      },
      include: { subject: true },
    });

    return NextResponse.json({ session: updatedSession });
  } catch (error) {
    console.error("Complete session error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
