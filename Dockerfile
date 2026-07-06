FROM node:20-alpine
WORKDIR /app

# Install server dependencies first (better layer caching)
COPY server/package*.json ./server/
RUN cd server && npm install --omit=dev --no-audit --no-fund

# Copy the backend and the static frontend
COPY server ./server
COPY public ./public

WORKDIR /app/server
ENV NODE_ENV=production
EXPOSE 5000
CMD ["node", "src/server.js"]
