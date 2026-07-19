# Stage 1: Build the production bundle
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Serve using low-resource Web Engine Nginx
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
# Expose port 80 out inside the internal container framework
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]