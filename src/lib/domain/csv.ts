/** Lee CSV con comillas. Detecta el separador (; , o tabulación) por el encabezado. Ignora renglones vacíos. */
export function parseCsv(text: string): string[][] {
  const s = text.replace(/^\uFEFF/, "");
  const head = s.split(/\r?\n/, 1)[0];
  const sep = [";", "\t", ","].map((c) => ({ c, n: head.split(c).length })).sort((a, b) => b.n - a.n)[0].c;
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  const endRow = () => { row.push(cell); if (row.some((c) => c.trim() !== "")) rows.push(row); row = []; cell = ""; };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) {
      if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === sep) { row.push(cell); cell = ""; }
    else if (ch === "\n") endRow();
    else if (ch !== "\r") cell += ch;
  }
  if (cell !== "" || row.length) endRow();
  // El apóstrofo que agrega toCsv delante de una fórmula no es parte del dato.
  return rows.map((r) => r.map((c) => (/^'[=+\-@\t]/.test(c) ? c.slice(1) : c)));
}

/** Para Excel en castellano: punto y coma, y marca de UTF-8. Lo que parece una fórmula se guarda como texto. */
export function toCsv(rows: (string | number | null | undefined)[][]): string {
  const cell = (v: string | number | null | undefined) => {
    let s = v == null ? "" : String(v);
    if (typeof v === "string" && /^[=+\-@\t]/.test(s)) s = "'" + s;
    return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "\uFEFF" + rows.map((r) => r.map(cell).join(";")).join("\r\n") + "\r\n";
}

/** Excel guarda en Windows-1252 cuando no se elige UTF-8: sin esto, "Café" llega roto. */
export function decodeCsv(bytes: ArrayBuffer): string {
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch { return new TextDecoder("windows-1252").decode(bytes); }
}
