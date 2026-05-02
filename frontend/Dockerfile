FROM node:20-alpine

WORKDIR /app

# Copy package configurations
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose port 5173
EXPOSE 5173

# Start development server binding to all interfaces and polling if necessary
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
