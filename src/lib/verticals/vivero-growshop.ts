import type { SampleProduct, Vertical } from "./types";
import { growshop } from "./growshop";

const F = "/fotos/";

/** Vivero y growshop: ficha de cuidados por planta, filtros por luz/riego/ubicación y parafernalia +18. */
export const viveroGrowshop: Vertical = {
  id: "vivero-growshop",
  name: "Vivero y growshop",
  tagline: "Plantas, macetas, sustratos y cultivo",
  sections: [
    { name: "Vivero", slug: "vivero", description: "Plantas, esquejes, macetas y tierras" },
    // Grow pide la edad: indoor, luces, extracción, hidroponia y parafernalia. Fertilizantes y medidores sirven
    // también para jardinería, así que van en Vivero.
    { name: "Grow", slug: "grow", description: "Indoor, luces, extracción y parafernalia", ageRestricted: true },
  ],
  categories: [
    { name: "Plantas de interior", section: "vivero" }, // 0
    { name: "Plantas de exterior", section: "vivero" }, // 1
    { name: "Suculentas y cactus", section: "vivero" }, // 2
    { name: "Esquejes", section: "vivero" }, // 3
    { name: "Macetas", section: "vivero" }, // 4
    { name: "Sustratos y tierras", section: "vivero" }, // 5
    { name: "Herramientas", section: "vivero" }, // 6
    { name: "Fertilizantes", section: "vivero" }, // 7
    { name: "Medición", section: "vivero" }, // 8
    { name: "Indoor e iluminación", section: "grow" }, // 9
    { name: "Extracción y clima", section: "grow" }, // 10
    { name: "Parafernalia", section: "grow", ageRestricted: true }, // 11
  ],
  attributeFields: [
    { key: "luz", label: "Luz", type: "select", options: ["Sol pleno", "Media sombra", "Sombra"], filterable: true, icon: "sun" },
    { key: "riego", label: "Riego", type: "select", options: ["Poco", "Moderado", "Frecuente"], filterable: true, icon: "droplet" },
    { key: "ubicacion", label: "Ubicación", type: "select", options: ["Interior", "Exterior", "Interior y exterior"], filterable: true, icon: "home" },
    { key: "mascotas", label: "Apta mascotas", type: "boolean", filterable: true, icon: "paw" },
    { key: "tamano", label: "Tamaño aprox.", type: "text" },
    { key: "maceta", label: "Maceta", type: "text" },
    { key: "contenido", label: "Contenido", type: "text" },
  ],
  specsTitle: "Ficha de cuidados",
  features: { ageGate: true },
  bannerText: "Plantas sanas, criadas acá. Retirá en el vivero o te las llevamos.",
  pages: [
    {
      title: "Cuidados al recibir tu planta",
      slug: "cuidados-al-recibir",
      content:
        "1. Sacala de la bolsa o caja apenas llegue y dejala respirar.\n2. Ubicala según su ficha de cuidados: no todas quieren sol directo.\n3. Esperá 2 o 3 días para trasplantar: el viaje ya es un cambio grande.\n4. Regá solo si la tierra está seca al tacto, a 2 cm de profundidad.\n5. Es normal que pierda alguna hoja la primera semana. Si tenés dudas, escribinos por WhatsApp con una foto.",
    },
  ],
  samples: [
    // Plantas de interior (0)
    { cat: 0, name: "Monstera deliciosa", price: 2890000, compare: 3390000, desc: "La costilla de Adán: hojas grandes y caladas. Crece rápido con buena luz indirecta.", image: F + "plantas-de-interior-trio.jpg", barcode: "2000000000001",
      attributes: { luz: "Media sombra", riego: "Moderado", ubicacion: "Interior", mascotas: false, tamano: "60 cm", maceta: "N°20 plástica" } },
    { cat: 0, name: "Maranta tricolor", price: 1590000, desc: "Hojas pintadas que se cierran de noche. Le gusta la humedad.", image: F + "hoja-maranta.jpg", barcode: "2000000000002",
      attributes: { luz: "Sombra", riego: "Frecuente", ubicacion: "Interior", mascotas: true, tamano: "25 cm", maceta: "N°14" } },
    { cat: 0, name: "Potus colgante", price: 1190000, desc: "La más fácil de todas. Ideal para estantes y colgantes.", image: F + "estante-colgantes.jpg", barcode: "2000000000003",
      attributes: { luz: "Media sombra", riego: "Poco", ubicacion: "Interior", mascotas: false, tamano: "Guías de 40 cm", maceta: "N°14 colgante" } },
    // Plantas de exterior (1)
    { cat: 1, name: "Lavanda", price: 990000, desc: "Aromática y resistente. Florece de primavera a otoño y atrae abejas.", image: F + "lavanda-maceta-barro.jpg", barcode: "2000000000004",
      attributes: { luz: "Sol pleno", riego: "Poco", ubicacion: "Exterior", mascotas: true, tamano: "35 cm", maceta: "N°16 de barro" } },
    { cat: 1, name: "Salvia ornamental", price: 850000, desc: "Flores violetas todo el verano. Aguanta el calor del patio.", image: F + "aromaticas-salvia.jpg", barcode: "2000000000005",
      attributes: { luz: "Sol pleno", riego: "Moderado", ubicacion: "Exterior", mascotas: true, tamano: "30 cm", maceta: "N°14" } },
    { cat: 1, name: "Kit de aromáticas x 3", price: 1650000, compare: 1950000, desc: "Albahaca, tomillo y orégano en vasitos, listos para la ventana o la huerta.", image: F + "aromaticas-vasitos.jpg", barcode: "2000000000006",
      attributes: { luz: "Sol pleno", riego: "Frecuente", ubicacion: "Interior y exterior", mascotas: true, tamano: "15 cm c/u", maceta: "Vasitos N°10" } },
    // Suculentas y cactus (2)
    { cat: 2, name: "Aloe vera", price: 790000, desc: "Medicinal y casi indestructible. Regá cada 15 días.", image: F + "aloe-maceta-blanca.jpg", barcode: "2000000000007",
      attributes: { luz: "Sol pleno", riego: "Poco", ubicacion: "Interior y exterior", mascotas: false, tamano: "25 cm", maceta: "N°12 cerámica" } },
    { cat: 2, name: "Combo 4 suculentas", price: 1290000, desc: "Cuatro variedades distintas en macetitas blancas.", image: F + "suculentas-macetas-blancas.jpg", barcode: "2000000000008",
      attributes: { luz: "Sol pleno", riego: "Poco", ubicacion: "Interior y exterior", mascotas: true, tamano: "8 cm c/u", maceta: "N°8 cerámica" } },
    { cat: 2, name: "Cactus surtido", price: 450000, desc: "Elegimos uno lindo para vos. Cada uno es distinto.", image: F + "estante-cactus.jpg", barcode: "2000000000009",
      attributes: { luz: "Sol pleno", riego: "Poco", ubicacion: "Interior y exterior", mascotas: true, tamano: "10 cm", maceta: "N°10" } },
    // Esquejes (3)
    { cat: 3, name: "Esqueje de potus enraizado", price: 350000, desc: "Con raíces de 3 cm, listo para pasar a tierra.", image: F + "plantin-vaso-ventana.jpg", barcode: "2000000000010",
      attributes: { luz: "Media sombra", riego: "Frecuente", ubicacion: "Interior", mascotas: false, tamano: "15 cm" } },
    { cat: 3, name: "Bandeja de plantines de estación x 6", price: 980000, desc: "Plantines de flores de estación para canteros.", image: F + "vivero-plantines-bandeja.jpg", barcode: "2000000000011",
      attributes: { luz: "Sol pleno", riego: "Frecuente", ubicacion: "Exterior", mascotas: true, tamano: "10 cm c/u" } },
    // Macetas (4)
    { cat: 4, name: "Maceta de barro", price: 520000, desc: "Barro cocido artesanal, con agujero de drenaje.", image: F + "maceta-barro-cubresuelo.jpg", barcode: "2000000000012",
      options: [{ name: "Tamaño", values: ["N°12", "N°16", "N°20"] }], attributes: { maceta: "Barro cocido" } },
    { cat: 4, name: "Jardinera de madera", price: 2450000, desc: "Pino tratado, 60 cm de largo. Ideal para balcones.", image: F + "jardinera-madera-lavanda.jpg", barcode: "2000000000013",
      attributes: { tamano: "60 × 20 × 18 cm", maceta: "Pino tratado" } },
    { cat: 4, name: "Maceta autorregable N°16", price: 890000, compare: 1050000, desc: "Con reserva de agua: regás la mitad de veces.", barcode: "2000000000014",
      attributes: { maceta: "Plástico reciclado" } },
    // Sustratos (5)
    { cat: 5, name: "Sustrato universal 50 L", price: 1150000, compare: 1390000, desc: "Turba, perlita y compost. Para macetas y canteros.", image: F + "sustrato-pala.jpg", barcode: "2000000000015",
      attributes: { contenido: "50 L" } },
    { cat: 5, name: "Sustrato para cactus y suculentas 5 L", price: 390000, desc: "Con arena y perlita para que drene rápido.", image: F + "brote-en-sustrato.jpg", barcode: "2000000000016",
      attributes: { contenido: "5 L" } },
    // Fertilizantes
    { cat: 7, name: "Fertilizante líquido para floración 1 L", price: 980000, desc: "Rico en fósforo y potasio. 5 ml por litro de agua cada 15 días.", barcode: "2000000000017",
      attributes: { contenido: "1 L" } },
    { cat: 5, name: "Humus de lombriz 5 kg", price: 650000, desc: "Abono orgánico para mezclar con la tierra.", barcode: "2000000000018",
      attributes: { contenido: "5 kg" } },
    // Cultivo e iluminación (7, Grow)
    { cat: 9, name: "Panel LED de cultivo 100 W", price: 8900000, compare: 9900000, desc: "Espectro completo, bajo consumo. Cubre 60 × 60 cm.", image: F + "plantines-luz-de-cultivo.jpg", barcode: "2000000000019",
      attributes: { tamano: "30 × 30 cm" } },
    { cat: 9, name: "Kit hidropónico para lechugas", price: 4500000, desc: "Para 12 plantas, con bomba y canaletas. Cosechás en 6 semanas.", image: F + "hidroponia-lechugas.jpg", barcode: "2000000000020",
      attributes: { ubicacion: "Interior y exterior", tamano: "100 × 40 cm" } },
    { cat: 6, name: "Guantes de jardinería", price: 650000, desc: "Palma de látex que no deja pasar la tierra y puño elastizado.", image: F + "herramientas-guantes.jpg", barcode: "2000000000025",
      attributes: { tamano: "Talle único" } },
    { cat: 6, name: "Regadera metálica 5 L", price: 1890000, desc: "Pico largo con flor desmontable.", image: F + "regadera-verde.jpg", barcode: "2000000000021",
      attributes: { contenido: "5 L" } },
    // Parafernalia (11, Grow +18)
    { cat: 11, name: "Picador de aluminio 4 partes", price: 950000, desc: "Con tamiz y recolector. 55 mm de diámetro.", barcode: "2000000000022",
      attributes: { tamano: "55 mm" } },
    { cat: 11, name: "Librillo de papel de armar x 50", price: 120000, desc: "Papel fino de arroz, tamaño 1¼.", barcode: "2000000000023",
      attributes: { contenido: "50 hojas" } },
    { cat: 11, name: "Frasco hermético de vidrio 500 ml", price: 680000, desc: "Tapa con cierre de goma. Conserva aromas.", barcode: "2000000000024",
      attributes: { contenido: "500 ml" } },
    // Del rubro Growshop: fertilizantes y medidores van a Vivero; el timer de luces, a Indoor
    ...fromGrow([
      ["Carpa indoor 80×80×160 cm", 9],
      ["Extractor de aire 4\" (100 mm)", 10],
      ["Ventilador clip 15 cm", 10],
      ["Top Crop Veg 250 ml", 7],
      ["Top Crop Candy 250 ml", 7],
      ["Medidor de pH digital", 8],
      ["Termohigrómetro digital", 8],
      ["Timer analógico", 9],
    ]),
  ],
};

