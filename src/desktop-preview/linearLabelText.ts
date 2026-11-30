// Work in the smallest displayed unit so counters and clock rollovers round once.
export function linearLabelText(from: string, to: string, elapsed: number, duration: number): string {
  function interpolate(start: bigint, end: bigint): bigint {
    let numerator = elapsed;
    let denominator = BigInt(duration);
    while (!Number.isInteger(numerator)) {
      numerator *= 2;
      denominator *= 2n;
    }
    const value = start * denominator + (end - start) * BigInt(numerator);
    return (value + (value < 0n ? -1n : 1n) * (denominator / 2n)) / denominator;
  }

  const clock = /^[0-9]+(?::[0-5][0-9]){1,2}$(?![\s\S])/u;
  if (clock.test(from) && clock.test(to)) {
    const first = from.split(":");
    const last = to.split(":");
    if (first.length !== last.length) return from;
    const units = (parts: string[]) => parts.reduce((total, part) => total * 60n + BigInt(part), 0n);
    let value = interpolate(units(first), units(last));
    const parts: string[] = [];
    for (let i = 1; i < first.length; i++) {
      parts.unshift((value % 60n).toString().padStart(2, "0"));
      value /= 60n;
    }
    parts.unshift(value.toString().padStart(Math.min(first[0]!.length, last[0]!.length), "0"));
    return parts.join(":");
  }

  const decimal = /^([+-]?)([0-9]+)(?:([.,])([0-9]+))?$(?![\s\S])/u;
  const first = decimal.exec(from);
  const last = decimal.exec(to);
  if (!first || !last || (first[3] && last[3] && first[3] !== last[3])) return from;
  const precision = Math.max(first[4]?.length ?? 0, last[4]?.length ?? 0);
  const units = (match: RegExpExecArray) =>
    BigInt(match[1] + match[2] + (match[4] ?? "").padEnd(precision, "0"));
  const value = interpolate(units(first), units(last));
  const digits = (value < 0n ? -value : value).toString().padStart(precision + 1, "0");
  const sign = value < 0n ? "-" : first[1] === "+" && last[1] === "+" ? "+" : "";
  return sign + (precision ? digits.slice(0, -precision) + (first[3] || last[3]) + digits.slice(-precision) : digits);
}
