export function parseMoney(raw: string): bigint | null {
  const s = raw.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const [i, f = ""] = s.split(".");
  return BigInt(i) * 100n + BigInt(f.padEnd(2, "0"));
}

export function formatMoney(cents: bigint): string {
  const neg = cents < 0n;
  const v = neg ? -cents : cents;
  const i = v / 100n;
  const f = (v % 100n).toString().padStart(2, "0");
  return `${neg ? "-" : ""}${i}.${f}`;
}

export function isValidAmount(raw: string): boolean {
  return parseMoney(raw) !== null;
}
