FROM nginx:1.27-alpine

# Plantillas que se resuelven en el arranque del contenedor con
# variables de entorno (PORT, GEOSERVER_URL), tanto en local como
# en Railway.
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY config.js.template /usr/share/nginx/html/config.js.template
COPY index.html /usr/share/nginx/html/index.html
COPY main.js /usr/share/nginx/html/main.js
COPY entrypoint.sh /entrypoint.sh

RUN chmod +x /entrypoint.sh

ENV PORT=80
EXPOSE 80

ENTRYPOINT ["/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