/** Combo de muestra: los ítems van por nombre y el precio sale de la suma con un descuento (redondeado a $100). */
function combo(name: string, desc: string, cat: number, off: number, items: [sample: string, qty: number][], image?: string) {
  const parts = items.map(([n, qty]) => {
    const sample = viveroGrowshop.samples.findIndex((x) => x.name === n);
    if (sample < 0) throw new Error(`Falta la muestra "${n}" para el combo "${name}"`);
    return { sample, qty };
  });
  const sum = parts.reduce((t, it) => t + viveroGrowshop.samples[it.sample].price * it.qty, 0);
  return { name, desc, cat, image, price: Math.round((sum * (1 - off)) / 10000) * 10000, items: parts };
}

viveroGrowshop.sampleBundles = [
  combo("Kit indoor inicial", "Todo para arrancar tu primer indoor: carpa, luz, extracción y timer, listo para armar.", 9, 0.12,
    [["Carpa indoor 80×80×160 cm", 1], ["Panel LED de cultivo 100 W", 1], ['Extractor de aire 4" (100 mm)', 1], ["Timer analógico", 1]]),
  combo("Combo nutrición Top Crop", "Crecimiento y floración de la misma línea, más el medidor para controlar el pH del riego.", 7, 0.1,
    [["Top Crop Veg 250 ml", 1], ["Top Crop Candy 250 ml", 1], ["Medidor de pH digital", 1]]),
  combo("Kit huerta en casa", "Aromáticas, maceta, sustrato y regadera: tu huerta en el balcón en una sola compra.", 1, 0.1,
    [["Kit de aromáticas x 3", 1], ["Maceta de barro", 1], ["Sustrato universal 50 L", 1], ["Regadera metálica 5 L", 1]], F + "aromaticas-vasitos.jpg"),
];

/** Toma muestras del rubro Growshop por nombre, con la categoría de este rubro y solo los atributos que este rubro define. */
function fromGrow(picks: [name: string, cat: number][]): SampleProduct[] {
  const keys = new Set(["contenido", "tamano"]);
  return picks.map(([name, cat], i) => {
    const p = growshop.samples.find((x) => x.name === name);
    if (!p) throw new Error(`Falta la muestra de grow "${name}"`);
    const attributes = Object.fromEntries(Object.entries(p.attributes ?? {}).filter(([k]) => keys.has(k)));
    return { ...p, cat, attributes, barcode: `2000000001${String(i).padStart(3, "0")}` };
  });
}
