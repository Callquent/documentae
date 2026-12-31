<p align="center"><img src="public/logo.svg" width="96" alt="Logo Documentae"></p>

# Documentae

**Le rangement de vos papiers personnels.**

## Fonctionnalités

- Classement par catégorie : identité, santé, véhicule, logement…
- Alerte sur les documents expirés ou bientôt expirés.
- Recherche d’un document.

## Aperçu

*Captures réalisées avec des données de démonstration.*

### Liste des documents

![Liste des documents](docs/captures/accueil.png)

### Sur téléphone

<p align="center"><img src="docs/captures/mobile.png" width="300" alt="Documentae sur téléphone"></p>

## Démarrage

```bash
npm install
npm run dev
```

| Commande | Action |
| --- | --- |
| `npm run dev` | `prisma db push && next dev -H 127.0.0.1` |
| `npm run build` | `prisma db push && next build` |
| `npm run start` | `next start -H 127.0.0.1` |

## Documentation technique

Rangement local de vos papiers, avec Next.js, Prisma et SQLite.

    npm install
    npm run dev

Ouvrir http://localhost:3000

- Les informations et les fichiers sont dans `prisma/documents.db` : sauvegardez ce seul fichier.
- La base n’est pas chiffrée et l’application n’a pas de mot de passe. Elle n’écoute que sur ce PC (127.0.0.1).
- Catégories et types : `src/lib/categories.ts`.
- Un fichier par document (recto et verso : les réunir dans un PDF).
