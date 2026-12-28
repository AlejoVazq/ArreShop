/** Comercios inventados para mostrar la plataforma, aunque no estén marcados como demo en la base. */
export const demoSlugs = () => (process.env.DEMO_STORE_SLUGS ?? "la-esquina").split(",").map((s) => s.trim()).filter(Boolean);
export const esInventada = (s: { slug: string; isDemo: boolean }) => s.isDemo || demoSlugs().includes(s.slug);
