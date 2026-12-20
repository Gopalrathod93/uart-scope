"use strict";
function parity(bits, mode) {
  return bits.reduce((a, b) => a ^ b, mode === "Odd" ? 1 : 0);
}
function frame(byte, mode) {
  const data = Array.from({ length: 8 }, (_, i) => (byte >> i) & 1);
  return [0, ...data, ...(mode === "None" ? [] : [parity(data, mode)]), 1];
}
function decode(bits, mode) {
  if (
    bits.length !== (mode === "None" ? 10 : 11) ||
    bits.some((b) => b !== 1 && b !== 0)
  )
    throw Error("Invalid frame.");
  const data = bits.slice(1, 9),
    errors = [];
  if (bits[0] !== 0) errors.push("Start");
  if (mode !== "None" && bits[9] !== parity(data, mode)) errors.push("Parity");
  if (bits.at(-1) !== 1) errors.push("Stop");
  return { byte: data.reduce((v, b, i) => v + (b << i), 0), errors };
}
if (typeof module !== "undefined") module.exports = { parity, frame, decode };
