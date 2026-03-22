# Use the official Node.js image
FROM node:22-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the backend code
COPY . .

# Generate the Prisma client for the container
RUN npx prisma generate

# Expose the backend port
EXPOSE 5000

# Push the database schema and start the server
CMD sh -c "npx prisma db push && node src/app.js"