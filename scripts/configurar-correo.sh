#!/bin/bash
# Conecta ArreShop con un servidor de correo (SMTP) y manda un mail de prueba.
# Por defecto propone Resend; sirve igual con cualquier otro, incluso uno propio.
# La clave no se muestra ni queda en el historial. Si la prueba falla, vuelve a lo anterior.
set -euo pipefail
ENV=/etc/arreshop/arreshop.env
[ "$(id -u)" = 0 ] || { echo "Corrélo como root."; exit 1; }

read -rp "Servidor [smtp.resend.com]: " HOST; HOST=${HOST:-smtp.resend.com}
read -rp "Puerto [465]: " PORT; PORT=${PORT:-465}
read -rp "Usuario [resend]: " USUARIO; USUARIO=${USUARIO:-resend}
read -rsp "Clave (en Resend empieza con re_): " CLAVE; echo
read -rp "Mail que figura como remitente (ej: avisos@mail.vaztech.com.ar): " DESDE
read -rp "¿A qué mail mando la prueba? " PRUEBA
for v in "$HOST" "$PORT" "$USUARIO" "$CLAVE" "$DESDE" "$PRUEBA"; do
  [ -n "$v" ] || { echo "Falta un dato."; exit 1; }
  # Se guardan entre comillas simples: ninguna puede traer una.
  case "$v" in *"'"*|*$'\n'*) echo "Los datos no pueden llevar comillas simples."; exit 1;; esac
done

echo "Mandando un mail de prueba…"
cd /srv/arreshop/web
SMTP_HOST="$HOST" SMTP_PORT="$PORT" SMTP_USER="$USUARIO" SMTP_PASS="$CLAVE" DESDE="$DESDE" PRUEBA="$PRUEBA" \
  setpriv --reuid=arreshop --regid=arreshop --init-groups node -e '
const n = require("nodemailer"), e = process.env;
n.createTransport({ host: e.SMTP_HOST, port: +e.SMTP_PORT, secure: e.SMTP_PORT === "465" || e.SMTP_PORT === "2465", auth: { user: e.SMTP_USER, pass: e.SMTP_PASS } })
  .sendMail({ from: { name: "ArreShop", address: e.DESDE }, to: e.PRUEBA, subject: "ArreShop ya puede mandar mails", text: "Si leés esto, el correo quedó conectado." })
  .then(() => console.log("Enviado."), (x) => { console.error("No salió: " + x.message); process.exit(1); });' \
  || { echo "No cambié nada. Revisá la clave y que el dominio del remitente esté verificado."; exit 1; }

RESPALDO="$ENV.antes-del-correo"
cp -p "$ENV" "$RESPALDO"
NUEVO=$(mktemp -p /etc/arreshop)
grep -vE '^SMTP_(HOST|PORT|USER|PASS|FROM)=' "$ENV" > "$NUEVO"
printf "SMTP_HOST='%s'\nSMTP_PORT='%s'\nSMTP_USER='%s'\nSMTP_PASS='%s'\nSMTP_FROM='ArreShop <%s>'\n" "$HOST" "$PORT" "$USUARIO" "$CLAVE" "$DESDE" >> "$NUEVO"
chown --reference="$ENV" "$NUEVO"; chmod --reference="$ENV" "$NUEVO"
mv "$NUEVO" "$ENV"
systemctl restart arreshop-web
sleep 3
systemctl is-active --quiet arreshop-web || { mv "$RESPALDO" "$ENV"; systemctl restart arreshop-web; echo "La tienda no arrancó: volví a lo anterior."; exit 1; }
rm -f "$RESPALDO"
echo "Listo: ArreShop ya manda mails desde $DESDE. Fijate si llegó la prueba (mirá también en spam)."
