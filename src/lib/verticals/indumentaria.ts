import type { SampleProduct, Vertical } from "./types";

const F = "/fotos/ropa/";
const LETTERS = ["S", "M", "L", "XL", "XXL"];
const color = (...values: string[]) => ({ name: "Color", values });
const size = (values: string[] = LETTERS) => ({ name: "Talle", values });
const pics = (base: string, ...colors: string[]) => colors.map((c) => ({ url: `${F}${base}-${c.toLowerCase()}.jpg?v=2`, color: c }));

const FLAT = "Medidas de la prenda apoyada, en centímetros. Compará con una que ya te quede bien.";
/** "S 56 70 22" → talle y sus medidas. */
const rows = (...lines: string[]) => lines.map((l) => { const [s, ...values] = l.split(" "); return { size: s, values }; });

/** Categorías, en el orden de la tienda. `Básicos` va aparte para poder darle su propia promo ("3 por $X"). */
const CATEGORIES = [{ name: "Remeras" }, { name: "Básicos" }, { name: "Buzos" }, { name: "Pantalones" }, { name: "Camperas" }, { name: "Calzado" }, { name: "Accesorios" }];

const CARE = "Lavar con agua fría y del revés. No usar secarropas.";

/**
 * Muestras neutras, para la tienda de cualquier cliente. Las remeras van al final porque "Lo nuevo" muestra primero
 * lo último que se cargó. La marca de la demo pública (SIESTA) cambia nombres, textos y fotos: ver demo-catalogs.ts.
 */
