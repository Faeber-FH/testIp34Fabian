# builder stage not needed anymore unless you're rebuilding
FROM nginx:1.21.1-alpine
WORKDIR /usr/share/nginx/html
RUN rm -rf ./*
COPY build/ ./
EXPOSE 4200
ENTRYPOINT ["nginx", "-g", "daemon off;"]
