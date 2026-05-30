FROM node:20-slim

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy all application files
COPY . .

EXPOSE 5173

# Run Vite dev server exposed to 0.0.0.0
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
