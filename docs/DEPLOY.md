# Publicar ArreShop en tu VPS

Probado con Ubuntu 22.04 o 24.04. Necesitás acceso SSH y los puertos 80 y 443 abiertos.

## 1. Instalar Docker (una sola vez)

```bash
curl -fsSL https://get.docker.com | sh
```

## 2. Subir el proyecto

```bash
git clone <tu-repo> mitienda && cd mitienda
# o copialo con scp/rsync
cp .env.example .env
nano .env
```

Variables a completar en `.env`:

| Variable | Valor |
|---|---|
| `POSTGRES_PASSWORD` | una contraseña larga inventada |
| `APP_URL` | `http://IP-DEL-VPS` (cuando tengas dominio: `https://tudominio.com`) |
| `DOMAIN` | `:80` hasta tener dominio; después `tudominio.com` |
| `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` | tu usuario de superadmin (**cambialos**) |
| `APP_SECRET` | clave para cifrar credenciales de los comercios. **Obligatoria**, 32+ caracteres: `openssl rand -base64 48`. No la cambies después (lo cifrado dejaría de leerse). |
| `CRON_SECRET` | clave del disparador de tareas periódicas (carritos abandonados, avisos de stock, reseñas, vencimiento de puntos). **Obligatoria**, 32+ caracteres: `openssl rand -base64 48`. El servicio `cron` del compose llama a `POST /api/cron/run` cada 10 minutos con esta clave. |
| `CVU_WEBHOOK_SECRET` | una clave larga inventada |
| `SEED_DEMO` | `1` si querés la tienda demo "La Esquina" para mostrarla, `0` si no |
| `SMTP_*` | opcional, para que salgan los emails (si no, se registran en el log) |

## 3. Levantar

```bash
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml logs -f app
```

Las migraciones de la base se aplican solas al arrancar. Entrá a `http://IP-DEL-VPS`.

## 4. Cuando compres el dominio

1. En tu proveedor de dominio, apuntá un registro **A** (`@` y `www`) a la IP del VPS.
2. En `.env` poné `DOMAIN=tudominio.com` y `APP_URL=https://tudominio.com`.
3. Ejecutá `docker compose -f docker-compose.prod.yml up -d`. Caddy saca el certificado HTTPS solo.

## Backups

```bash
# base de datos
docker compose -f docker-compose.prod.yml exec db pg_dump -U mitienda mitienda > backup-$(date +%F).sql
# imágenes subidas
docker run --rm -v mitienda_uploads:/u -v $PWD:/b alpine tar czf /b/uploads-$(date +%F).tgz -C /u .
```

Conviene programarlos con `cron` todos los días.

## Actualizar

```bash
git pull
docker compose -f docker-compose.prod.yml up -d --build
```
