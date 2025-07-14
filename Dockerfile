FROM nginx:1.28.0-alpine

ARG CONF=nginx.conf

COPY $CONF /etc/nginx/conf.d/default.conf

COPY build/ /usr/share/nginx/html

EXPOSE 80
