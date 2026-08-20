#!/bin/sh
set -e

# Reemplazar ${NGINX_BACKEND_URL} en el template de nginx
envsubst '${NGINX_BACKEND_URL}' < /etc/nginx/nginx.conf.template > /etc/nginx/conf.d/default.conf

# Ejecutar el comando principal (nginx)
exec "$@"
