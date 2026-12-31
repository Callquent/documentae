# Documentae

Rangement local de vos papiers, avec Next.js, Prisma et SQLite.

    npm install
    npm run dev

Ouvrir http://localhost:3000

- Les informations et les fichiers sont dans `prisma/documents.db` : sauvegardez ce seul fichier.
- La base n’est pas chiffrée et l’application n’a pas de mot de passe. Elle n’écoute que sur ce PC (127.0.0.1).
- Catégories et types : `lib/categories.ts`.
- Un fichier par document (recto et verso : les réunir dans un PDF).
