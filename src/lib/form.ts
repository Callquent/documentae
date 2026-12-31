import { CATEGORIES } from "./categories";

const MIMES: Record<string, string> = {
  pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  doc: "application/msword", odt: "application/vnd.oasis.opendocument.text",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export async function lireFormulaire(req: Request) {
  const f = await req.formData();
  const t = (k: string) => String(f.get(k) ?? "").trim();
  const data = {
    categorie: t("categorie"), type: t("type"), titre: t("titre") || t("type"),
    titulaire: t("titulaire"), numero: t("numero"), expiration: t("expiration"), notes: t("notes"),
  };
  if (!CATEGORIES.some((c) => c.nom === data.categorie) || !data.type) throw new Error("Choisissez une catégorie et un type.");
  const file = f.get("fichier");
  if (!(file instanceof File) || !file.size) return data;
  const mime = MIMES[file.name.split(".").pop()!.toLowerCase()];
  if (!mime) throw new Error("Format accepté : PDF, JPG, PNG, WEBP, DOC, DOCX ou ODT.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Le fichier dépasse 10 Mo.");
  return { ...data, fichierNom: file.name, fichierMime: mime, fichier: new Uint8Array(await file.arrayBuffer()) };
}
