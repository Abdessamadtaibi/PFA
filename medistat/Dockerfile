# Stage 1 - Build
FROM node:22-alpine AS builder

# FIX 1: Add required libraries for Prisma to work on Alpine
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

COPY package*.json ./
RUN npm install --network-timeout=100000

# Copy all files (including your prisma folder)
COPY . .

# FIX 2: Generate the Prisma client BEFORE building Next.js
RUN npx prisma generate
RUN npm run build

# Stage 2 - Production
FROM node:22-alpine AS runner

# FIX 1 (Again): The runner also needs these libraries to talk to the DB
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

ENV NODE_ENV=production

# Copy over the built assets and dependencies
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts

EXPOSE 3000

CMD ["npm", "start"]