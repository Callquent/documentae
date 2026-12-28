import { prisma } from "@/lib/prisma";
import { lireFormulaire } from "@/lib/form";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const id = Number((await params).id);
    await prisma.document.update({ where: { id }, data: await lireFormulaire(req) });
    return Response.json({ id });
  } catch (e) {
    return Response.json({ erreur: (e as Error).message }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: Ctx) {
  await prisma.document.delete({ where: { id: Number((await params).id) } });
  return new Response(null, { status: 204 });
}