const samples: SampleProduct[] = [
  { cat: 6, name: "Cinturón de cuero", attributes: { genero: "Unisex", tela: "Cuero vacuno" }, price: 2490000, desc: "Cuero vacuno con hebilla de metal.\nAncho: 3,5 cm.", options: [size(["90", "100", "110"])], images: [{ url: F + "cinturon.jpg?v=2" }] },
  { cat: 6, name: "Anteojos de sol clásicos", attributes: { genero: "Unisex" }, price: 2890000, compare: 3400000, desc: "Marco de acetato y lentes con filtro UV400. Vienen con funda.", images: [{ url: F + "anteojos.jpg?v=2" }] },
  { cat: 6, name: "Bolso de cuero", attributes: { genero: "Unisex", tela: "Cuero vacuno" }, price: 11900000, desc: "Doble manija, correa desmontable y bolsillo interno con cierre.", images: [{ url: F + "bolso-cuero.jpg?v=2" }] },
  { cat: 6, name: "Gorro de lana con pompón", attributes: { genero: "Unisex", tela: "Lana y acrílico", cuidados: "Lavar a mano con agua fría." }, price: 1690000, featured: true, desc: "Tejido grueso con trenzas. Talle único.", images: [{ url: F + "gorro-lana.jpg?v=2" }] },
  { cat: 5, name: "Zapatilla urbana blanca", attributes: { genero: "Unisex", cuidados: "Limpiar con paño húmedo." }, price: 8900000, featured: true, desc: "Capellada lisa y suela de goma liviana.\nSi estás entre dos números, pedí el más grande.", options: [size(["36", "37", "38", "39", "40", "41", "42", "43"])], stock: { "36": 0, "43": 2 }, images: [{ url: F + "zapatilla-blanca.jpg?v=2" }] },
  { cat: 4, name: "Campera de jean", attributes: { calce: "Oversize", genero: "Unisex", tela: "Denim 100% algodón", cuidados: CARE }, price: 9800000, featured: true, desc: "Jean lavado claro, rígido, con bolsillos al pecho. Calce holgado.", options: [size(["S", "M", "L", "XL"])], stock: { S: 1 }, images: [{ url: F + "campera-jean-puesta.jpg?v=2" }] },
  { cat: 3, name: "Jean recto azul", attributes: { calce: "Regular", genero: "Hombre", tela: "Denim 100% algodón", cuidados: CARE }, price: 7400000, featured: true, desc: "Denim pesado, tiro medio y pierna recta.", options: [size(["38", "40", "42", "44", "46"])], stock: { "46": 0 }, images: [{ url: F + "jean-detalle.jpg?v=2" }] },
  { cat: 3, name: "Pantalón chino", attributes: { calce: "Slim", genero: "Hombre", tela: "Gabardina con elastano", cuidados: CARE }, price: 6200000, compare: 6900000, desc: "Gabardina elastizada con puño. Va con zapatilla o con zapato.", options: [size(["38", "40", "42", "44"])], images: [{ url: F + "chino-puesto.jpg?v=2" }] },
  { cat: 2, name: "Sweater a rayas", attributes: { calce: "Regular", genero: "Mujer", tela: "Punto de algodón", cuidados: "Lavar a mano y secar en plano." }, price: 6900000, compare: 8200000, desc: "Punto grueso, cuello redondo.\nLavar a mano y secar en plano.", options: [size(["S", "M", "L"])], stock: { L: 0 }, images: [{ url: F + "sweater-rayas.jpg?v=2" }] },
  { cat: 2, name: "Buzo cuello redondo", attributes: { calce: "Oversize", genero: "Unisex", tela: "Frisa de algodón", gramaje: "320 g/m²", cuidados: CARE }, price: 7900000, desc: "Frisa pesada con puños y cintura en rib. Calce holgado.", options: [color("Crudo", "Gris"), size(["S", "M", "L", "XL"])], images: pics("lisa-buzo", "Crudo", "Gris") },
  { cat: 2, name: "Buzo con capucha", attributes: { calce: "Oversize", genero: "Unisex", tela: "Frisa de algodón", gramaje: "360 g/m²", cuidados: CARE }, price: 8900000, featured: true, desc: "Frisa pesada, capucha doble y bolsillo canguro. Calce oversize.", options: [color("Negro", "Gris"), size()], stock: { "Negro / XXL": 0, "Negro / M": 3 }, images: pics("lisa-hoodie", "Negro", "Gris") },
  { cat: 1, name: "Musculosa básica", attributes: { calce: "Regular", genero: "Unisex", tela: "Algodón peinado", gramaje: "180 g/m²", cuidados: CARE }, chart: 1, price: 2200000, desc: "Algodón peinado. Sisa amplia.", options: [color("Blanco", "Negro"), size(["S", "M", "L", "XL"])], images: pics("lisa-musculosa", "Blanco", "Negro") },
  { cat: 1, name: "Remera básica oversize", attributes: { calce: "Oversize", genero: "Unisex", tela: "Algodón 24/1 peinado", gramaje: "190 g/m²", cuidados: CARE }, price: 2600000, featured: true, desc: "Algodón 24/1 peinado, hombro caído. La que se usa todos los días.", options: [color("Negro", "Blanco", "Crudo"), size()], stock: { "Blanco / S": 0 }, images: pics("lisa-remera", "Negro", "Blanco", "Crudo") },
  { cat: 0, name: "Remera boxy", attributes: { calce: "Oversize", genero: "Unisex", tela: "Algodón peinado", gramaje: "240 g/m²", cuidados: CARE }, price: 4800000, desc: "Algodón pesado, cuello ancho y corte cuadrado.", options: [color("Blanco", "Negro"), size()], images: pics("lisa-remera", "Blanco", "Negro") },
  { cat: 0, name: "Remera manga ancha", attributes: { calce: "Oversize", genero: "Unisex", tela: "Algodón peinado", gramaje: "240 g/m²", cuidados: CARE }, price: 5200000, desc: "Algodón pesado con manga hasta el codo.", options: [color("Negro"), size()], stock: { "Negro / S": 0, "Negro / XXL": 0 }, images: pics("lisa-remera", "Negro") },
  { cat: 0, name: "Remera recta", attributes: { calce: "Regular", genero: "Unisex", tela: "Algodón peinado", gramaje: "180 g/m²", cuidados: CARE }, chart: 1, price: 4400000, compare: 5200000, desc: "Algodón liviano, corte recto.", options: [color("Crudo"), size()], images: pics("lisa-remera", "Crudo") },
  { cat: 0, name: "Remera lavada", attributes: { calce: "Regular", genero: "Unisex", tela: "Algodón lavado", gramaje: "220 g/m²", cuidados: CARE }, chart: 1, price: 4800000, featured: true, desc: "Algodón pesado con lavado suave: no achica.", options: [color("Blanco", "Negro"), size()], images: pics("lisa-remera", "Blanco", "Negro") },
  { cat: 0, name: "Remera oversize", attributes: { calce: "Oversize", genero: "Unisex", tela: "Algodón peinado", gramaje: "240 g/m²", cuidados: CARE }, price: 4800000, featured: true, desc: "Algodón pesado, hombro caído y cuello firme.", options: [color("Negro", "Crudo"), size()], stock: { "Negro / XL": 0, "Crudo / M": 2 }, images: pics("lisa-remera", "Negro", "Crudo") },
];

