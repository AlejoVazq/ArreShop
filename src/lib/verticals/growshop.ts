import type { Vertical } from "./types";

const F = "/fotos/";

/**
 * Growshop: indoor, iluminación, clima, fertilizantes por etapa y parafernalia.
 * La tienda entera pide +18 al entrar. Sin semillas ni esquejes de cannabis (terreno legal gris).
 * Precios de referencia de diciembre de 2026 relevados en growshops online argentinos.
 */
export const growshop: Vertical = {
  id: "growshop",
  name: "Growshop",
  tagline: "Indoor, iluminación, fertilizantes y parafernalia",
  categories: [
    { name: "Carpas e indoor" }, // 0
    { name: "Iluminación" }, // 1
    { name: "Extracción y clima" }, // 2
    { name: "Fertilizantes" }, // 3
    { name: "Sustratos y macetas" }, // 4
    { name: "Medición y control" }, // 5
    { name: "Esquejes y enraizado" }, // 6
    { name: "Cosecha y curado" }, // 7
    { name: "Parafernalia", ageRestricted: true }, // 8
  ],
  attributeFields: [
    { key: "marca", label: "Marca", type: "text", icon: "tag" },
    { key: "etapa", label: "Etapa", type: "select", options: ["Crecimiento", "Floración", "Todo el ciclo"], filterable: true, icon: "sprout" },
    { key: "cobertura", label: "Cobertura", type: "select", options: ["60×60", "80×80", "100×100", "120×120"], filterable: true, icon: "ruler" },
    { key: "potencia", label: "Potencia", type: "text", icon: "zap" },
    { key: "contenido", label: "Contenido", type: "text" },
  ],
  specsTitle: "Detalles",
  features: { ageGate: true, adultOnly: true },
  bannerText: "Todo para tu indoor, con asesoramiento de verdad. Retirá en el local o te lo mandamos.",
  pages: [
    {
      title: "Cómo armar tu primer indoor",
      slug: "primer-indoor",
      content:
        "1. Elegí el espacio: una carpa de 80×80 alcanza para empezar y entra en cualquier placard.\n2. Calculá la luz por la cobertura: un panel LED de 150 W cubre bien 80×80.\n3. Sumá extracción: un extractor de 4\" con filtro de carbón renueva el aire y saca el olor.\n4. Usá un sustrato aireado y macetas de tela de 10 a 20 litros.\n5. Programá el timer: 18 horas de luz en crecimiento y 12 en floración.\n6. Fertilizá de a poco, siguiendo la tabla de la marca, y medí el pH del agua (entre 6 y 6,5).\n7. Controlá temperatura y humedad con un termohigrómetro: entre 22 y 28 °C.\n8. ¿Dudas? Escribinos por WhatsApp con una foto y te ayudamos.",
    },
  ],
  samples: [
    // Los 4 primeros salen como destacados.
    { cat: 1, name: "Panel LED cuántico 150 W", price: 18125000, compare: 19990000, desc: "Espectro completo para todo el ciclo. Bajo consumo y casi sin calor: ideal para carpas de 80×80.", image: F + "plantines-luz-de-cultivo.jpg", barcode: "2100000000001",
      attributes: { marca: "Growtech", potencia: "150 W", cobertura: "80×80", etapa: "Todo el ciclo" } },
    { cat: 0, name: "Carpa indoor 80×80×160 cm", price: 11990000, compare: 13490000, desc: "Interior de mylar reflectivo, estructura metálica y ventanas para extracción de 4\" y 6\".", barcode: "2100000000002",
      attributes: { marca: "Growtech", cobertura: "80×80" } },
    { cat: 3, name: "Top Crop Candy 250 ml", price: 1048900, desc: "Potenciador de floración: más azúcares, aroma y peso en la cosecha.", image: F + "grow-plantas-floracion.jpg", barcode: "2100000000003",
      attributes: { marca: "Top Crop", etapa: "Floración", contenido: "250 ml" } },
    { cat: 4, name: "Sustrato Growmix Multipro 80 L", price: 3101000, desc: "Turba, perlita y humus listos para usar. pH estabilizado.", image: F + "sustrato-pala.jpg", barcode: "2100000000004",
      attributes: { marca: "Growmix", contenido: "80 L" } },

    { cat: 0, name: "Carpa indoor 60×60×140 cm", price: 8990000, desc: "Para empezar en poco espacio. Mylar reflectivo y cierre a prueba de luz.", barcode: "2100000000005",
      attributes: { marca: "Growtech", cobertura: "60×60" } },
    { cat: 0, name: "Carpa indoor 100×100×200 cm", price: 16490000, desc: "Para 4 a 6 plantas. Bandeja impermeable y doble ventana de extracción.", barcode: "2100000000006",
      attributes: { marca: "Growtech", cobertura: "100×100" } },
    { cat: 1, name: "Panel LED cuántico 100 W", price: 12990000, desc: "El punto de partida para una carpa de 60×60. Driver regulable.", barcode: "2100000000007",
      attributes: { marca: "Growtech", potencia: "100 W", cobertura: "60×60", etapa: "Todo el ciclo" } },
    { cat: 1, name: "Panel LED cuántico 240 W", price: 28990000, desc: "Para carpas de 100×100. Dos drivers y dimmer para cada etapa.", barcode: "2100000000008",
      attributes: { marca: "Growtech", potencia: "240 W", cobertura: "100×100", etapa: "Todo el ciclo" } },
    { cat: 2, name: "Extractor de aire 4\" (100 mm)", price: 3181800, desc: "Silencioso y de bajo consumo. Renueva el aire de una carpa de hasta 100×100.", barcode: "2100000000009",
      attributes: { potencia: "25 W", contenido: "180 m³/h" } },
    { cat: 2, name: "Extractor de aire 6\" (150 mm)", price: 5490000, desc: "Para carpas grandes o salas. Se combina con filtro de carbón de 6\".", barcode: "2100000000010",
      attributes: { potencia: "45 W", contenido: "450 m³/h" } },
    { cat: 2, name: "Filtro de carbón activado 4\"", price: 4290000, desc: "Saca el olor del aire que sale de la carpa. Dura de 12 a 18 meses.", barcode: "2100000000011" },
    { cat: 2, name: "Ventilador clip 15 cm", price: 1890000, desc: "Mueve el aire entre las plantas y fortalece los tallos. Se engancha al caño de la carpa.", barcode: "2100000000012" },
    { cat: 3, name: "Top Crop Veg 250 ml", price: 936100, desc: "Base de crecimiento rica en nitrógeno, para hojas verdes y tallos firmes.", image: F + "grow-hoja.jpg", barcode: "2100000000013",
      attributes: { marca: "Top Crop", etapa: "Crecimiento", contenido: "250 ml" } },
    { cat: 3, name: "Top Crop Bloom 250 ml", price: 990000, desc: "Base de floración con fósforo y potasio.", barcode: "2100000000014",
      attributes: { marca: "Top Crop", etapa: "Floración", contenido: "250 ml" } },
    { cat: 3, name: "Namaste Oro Negro 1 L", price: 2190000, desc: "Fertilizante orgánico líquido para todo el ciclo. Hecho en Argentina.", barcode: "2100000000015",
      attributes: { marca: "Namaste", etapa: "Todo el ciclo", contenido: "1 L" } },
    { cat: 3, name: "Biobizz Bio-Grow 1 L", price: 3890000, desc: "Fertilizante orgánico de crecimiento a base de extracto de remolacha.", barcode: "2100000000016",
      attributes: { marca: "Biobizz", etapa: "Crecimiento", contenido: "1 L" } },
    { cat: 3, name: "Biobizz Bio-Bloom 1 L", price: 4190000, desc: "Fertilizante orgánico de floración, con algas y enzimas.", barcode: "2100000000017",
      attributes: { marca: "Biobizz", etapa: "Floración", contenido: "1 L" } },
    { cat: 4, name: "Sustrato Growmix 25 L", price: 1390000, desc: "La misma mezcla aireada en bolsa chica, para macetas individuales.", image: F + "grow-plantin-sustrato.jpg", barcode: "2100000000018",
      attributes: { marca: "Growmix", contenido: "25 L" } },
    { cat: 4, name: "Maceta de tela 20 L", price: 490000, desc: "Las raíces respiran y no se enrulan. Se lava y se reusa.", barcode: "2100000000019",
      attributes: { contenido: "20 L" } },
    { cat: 4, name: "Maceta soplada 10 L", price: 442600, desc: "Plástico negro resistente, con agujeros de drenaje.", barcode: "2100000000020",
      attributes: { contenido: "10 L" } },
    { cat: 5, name: "Medidor de pH digital", price: 1393900, desc: "Calibrado de fábrica, con compensación de temperatura. Incluye sobres de calibración.", barcode: "2100000000021" },
    { cat: 5, name: "Medidor de EC/TDS", price: 1590000, desc: "Mide cuánto fertilizante tiene el agua para no pasarte de dosis.", barcode: "2100000000022" },
    { cat: 5, name: "Termohigrómetro digital", price: 1450000, desc: "Temperatura y humedad con máximas y mínimas del día.", barcode: "2100000000023" },
    { cat: 5, name: "Timer analógico", price: 1276400, desc: "Programá las horas de luz en tramos de 15 minutos.", barcode: "2100000000024",
      attributes: { marca: "Zurich" } },
    { cat: 6, name: "Bandeja de esquejado con domo", price: 1690000, desc: "Mantiene la humedad para que los esquejes enraícen parejo.", image: F + "grow-bandeja-plantines-luz.jpg", barcode: "2100000000025" },
    { cat: 6, name: "Gel enraizante 50 ml", price: 1290000, desc: "Acelera la formación de raíces en esquejes de cualquier planta.", image: F + "brote-en-sustrato.jpg", barcode: "2100000000026",
      attributes: { contenido: "50 ml" } },
    { cat: 6, name: "Cubos de lana de roca x 20", price: 790000, desc: "Para germinar y esquejar. Retienen agua sin ahogar la raíz.", image: F + "hidroponia-plantines.jpg", barcode: "2100000000027",
      attributes: { contenido: "20 unidades" } },
    { cat: 7, name: "Tijera de poda curva Chikamasa", price: 8420000, desc: "Acero japonés de hoja curva, la preferida para manicurar.", image: F + "grow-herramientas-poda.jpg", barcode: "2100000000028",
      attributes: { marca: "Chikamasa" } },
    { cat: 7, name: "Malla de secado 4 pisos", price: 1990000, desc: "Plegable, con cierre. Seca parejo y sin ocupar lugar.", barcode: "2100000000029" },
    { cat: 7, name: "Frasco hermético de vidrio 1 L", price: 680000, desc: "Tapa con cierre de goma para curar y conservar aromas.", barcode: "2100000000030",
      attributes: { contenido: "1 L" } },
    { cat: 8, name: "Picador de aluminio 4 partes", price: 950000, desc: "Con tamiz y recolector. 55 mm de diámetro.", barcode: "2100000000031" },
    { cat: 8, name: "Papel de armar Lion Rolling Circus 1¼", price: 150000, desc: "Papel fino de arroz, librillo de 50 hojas.", barcode: "2100000000032",
      attributes: { marca: "Lion Rolling Circus", contenido: "50 hojas" } },
    { cat: 8, name: "Bandeja metálica RAW chica", price: 2540000, desc: "Para armar cómodo y sin perder nada.", barcode: "2100000000033",
      attributes: { marca: "RAW" } },
    { cat: 8, name: "Filtros OCB x 50", price: 180000, desc: "Tips de cartón precortados.", barcode: "2100000000034",
      attributes: { marca: "OCB", contenido: "50 unidades" } },
  ],
  sampleBundles: [
    // Carpa 80 + LED 150 W + extractor 4" + timer: $345.732 sueltos → $318.000 en combo (8 % menos)
    { name: "Kit indoor 80×80 completo", price: 31800000, cat: 0, image: F + "grow-plantas-floracion.jpg",
      desc: "Todo para arrancar: carpa de 80×80, panel LED de 150 W, extractor de 4\" y timer. Te ahorrás un 8 % contra comprarlos sueltos.",
      items: [{ sample: 1, qty: 1 }, { sample: 0, qty: 1 }, { sample: 8, qty: 1 }, { sample: 23, qty: 1 }] },
    // Veg + Bloom + Candy: $29.750 sueltos → $27.400
    { name: "Kit nutrición Top Crop", price: 2740000, cat: 3,
      desc: "Veg, Bloom y Candy de 250 ml: la línea completa para un ciclo de una o dos plantas.",
      items: [{ sample: 12, qty: 1 }, { sample: 13, qty: 1 }, { sample: 2, qty: 1 }] },
  ],
};
