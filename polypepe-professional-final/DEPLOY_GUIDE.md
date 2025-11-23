POLYPEPE - Deployment Guide (polypepe.co.in)

1) Push this repo to GitHub.
2) Deploy backend to Railway (connect repo, select backend/).
3) Add PostgreSQL plugin in Railway and set env vars (DATABASE_URL, JWT_SECRET, ALLOWED_ORIGIN).
4) Run Prisma migrations (npx prisma migrate deploy).
5) Deploy frontend to Vercel (select frontend/ folder) and set env vars.
6) Add domain polypepe.co.in to Vercel and api.polypepe.co.in to Railway via DNS CNAME/A as instructed.
7) Create admin user via Prisma Studio or SQL.
8) Test wallet connect, mine flow, and admin panel.
