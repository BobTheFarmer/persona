# Persona

[Live app](https://joinpersona.up.railway.app/)

Persona helps Texas A&M students discover campus clubs aligned with their interests.

- Six-question personality quiz and explainable Persona DNA
- Personalized campus club recommendations and category filters
- Saved clubs and campus event discovery
- MiniLM embedding support and PostgreSQL vector search alongside relational filters

**Stack:** React, TypeScript, Vite, Express, PostgreSQL, Drizzle ORM and pgvector.

## Run locally

The current Railway-ready source is on [cleanup/railway-ready](https://github.com/BobTheFarmer/persona/tree/cleanup/railway-ready). See [deployment instructions](https://github.com/BobTheFarmer/persona/blob/cleanup/railway-ready/DEPLOYMENT.md) for database and environment setup.

```sh
git switch cleanup/railway-ready
npm ci
npm run check
npm run build
```

Recommendations can fall back to trait matching when embeddings are disabled or unavailable. Persona is a student prototype, not an official university directory.
