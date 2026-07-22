# Geoportal · Comuna de López

Stack 100% libre: **PostGIS** (base de datos espacial) + **GeoServer**
(publicación de capas WMS/WFS) + **frontend MapLibre GL JS** (visor web).
Pensado para desplegarse en Railway con un consumo de recursos bajo.

## 1. Probarlo en local

```bash
cp .env.example .env
# editá .env con tus contraseñas
docker compose up --build
```

- Frontend: http://localhost:8090
- GeoServer: http://localhost:8080/geoserver (usuario/clave de `.env`)
- PostGIS: localhost:5432

## 2. Desplegar en Railway

Railway no requiere Docker Compose para esto: se crean 3 servicios
dentro de un mismo proyecto, cada uno con su propio contenedor. Así es
más estable y cada pieza escala/reinicia por separado.

### Paso 1 — Base de datos (PostGIS)

1. En Railway: **New Project → Deploy a Template** y buscá el template
   oficial "PostGIS" (`postgis/postgis`), o usá directamente
   https://railway.com/deploy/postgis-spatial-database
2. Railway crea el servicio con volumen persistente ya configurado.
3. Anotá las variables que genera (`PGHOST`, `PGPORT`, `PGUSER`,
   `PGPASSWORD`, `PGDATABASE`) — GeoServer las va a necesitar.

### Paso 2 — GeoServer

1. En el mismo proyecto: **New → Empty Service → Deploy from Docker
   Image**.
2. Imagen: `kartoza/geoserver:2.25.2`
3. Variables (Settings → Variables):
   - `GEOSERVER_ADMIN_USER`
   - `GEOSERVER_ADMIN_PASSWORD`
   - `INITIAL_MEMORY=512M`, `MAXIMUM_MEMORY=1G`
   - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` → referenciá
     las variables del servicio PostGIS (Railway permite hacer
     `${{Postgis.PGHOST}}` etc. desde el picker de variables).
4. **Volumes** → agregá un volumen montado en `/opt/geoserver/data_dir`
   (si no, perdés los workspaces/capas en cada redeploy).
5. **Settings → Networking → Generate Domain**, target port `8080`.
6. Entrá a `https://<tu-dominio>.up.railway.app/geoserver/web` y logueate
   con el usuario/clave que configuraste.

### Paso 3 — Frontend

1. Subí esta carpeta a un repo de GitHub (o conectá el repo existente).
2. En Railway: **New → GitHub Repo**, seleccioná el repo y como *root
   directory* poné `frontend/` (Railway detecta el `Dockerfile`
   automáticamente).
3. Variables:
   - `GEOSERVER_URL` = la URL pública de GeoServer + `/geoserver`
     (ej: `https://geoserver-production-xxxx.up.railway.app/geoserver`)
4. **Settings → Networking → Generate Domain** (Railway inyecta `PORT`
   automáticamente; el `entrypoint.sh` ya lo respeta, no hay que tocar
   nada más).

Al terminar tenés 3 servicios en un mismo proyecto Railway, cada uno con
su dominio, y podés ver el geoportal andando en la URL del frontend.

## 3. Cargar los datos reales de la comuna

Con GeoServer arriba:

1. **Stores → Add new Store → PostGIS** y conectá con los datos del
   Paso 1.
2. Subí el límite de la Comuna de López (shapefile o GeoJSON) a esa
   base, por ejemplo con `ogr2ogr`:

   ```bash
   ogr2ogr -f PostgreSQL PG:"host=<PGHOST> port=<PGPORT> dbname=<DB> \
     user=<USER> password=<PASS>" limite_comuna.geojson \
     -nln comuna_limite -nlt PROMOTE_TO_MULTI
   ```

3. **Layers → Add a new layer**, elegí el store y publicá
   `comuna_limite`.
4. Ajustá `frontend/config.js.template` (`boundaryLayer`, `center`,
   `zoom`) con el workspace real (ej. `lopez:comuna_limite`) y las
   coordenadas del centro de la comuna, y hacé redeploy del frontend.

## 4. Próximos pasos posibles

- Agregar más capas temáticas (catastro, alumbrado, arbolado, obras)
  como nuevas layers en GeoServer — el frontend las suma con el mismo
  patrón WMS.
- Reemplazar las capas WMS raster por **vector tiles** (más livianas)
  usando `pg_tileserv` o `martin` como servicio adicional en Railway.
- Agregar autenticación al frontend si algunas capas son internas.

## Costos en Railway

Es pago por uso (RAM/CPU/red), sin capa gratuita permanente. Este stack
liviano (PostGIS chico + GeoServer con 512MB–1GB + un nginx estático)
es barato comparado con alternativas más pesadas tipo GeoNode. Revisá
precios actuales en https://railway.com/pricing antes de desplegar en
producción.
