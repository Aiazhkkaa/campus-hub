# CampusHub

CampusHub gives students one place to find study partners, discover clubs, register for events and vote on campus activities. Club representatives can publish events. Students keep their registrations, activities and followed clubs in their profile. The interface is available in English, Russian and Kazakh.

## Try the interactive demo

Run the Angular app and open [the demo](http://localhost:4200/demo). It uses sample data and runs in the browser without an account, API or database.

```bash
cd client
npm ci
npm start
```

### 90-second walkthrough

1. **Set the scene.** A student hears about campus events through chats and has no single place to see what is happening.
2. **Make a plan.** Reserve a seat at Startup Pitch Night and join the exam prep group. Show the seat counts and the entries in **My campus**.
3. **Get involved.** Follow Startup Hub and vote on the next workshop. Switch the language if useful for the audience.
4. **Propose a pilot.** Invite a student affairs team and a few clubs to try the platform on one campus. Track students who make their first booking or join an activity, and how many clubs publish a second event. Use **Reset demo** before the next walkthrough.

## Run the full app locally

Use a current Node 24 LTS release and Docker. Start PostgreSQL from the repository root.

```bash
docker compose up -d
```

In the API directory, create a local environment file for the Compose database.

```bash
cd server
cp .env.example .env
npm ci
npx prisma migrate deploy
npm run build
npm run start:prod
```

Run the Angular commands above in another terminal. The app uses `http://localhost:3001/api` when served from `localhost`. To load sample records into a disposable local database, set `SEED_DEMO=true` before starting the API. Check the demo accounts in the seed source.

## Deployment and pilot

The full app uses Angular, NestJS, Prisma and PostgreSQL. The frontend is configured for Vercel, with SPA routing for direct links such as `/demo`. The existing hosted API URL is configured in `client/src/app/core/api.ts`.

Deploy the API with `NODE_ENV=production`, a production `DATABASE_URL`, the frontend origin in `CLIENT_URL`, and a unique, secret `JWT_SECRET` of at least 32 characters. Run Prisma migrations against the deployment database as a release step. Production seeding is disabled for new deployments. If a database was seeded previously, remove or rotate seeded credentials before opening it up for a pilot.

Before collecting student data for a pilot, agree on account verification, moderation, data retention and who handles support. Review dependency advisories and validate the deployment with a disposable account.

## Checks

```bash
cd client
npm test -- --watch=false
npm run build
```

```bash
cd server
npm run build
npm test
```
