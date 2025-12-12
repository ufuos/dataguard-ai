FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/nginx.conf
# Optionally copy custom site files or certificates into /etc/nginx/conf.d/
# COPY conf.d/ /etc/nginx/conf.d/
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]