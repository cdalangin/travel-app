# Travel App Project

How to run app:

```bash
docker compose up -d db
cd apps/api && ./gradlew bootRun
cd apps/web && pnpm dev
```