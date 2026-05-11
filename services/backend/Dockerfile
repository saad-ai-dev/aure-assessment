# Multi-stage build for the Express backend service
FROM node:22-alpine AS base
WORKDIR /app

# Install production dependencies only
COPY package.json ./
RUN npm install --omit=dev

# Copy application source code
COPY . .

# Expose the API port
EXPOSE 5000

# Health check to verify the container is running
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/v1/health || exit 1

# Start the server
CMD ["node", "app.js"]
