// Copia el worker de MapLibre a public/ para servirlo como archivo estático (ver src/components/mapa/mapa-3d.tsx).
import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("public/maplibre", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/maplibre/maplibre-gl-worker.mjs");
