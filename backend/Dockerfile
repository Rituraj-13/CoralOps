FROM node:20-slim

# Install curl (needed to download Coral CLI) and OpenSSL (needed for Prisma)
RUN apt-get update && apt-get install -y curl openssl && rm -rf /var/lib/apt/lists/*

# Install Coral CLI using the official installation script
RUN curl -fsSL https://withcoral.com/install.sh | sh
# Ensure the Coral binary is in the PATH
ENV PATH="/root/.coral/bin:$PATH"

WORKDIR /app

# Copy package files first to cache dependencies
COPY package*.json ./
RUN npm install

# Copy Prisma schema and generate client
COPY prisma ./prisma/
RUN npx prisma generate

# Copy the rest of the application code
COPY . .

EXPOSE 4000

# Start script: run migrations (safe for dev) and start the server
CMD ["sh", "-c", "npx prisma migrate dev --name init && npm run dev"]
