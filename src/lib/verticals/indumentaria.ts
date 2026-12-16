import type { SampleProduct, Vertical } from "./types";

const F = "/fotos/ropa/";
const LETTERS = ["S", "M", "L", "XL", "XXL"];
const color = (...values: string[]) => ({ name: "Color", values });
const size = (values: string[] = LETTERS) => ({ name: "Talle", values });
const pics = (base: string, ...colors: string[]) => colors.map((c) => ({ url: `${F}${base}-${c.toLowerCase()}.jpg`, color: c }));

/** Categorías, en el orden de la tienda. `Básicos` va aparte para poder darle su propia promo ("3 por $X"). */
const CATEGORIES = [{ name: "Remeras" }, { name: "Básicos" }, { name: "Buzos" }, { name: "Pantalones" }, { name: "Camperas" }, { name: "Calzado" }, { name: "Accesorios" }];

/**
 * Muestras neutras, para la tienda de cualquier cliente. Las remeras van al final porque "Lo nuevo" muestra primero
 * lo último que se cargó. La marca de la demo pública (SIESTA) cambia nombres, textos y fotos: ver demo-catalogs.ts.
 */
const samples: SampleProduct[] = [
  { cat: 6, name: "Cinturón de cuero", price: 2490000, desc: "Cuero vacuno con hebilla de metal.\nAncho: 3,5 cm.", options: [size(["90", "100", "110"])], images: [{ url: F + "cinturon.jpg" }] },
  { cat: 6, name: "Anteojos de sol clásicos", price: 2890000, compare: 3400000, desc: "Marco de acetato y lentes con filtro UV400. Vienen con funda.", images: [{ url: F + "anteojos.jpg" }] },
  { cat: 6, name: "Bolso de cuero", price: 11900000, desc: "Doble manija, correa desmontable y bolsillo interno con cierre.", images: [{ url: F + "bolso-cuero.jpg" }] },
  { cat: 6, name: "Gorro de lana con pompón", price: 1690000, featured: true, desc: "Tejido grueso con trenzas. Talle único.", images: [{ url: F + "gorro-lana.jpg" }] },
  { cat: 5, name: "Zapatilla urbana blanca", price: 8900000, featured: true, desc: "Capellada lisa y suela de goma liviana.\nSi estás entre dos números, pedí el más grande.", options: [size(["36", "37", "38", "39", "40", "41", "42", "43"])], stock: { "36": 0, "43": 2 }, images: [{ url: F + "zapatilla-blanca.jpg" }] },
  { cat: 4, name: "Campera de jean", price: 9800000, featured: true, desc: "Jean lavado claro, rígido, con bolsillos al pecho. Calce holgado.", options: [size(["S", "M", "L", "XL"])], stock: { S: 1 }, images: [{ url: F + "campera-jean-puesta.jpg" }] },
  { cat: 3, name: "Jean recto azul", price: 7400000, featured: true, desc: "Denim pesado, tiro medio y pierna recta.", options: [size(["38", "40", "42", "44", "46"])], stock: { "46": 0 }, images: [{ url: F + "jean-detalle.jpg" }] },
  { cat: 3, name: "Pantalón chino", price: 6200000, compare: 6900000, desc: "Gabardina elastizada con puño. Va con zapatilla o con zapato.", options: [size(["38", "40", "42", "44"])], images: [{ url: F + "chino-puesto.jpg" }] },
  { cat: 2, name: "Sweater a rayas", price: 6900000, compare: 8200000, desc: "Punto grueso, cuello redondo.\nLavar a mano y secar en plano.", options: [size(["S", "M", "L"])], stock: { L: 0 }, images: [{ url: F + "sweater-rayas.jpg" }] },
  { cat: 2, name: "Buzo cuello redondo", price: 7900000, desc: "Frisa pesada con puños y cintura en rib. Calce holgado.", options: [color("Crudo", "Gris"), size(["S", "M", "L", "XL"])], images: pics("lisa-buzo", "Crudo", "Gris") },
  { cat: 2, name: "Buzo con capucha", price: 8900000, featured: true, desc: "Frisa pesada, capucha doble y bolsillo canguro. Calce oversize.", options: [color("Negro", "Gris"), size()], stock: { "Negro / XXL": 0, "Negro / M": 3 }, images: pics("lisa-hoodie", "Negro", "Gris") },
  { cat: 1, name: "Musculosa básica", price: 2200000, desc: "Algodón peinado. Sisa amplia.", options: [color("Blanco", "Negro"), size(["S", "M", "L", "XL"])], images: pics("lisa-musculosa", "Blanco", "Negro") },
  { cat: 1, name: "Remera básica oversize", price: 2600000, featured: true, desc: "Algodón 24/1 peinado, hombro caído. La que se usa todos los días.", options: [color("Negro", "Blanco", "Crudo"), size()], stock: { "Blanco / S": 0 }, images: pics("lisa-remera", "Negro", "Blanco", "Crudo") },
  { cat: 0, name: "Remera boxy", price: 4800000, desc: "Algodón pesado, cuello ancho y corte cuadrado.", options: [color("Blanco", "Negro"), size()], images: pics("lisa-remera", "Blanco", "Negro") },
  { cat: 0, name: "Remera manga ancha", price: 5200000, desc: "Algodón pesado con manga hasta el codo.", options: [color("Negro"), size()], stock: { "Negro / S": 0, "Negro / XXL": 0 }, images: pics("lisa-remera", "Negro") },
  { cat: 0, name: "Remera recta", price: 4400000, compare: 5200000, desc: "Algodón liviano, corte recto.", options: [color("Crudo"), size()], images: pics("lisa-remera", "Crudo") },
  { cat: 0, name: "Remera lavada", price: 4800000, featured: true, desc: "Algodón pesado con lavado suave: no achica.", options: [color("Blanco", "Negro"), size()], images: pics("lisa-remera", "Blanco", "Negro") },
  { cat: 0, name: "Remera oversize", price: 4800000, featured: true, desc: "Algodón pesado, hombro caído y cuello firme.", options: [color("Negro", "Crudo"), size()], stock: { "Negro / XL": 0, "Crudo / M": 2 }, images: pics("lisa-remera", "Negro", "Crudo") },
];

export const indumentaria: Vertical = {
  id: "indumentaria",
  name: "Indumentaria",
  tagline: "Ropa, calzado y accesorios",
  defaultStyle: "urbana",
  categories: CATEGORIES,
  attributeFields: [],
  specsTitle: "La prenda",
  features: { ageGate: false },
  bannerText: "Nueva temporada. Comprá online y retirá en el local.",
  samples,
};
