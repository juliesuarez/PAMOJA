export const normalizeTicket = (value: string): string =>
  value
    .toUpperCase()
    .replace(/[\s_]+/g, "")
    .replace(/[^A-Z0-9-]/g, "");

export function maskPhone(phone: string, dialCode: string): string {
  const digits = phone.replace(/\D/g, "");
  const national = digits.slice(dialCode.length);
  if (national.length < 6)
    return `+${dialCode} ${"*".repeat(Math.max(3, national.length - 1))}${national.slice(-1)}`;
  const hidden = "*".repeat(national.length - 4);
  const groups = hidden.length > 3 ? `${hidden.slice(0, 2)} ${hidden.slice(2)}` : hidden;
  return `+${dialCode} ${national[0]}${groups} ${national.slice(-3)}`;
}

export const purgeDate = (endDate: string): string => {
  const date = new Date(`${endDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + 30);
  return date.toISOString().slice(0, 10);
};

export const isPhone = (value: string): boolean => /^\+[1-9]\d{6,14}$/.test(value);

function safeCsvCell(value: string | number | boolean): string {
  let text = String(value);
  if (/^\s*[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function makeCsv(rows: Array<Array<string | number | boolean>>): string {
  return `\uFEFF${rows.map((row) => row.map(safeCsvCell).join(",")).join("\r\n")}\r\n`;
}
