/** Argentina es UTC-3 fijo, sin horario de verano. Las ventas del panel se cortan a medianoche de acá, no del servidor. */
export const ART_OFFSET_MS = 3 * 3600_000;
export const ART_TZ = "America/Argentina/Buenos_Aires";
const DAY = 86400_000;

/** Instante UTC de la medianoche argentina de la fecha (año, mes 0-based, día); desborda como Date.UTC. */
const artMidnight = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d) + ART_OFFSET_MS);

export function salesWindows(now: Date) {
  const local = new Date(now.getTime() - ART_OFFSET_MS); // sus campos UTC son la hora de Argentina
  const y = local.getUTCFullYear(), m = local.getUTCMonth(), d = local.getUTCDate();
  const today = artMidnight(y, m, d);
  const prevMonthDays = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return {
    today,
    from30: new Date(today.getTime() - 29 * DAY),
    monthStart: artMidnight(y, m, 1),
    prevMonthStart: artMidnight(y, m - 1, 1),
    // Mismo tramo del mes anterior (del 1 al día de hoy), para comparar parejo.
    prevMonthSameDay: artMidnight(y, m - 1, Math.min(d, prevMonthDays) + 1),
  };
}
