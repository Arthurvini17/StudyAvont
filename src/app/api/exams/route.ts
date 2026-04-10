import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

const createExamSchema = z.object({
  title: z.string().min(2, "Título deve ter pelo menos 2 caracteres"),
  agency: z.string().optional(),
  subjects: z
    .array(
      z.object({
        name: z.string().min(1, "Nome da matéria é obrigatório"),
        weight: z.number().min(1).max(10),
      })
    )
    .min(1, "Adicione pelo menos uma matéria"),
});

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    // Get user's custom exams + preset exams
    const exams = await prisma.exam.findMany({
      where: {
        OR: [{ userId: user.id }, { userId: null }],
      },
      include: { subjects: true },
      orderBy: { title: "asc" },
    });

    return NextResponse.json({ exams });
  } catch (error) {
    console.error("Get exams error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const body = await req.json();
    const data = createExamSchema.parse(body);

    const exam = await prisma.exam.create({
      data: {
        title: data.title,
        agency: data.agency,
        isCustom: true,
        userId: user.id,
        subjects: {
          create: data.subjects.map((s) => ({
            name: s.name,
            weight: s.weight,
          })),
        },
      },
      include: { subjects: true },
    });

    return NextResponse.json({ exam }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    console.error("Create exam error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