export const indumentaria: Vertical = {
  id: "indumentaria",
  name: "Indumentaria",
  tagline: "Ropa, calzado y accesorios",
  defaultStyle: "urbana",
  categories: CATEGORIES,
  attributeFields: [
    { key: "calce", label: "Calce", type: "select", options: ["Slim", "Regular", "Oversize"], filterable: true },
    { key: "genero", label: "Género", type: "select", options: ["Mujer", "Hombre", "Unisex", "Niños"], filterable: true, matchAll: { value: "Unisex", in: ["Mujer", "Hombre"] } },
    { key: "tela", label: "Tela", type: "text" },
    { key: "gramaje", label: "Gramaje", type: "text" },
    { key: "modelo", label: "En la foto", type: "text" },
    { key: "cuidados", label: "Cuidados", type: "text" },
  ],
  variantFilters: true,
  sizeCharts: [
    { name: "Remera oversize", note: FLAT, columns: ["Ancho", "Largo", "Manga"], cats: [0, 1], rows: rows("S 56 70 22", "M 58 72 23", "L 60 74 24", "XL 62 76 25", "XXL 65 78 26") },
    { name: "Remera recta y musculosa", note: FLAT, columns: ["Ancho", "Largo"], cats: [], rows: rows("S 49 69", "M 52 71", "L 55 73", "XL 58 75", "XXL 61 77") },
    { name: "Buzos y camperas", note: FLAT, columns: ["Ancho", "Largo", "Manga"], cats: [2, 4], rows: rows("S 58 66 58", "M 60 68 59", "L 62 70 60", "XL 65 72 61", "XXL 68 74 62") },
    { name: "Pantalones", note: FLAT, columns: ["Cintura", "Cadera", "Largo"], cats: [3], rows: rows("38 39 49 102", "40 41 51 103", "42 43 53 104", "44 45 55 105", "46 47 57 106") },
    { name: "Calzado", note: "Largo de la plantilla en centímetros. Medí tu pie del talón a la punta y sumale medio centímetro.", columns: ["Plantilla"], cats: [5], rows: rows("36 23,5", "37 24", "38 24,5", "39 25", "40 26", "41 26,5", "42 27", "43 28") },
  ],
  demo: {
    installments: 3,
    promotions: [
      { name: "2x1 en remeras", type: "N_FOR_M", buyQty: 2, payQty: 1, cats: [0] },
      { name: "Llevá 3 básicas", type: "N_FOR_PRICE", buyQty: 3, packPrice: 6200000, cats: [1] },
    ],
    collections: [
      { name: "Nueva temporada", description: "Lo último que entró: algodón pesado, calces amplios y colores que combinan entre sí.", image: F + "lisa-hoodie-negro.jpg?v=2", samples: [17, 16, 15, 14, 13, 10, 9], inMenu: true },
    ],
  },
  specsTitle: "La prenda",
  features: { ageGate: false },
  bannerText: "Nueva temporada. Comprá online y retirá en el local.",
  samples,
};
