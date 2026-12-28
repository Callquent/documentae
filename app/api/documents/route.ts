import { prisma } from "@/lib/prisma";
import { lireFormulaire } from "@/lib/form";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await prisma.document.findMany({ omit: { fichier: true }, orderBy: { titre: "asc" } }));
}

export async function POST(req: Request) {
  try {
    const { id } = await prisma.document.create({ data: await lireFormulaire(req) });
    return Response.json({ id });
  } catch (e) {
    return Response.json({ erreur: (e as Error).message }, { status: 400 });
  }
}
