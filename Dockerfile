# SchemeGuard Production Dockerfile
FROM node:22-alpine AS builder

WORKDIR /app

# Install build dependencies
COPY package*.json ./
RUN npm ci

# Copy full source and build frontend & SSR bundle
COPY . .
RUN npm run build

# Production runner image
FROM node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Install production dependencies only
COPY package*.json ./
RUN npm ci --omit=dev

# Copy server code and build outputs from builder
COPY server ./server
COPY --from=builder /app/.output ./.output

# Expose ports: 4000 for Express API, 3000 for Nitro SSR (if run concurrently)
EXPOSE 4000 3000

# Start Express API server by default
CMD ["node", "server/index.js"]
