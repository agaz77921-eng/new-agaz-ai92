FROM node:20-alpine
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy application code
COPY . .

# Build production assets (Vite frontend + esbuild server.cjs)
RUN npm run build

# Set environment variables for Cloud Run
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080

# Start server
CMD ["npm", "start"]
