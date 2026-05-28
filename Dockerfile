FROM postgres:15-bookworm

ENV DEBIAN_FRONTEND=noninteractive
ENV NODE_ENV=development
ENV PORT=3000
ENV BACKEND_PORT=3001
ENV DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/campaign_db?schema=public
ENV API_URL=http://127.0.0.1:3001
ENV NEXT_PUBLIC_API_URL=http://localhost:3001

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    git \
    ca-certificates \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/*

RUN corepack enable

WORKDIR /app
COPY repo/ ./
RUN npm config set registry https://registry.npmmirror.com && pnpm config set registry https://registry.npmmirror.com

RUN pnpm install

WORKDIR /app/apps/api
RUN pnpm prisma:generate
RUN pnpm build || true

WORKDIR /app
RUN git config --global init.defaultBranch main && \
    git config --global user.email docker@example.com && \
    git config --global user.name Docker && \
    if [ ! -d .git ]; then git init; fi && \
    git add -A && git commit -m initial-baseline || true

EXPOSE 3000 3001

CMD ["bash", "-lc", "export JWT_SECRET=campaign-mvp-super-secret-jwt-key-2024 && mkdir -p /var/lib/postgresql/data /var/run/postgresql && chown -R postgres:postgres /var/lib/postgresql /var/run/postgresql && if [ ! -s /var/lib/postgresql/data/PG_VERSION ]; then su postgres -c '/usr/lib/postgresql/15/bin/initdb -A trust -D /var/lib/postgresql/data'; fi && su postgres -c \"/usr/lib/postgresql/15/bin/pg_ctl -D /var/lib/postgresql/data -o '-c listen_addresses=localhost' -w start\" && su postgres -c \"psql -c \\\"ALTER USER postgres WITH PASSWORD 'postgres';\\\"\" && su postgres -c \"psql -tc \\\"SELECT 1 FROM pg_database WHERE datname = 'campaign_db'\\\" | grep -q 1 || createdb campaign_db\" && cd /app/apps/api && pnpm prisma db push && pnpm prisma:seed || true && PORT=${BACKEND_PORT:-3001} pnpm start & cd /app/apps/web && API_URL=http://127.0.0.1:${BACKEND_PORT:-3001} pnpm dev --hostname 0.0.0.0 --port ${PORT:-3000}"]
