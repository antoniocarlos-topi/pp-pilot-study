export const DEFAULT_TIMEZONE = "America/Fortaleza";

/**
 * Formata uma data/timestamp no padrão brasileiro DD/MM/AAAA respeitando o fuso horário configurado.
 */
export function formatDateBR(
  input: Date | string,
  timeZone: string = DEFAULT_TIMEZONE
): string {
  const date = typeof input === "string" ? parseDateSafe(input) : input;
  if (Number.isNaN(date.getTime())) return "Data inválida";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

/**
 * Formata hora no padrão 24h (HH:mm) respeitando o fuso horário configurado.
 */
export function formatTime24h(
  input: Date | string,
  timeZone: string = DEFAULT_TIMEZONE
): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "--:--";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/**
 * Formata data e hora completa DD/MM/AAAA HH:mm no fuso configurado.
 */
export function formatDateTimeBR(
  input: Date | string,
  timeZone: string = DEFAULT_TIMEZONE
): string {
  return `${formatDateBR(input, timeZone)} ${formatTime24h(input, timeZone)}`;
}

/**
 * Retorna YYYY-MM-DD no fuso horário especificado (evita deslocamento ao cruzar meia-noite).
 */
export function toDateKeyInTimezone(
  input: Date | string = new Date(),
  timeZone: string = DEFAULT_TIMEZONE
): string {
  const date = typeof input === "string" ? parseDateSafe(input) : input;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

/**
 * Retorna dia da semana (0=Domingo .. 6=Sábado) no fuso horário especificado para uma chave YYYY-MM-DD.
 */
export function getWeekdayFromDateKey(
  dateKey: string,
  timeZone: string = DEFAULT_TIMEZONE
): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  // Usar meio-dia UTC para evitar ambiguidade de borda de fuso
  const noonUtc = new Date(Date.UTC(y, m - 1, d, 15, 0, 0));
  const weekdayShort = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
  }).format(noonUtc);
  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return map[weekdayShort] ?? noonUtc.getUTCDay();
}

/**
 * Soma dias a uma chave YYYY-MM-DD de forma determinística (calendário gregoriano).
 */
export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  const year = utc.getUTCFullYear();
  const month = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const day = String(utc.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Diferença em dias inteiros (dateKeyB - dateKeyA).
 */
export function diffDaysDateKeys(dateKeyA: string, dateKeyB: string): number {
  const [ya, ma, da] = dateKeyA.split("-").map(Number);
  const [yb, mb, db] = dateKeyB.split("-").map(Number);
  const msA = Date.UTC(ya, ma - 1, da);
  const msB = Date.UTC(yb, mb - 1, db);
  return Math.round((msB - msA) / 86_400_000);
}

/**
 * Constrói um Date UTC correspondente a YYYY-MM-DD + HH:mm no fuso informado.
 */
export function zonedDateTimeToUtc(
  dateKey: string,
  timeHHmm: string,
  timeZone: string = DEFAULT_TIMEZONE
): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  const [hh, mm] = timeHHmm.split(":").map(Number);
  // Estimativa inicial em UTC
  const guess = new Date(Date.UTC(y, m - 1, d, hh, mm, 0));
  // Descobrir offset real do fuso no instante aproximado
  const tzParts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(guess);

  const get = (t: string) =>
    Number(tzParts.find((p) => p.type === t)?.value ?? 0);
  const renderedUtcMs = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") === 24 ? 0 : get("hour"),
    get("minute"),
    get("second")
  );
  const offsetMs = renderedUtcMs - guess.getTime();
  return new Date(Date.UTC(y, m - 1, d, hh, mm, 0) - offsetMs);
}

/**
 * Formata minutos em "Xh Ymin" ou "Ymin".
 */
export function formatDurationMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${String(m).padStart(2, "0")}min`;
}

/**
 * Formata segundos para exibição de temporizador HH:MM:SS.
 */
export function formatClockSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function parseDateSafe(input: string): Date {
  // Se vier apenas YYYY-MM-DD, interpreta ao meio-dia UTC para não deslocar o dia em fusos negativos
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const [y, m, d] = input.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d, 15, 0, 0));
  }
  return new Date(input);
}
