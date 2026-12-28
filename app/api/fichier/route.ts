import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const d = await prisma.document.findUnique({ where: { id: Number(new URL(req.url).searchParams.get("id")) || 0 } });
  if (!d?.fichier) return new Response("Aucun fichier", { status: 404 });
  return new Response(new Uint8Array(d.fichier), {
    headers: {
      "Content-Type": d.fichierMime!,
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(d.fichierNom!)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
