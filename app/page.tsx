"use client";
import { useCallback, useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/categories";

type Doc = {
  id: number; categorie: string; type: string; titre: string; titulaire: string;
  numero: string; expiration: string; notes: string; fichierNom: string | null;
};

function etat(date: string) {
  if (!date) return null;
  const jours = Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
  const fr = new Date(date).toLocaleDateString("fr-FR");
  if (jours < 0) return { classe: "expire", texte: `Expiré depuis le ${fr}` };
  if (jours <= 90) return { classe: "bientot", texte: `Expire le ${fr}` };
  return { classe: "", texte: `Valable jusqu’au ${fr}` };
}

export default function Page() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Partial<Doc> | null>(null);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(async () => setDocs(await (await fetch("/api/documents")).json()), []);
  useEffect(() => { charger(); }, [charger]);

  const ouvrir = (d: Partial<Doc>) => { setErreur(""); setEdit(d); };
  const nouveau = () => {
    const c = CATEGORIES.find((x) => x.nom === cat) ?? CATEGORIES[0];
    ouvrir({ categorie: c.nom, type: c.types[0] });
  };

  async function enregistrer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnvoi(true);
    const r = await fetch(edit?.id ? `/api/documents/${edit.id}` : "/api/documents", {
      method: edit?.id ? "PUT" : "POST", body: new FormData(e.currentTarget),
    });
    setEnvoi(false);
    if (!r.ok) return setErreur((await r.json().catch(() => null))?.erreur ?? "Enregistrement impossible.");
    setEdit(null);
    charger();
  }

  async function supprimer(d: Doc) {
    if (!confirm(`Supprimer « ${d.titre} » et son fichier ?`)) return;
    await fetch(`/api/documents/${d.id}`, { method: "DELETE" });
    charger();
  }

  async function voir(d: Doc) {
    // onglet ouvert tout de suite, sinon le navigateur le bloque
    const onglet = window.open("", "_blank");
    const r = await fetch(`/api/fichier?id=${d.id}`);
    if (!r.ok) {
      onglet?.close();
      return alert(`Impossible d’ouvrir le fichier (erreur ${r.status}).`);
    }
    if (onglet) onglet.location.href = URL.createObjectURL(await r.blob());
  }

  const liste = docs.filter((d) =>
    (!cat || d.categorie === cat) &&
    `${d.titre} ${d.type} ${d.titulaire} ${d.notes}`.toLowerCase().includes(q.toLowerCase()));
  const alertes = docs.filter((d) => etat(d.expiration)?.classe).length;
  const courante = CATEGORIES.find((c) => c.nom === edit?.categorie);

  return (
    <main>
      <header>
        <h1><img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/logo.svg`} alt="" width={36} height={36} /> Documentae</h1>
        <input type="search" placeholder="Rechercher un document" value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={nouveau}>➕ Ajouter un document</button>
      </header>
      {alertes > 0 && <p className="alerte">⏰ {alertes} document(s) expiré(s) ou à renouveler sous 90 jours.</p>}

      <nav>
        {[{ nom: "", icone: "🗂️", couleur: "#1c2433" }, ...CATEGORIES].map((c) => (
          <button key={c.nom} aria-pressed={cat === c.nom} style={{ "--c": c.couleur } as React.CSSProperties} onClick={() => setCat(c.nom)}>
            {c.icone} {c.nom || "Tout"} <small>{docs.filter((d) => !c.nom || d.categorie === c.nom).length}</small>
          </button>
        ))}
      </nav>

      <section>
        {liste.length === 0 && <p>Aucun document ici. Utilisez « Ajouter un document » pour en ranger un.</p>}
        {liste.map((d) => {
          const c = CATEGORIES.find((x) => x.nom === d.categorie)!;
          const e = etat(d.expiration);
          return (
            <article key={d.id} style={{ "--c": c.couleur } as React.CSSProperties}>
              <span className="icone">{c.icone}</span>
              <div>
                <h2>{d.titre}</h2>
                <p>{d.type}{d.titulaire && `, ${d.titulaire}`}</p>
                {d.numero && (
                  <details><summary>Voir le numéro</summary><code>{d.numero}</code></details>
                )}
                {d.notes && <p>{d.notes}</p>}
                {e && <p className={e.classe}>{e.texte}</p>}
              </div>
              <div className="actions">
                {d.fichierNom && <button onClick={() => voir(d)}>📎 Ouvrir</button>}
                <button onClick={() => ouvrir(d)}>✏️ Modifier</button>
                <button onClick={() => supprimer(d)}>🗑️ Supprimer</button>
              </div>
            </article>
          );
        })}
      </section>

      {edit && (
        <div className="voile">
          <form onSubmit={enregistrer}>
            <h2>{edit.id ? "Modifier le document" : "Ajouter un document"}</h2>
            <label>Catégorie
              <select name="categorie" value={edit.categorie} onChange={(e) =>
                setEdit({ ...edit, categorie: e.target.value, type: CATEGORIES.find((c) => c.nom === e.target.value)!.types[0] })}>
                {CATEGORIES.map((c) => <option key={c.nom}>{c.nom}</option>)}
              </select>
            </label>
            <label>Type (liste ou saisie libre)
              <input name="type" list="types" required value={edit.type ?? ""} onChange={(e) => setEdit({ ...edit, type: e.target.value })} />
              <datalist id="types">{courante?.types.map((t) => <option key={t} value={t} />)}</datalist>
            </label>
            <label>Titre<input name="titre" defaultValue={edit.titre} placeholder="Facultatif" /></label>
            <label>Titulaire<input name="titulaire" defaultValue={edit.titulaire} /></label>
            <label>Numéro ou IBAN<input name="numero" autoComplete="off" defaultValue={edit.numero} /></label>
            <label>Date d’expiration<input type="date" name="expiration" defaultValue={edit.expiration} /></label>
            <label>Notes<textarea name="notes" rows={3} defaultValue={edit.notes} /></label>
            <label>Fichier (10 Mo maximum){edit.fichierNom && ` — actuel : ${edit.fichierNom}`}
              <input type="file" name="fichier" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.odt" />
            </label>
            {erreur && <p className="expire">{erreur}</p>}
            <div className="actions">
              <button type="button" onClick={() => setEdit(null)}>Annuler</button>
              <button disabled={envoi}>{envoi ? "Enregistrement…" : "Enregistrer"}</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
