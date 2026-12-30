# Persona

[Live app](https://joinpersona.up.railway.app/) · [Guest preview](https://joinpersona.up.railway.app/preview)

Persona helps Texas A&M students discover campus clubs aligned with their interests.

- Six-question personality quiz and explainable Persona DNA
- Personalized campus club recommendations and category filters
- Saved clubs and campus event discovery
- MiniLM embedding support and PostgreSQL vector search alongside relational filters

**Stack:** React, TypeScript, Vite, Express, PostgreSQL, Drizzle ORM and pgvector.

## Run locally

See [deployment instructions](DEPLOYMENT.md) for database and environment setup.

```sh
npm ci
npm run check
npm test
npm run build
```

Recommendations can fall back to trait matching when embeddings are disabled or unavailable. The guest preview uses sample interests and the public club catalog. Persona is a student prototype, not an official university directory.
