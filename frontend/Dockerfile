# ---------- Build stage ----------
FROM node:20-alpine AS build

WORKDIR /app

# copy frontend package.json
COPY frontend/package*.json ./

RUN npm install

# copy frontend source
COPY frontend/ .

RUN npm run build

# ---------- Production stage ----------
FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
