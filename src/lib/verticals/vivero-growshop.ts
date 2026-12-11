import type { Vertical } from "./types";

const F = "/fotos/";

/** Vivero y growshop: ficha de cuidados por planta, filtros por luz/riego/ubicación y parafernalia +18. */
export const viveroGrowshop: Vertical = {
  id: "vivero-growshop",
  name: "Vivero y growshop",
  tagline: "Plantas, macetas, sustratos y cultivo",
  categories: [
    { name: "Plantas de interior" },
    { name: "Plantas de exterior" },
    { name: "Suculentas y cactus" },
    { name: "Esquejes" },
    { name: "Macetas" },
    { name: "Sustratos" },
    { name: "Fertilizantes" },
    { name: "Cultivo e iluminación" },
    { name: "Parafernalia", ageRestricted: true },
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
    { cat: 0, name: "Monstera deliciosa", price: 2890000, desc: "La costilla de Adán: hojas grandes y caladas. Crece rápido con buena luz indirecta.", image: F + "plantas-de-interior-trio.jpg", barcode: "2000000000001",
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
    { cat: 4, name: "Maceta autorregable N°16", price: 890000, desc: "Con reserva de agua: regás la mitad de veces.", barcode: "2000000000014",
      attributes: { maceta: "Plástico reciclado" } },
    // Sustratos (5)
    { cat: 5, name: "Sustrato universal 50 L", price: 1150000, desc: "Turba, perlita y compost. Para macetas y canteros.", image: F + "sustrato-pala.jpg", barcode: "2000000000015",
      attributes: { contenido: "50 L" } },
    { cat: 5, name: "Sustrato para cactus y suculentas 5 L", price: 390000, desc: "Con arena y perlita para que drene rápido.", image: F + "brote-en-sustrato.jpg", barcode: "2000000000016",
      attributes: { contenido: "5 L" } },
    // Fertilizantes (6)
    { cat: 6, name: "Fertilizante líquido para floración 1 L", price: 980000, desc: "Rico en fósforo y potasio. 5 ml por litro de agua cada 15 días.", barcode: "2000000000017",
      attributes: { contenido: "1 L" } },
    { cat: 6, name: "Humus de lombriz 5 kg", price: 650000, desc: "Abono orgánico para mezclar con la tierra.", barcode: "2000000000018",
      attributes: { contenido: "5 kg" } },
    // Cultivo e iluminación (7)
    { cat: 7, name: "Panel LED de cultivo 100 W", price: 8900000, compare: 9900000, desc: "Espectro completo, bajo consumo. Cubre 60 × 60 cm.", image: F + "plantines-luz-de-cultivo.jpg", barcode: "2000000000019",
      attributes: { tamano: "30 × 30 cm" } },
    { cat: 7, name: "Kit hidropónico para lechugas", price: 4500000, desc: "Para 12 plantas, con bomba y canaletas. Cosechás en 6 semanas.", image: F + "hidroponia-lechugas.jpg", barcode: "2000000000020",
      attributes: { ubicacion: "Interior y exterior", tamano: "100 × 40 cm" } },
    { cat: 7, name: "Regadera metálica 5 L", price: 1890000, desc: "Pico largo con flor desmontable.", image: F + "regadera-verde.jpg", barcode: "2000000000021",
      attributes: { contenido: "5 L" } },
    // Parafernalia (8, +18)
    { cat: 8, name: "Picador de aluminio 4 partes", price: 950000, desc: "Con tamiz y recolector. 55 mm de diámetro.", barcode: "2000000000022",
      attributes: { tamano: "55 mm" } },
    { cat: 8, name: "Librillo de papel de armar x 50", price: 120000, desc: "Papel fino de arroz, tamaño 1¼.", barcode: "2000000000023",
      attributes: { contenido: "50 hojas" } },
    { cat: 8, name: "Frasco hermético de vidrio 500 ml", price: 680000, desc: "Tapa con cierre de goma. Conserva aromas.", barcode: "2000000000024",
      attributes: { contenido: "500 ml" } },
  ],
};
