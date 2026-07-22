#!/bin/sh
set -e

# Railway inyecta PORT dinámicamente para el servicio con dominio público.
export PORT="${PORT:-80}"
export GEOSERVER_URL="${GEOSERVER_URL:-http://localhost:8080/geoserver}"

envsubst '${PORT}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf
envsubst '${GEOSERVER_URL}' < /usr/share/nginx/html/config.js.template > /usr/share/nginx/html/config.js

exec "$@"
