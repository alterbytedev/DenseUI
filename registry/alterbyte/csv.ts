/** One field of a CSV file. Text that a spreadsheet would run as a formula is kept as text. */
const field = (value: string | number | null | undefined) => {
  let text = String(value ?? "");
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export const toCsv = (rows: (string | number | null | undefined)[][]) => rows.map((row) => row.map(field).join(",")).join("\r\n");

/** Saves a CSV file from the browser. The mark at the start makes Excel read it as UTF-8. */
export function downloadCsv(name: string, csv: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
  link.download = name.endsWith(".csv") ? name : `${name}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
