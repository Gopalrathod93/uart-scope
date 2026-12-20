"use strict";
const form = document.querySelector("form"),
  view = document.querySelector("#view");
const warning = document.querySelector("#warning");
function esc(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function fmt(x, digits = 3) {
  return Number(x.toFixed(digits)).toString();
}
function metrics(items) {
  return (
    "<dl>" +
    items
      .map(
        ([label, value]) =>
          `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`,
      )
      .join("") +
    "</dl>"
  );
}
function diagram(title, body, height = 258) {
  return `<svg role="img" aria-label="${esc(title)}" viewBox="0 0 640 ${height}" style="background:#102433;color:white;font:15px monospace">${body}</svg>`;
}
function save(name, data) {
  const url = URL.createObjectURL(
    new Blob([data], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
let download = null;
function refresh() {
  const out = document.querySelector("#download");
  download = null;
  try {
    const inputs = {};
    for (const field of form.elements) {
      if (!field.name) continue;
      if (!field.validity.valid)
        throw Error(
          field.labels[0].firstChild.textContent.trim() +
            " — " +
            field.validationMessage,
        );
      inputs[field.name] =
        field.type === "number" ? field.valueAsNumber : field.value;
    }
    view.innerHTML = render(inputs);
    warning.textContent = "";
  } catch (error) {
    warning.textContent = error.message;
    view.replaceChildren();
  }
  out.hidden = !download;
  if (download)
    out.textContent = "Save " + download[0].split(".").pop().toUpperCase();
}
form.addEventListener("input", refresh);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  refresh();
});
form.addEventListener("reset", () => setTimeout(refresh, 0));
document.querySelector("#download").onclick = () => {
  if (download) save(...download);
};
document.querySelector("#print").onclick = () => window.print();

function render({ byte, mode, baud, flips }) {
  const tx = frame(byte, mode);
  const indices =
    flips.trim() === "-"
      ? []
      : flips
          .trim()
          .split(/[,\s]+/)
          .map(Number);
  if (indices.some((i) => !Number.isInteger(i) || i < 0 || i >= tx.length))
    throw Error(
      "Use indices 0 to " + (tx.length - 1) + " or reset the example.",
    );
  const rx = tx.map((b, i) => b ^ Number(indices.includes(i)));
  const result = decode(rx, mode);
  const w = 600 / tx.length;
  let body = "";
  for (const [r, bits] of [tx, rx].entries()) {
    const y = 85 + r * 106;
    body += `<text fill="#c3d5db" x="18" y="${y - 62}">${r ? "RX" : "TX"}</text>`;
    let path = "M10 " + (y - 44) + "H20";
    bits.forEach((b, i) => {
      path += "V" + (y - b * 44) + "h" + w;
      body += `<text x="${20 + (i + 0.5) * w}" y="${y + 21}" fill="white" text-anchor="middle">${b}</text>`;
    });
    body += `<path d="${path} V${y - 44}H632" stroke="${r ? "#ffc770" : "#72ddc5"}" fill="none" stroke-width="3"/>`;
  }
  const controls = tx
    .map(
      (b, i) =>
        `<button data-flip="${i}" aria-pressed="${b !== rx[i]}">${i} · ${i === 0 ? "Start" : i <= 8 ? "D" + (i - 1) : i === tx.length - 1 ? "Stop" : "Parity"}</button>`,
    )
    .join(" ");
  download = [
    "trace.csv",
    "time_us,tx,rx\n" +
      tx.map((v, i) => [(1e6 * i) / baud, v, rx[i]].join(",")).join("\n"),
  ];
  return (
    metrics([
      [
        "Received",
        result.byte +
          " / 0x" +
          result.byte.toString(16).padStart(2, "0").toUpperCase(),
      ],
      ["Errors", result.errors.join(", ") || "None detected"],
      ["Frame time", fmt((tx.length * 1e6) / baud, 2) + " µs"],
    ]) +
    diagram("Sent and received bits", body, 232) +
    '<h2>Flip a bit</h2><div class="bits">' +
    controls +
    "</div>"
  );
}
view.onclick = (e) => {
  const btn = e.target.closest("[data-flip]");
  if (!btn) return;
  const selected = [...view.querySelectorAll("[data-flip]")]
    .filter((b) => (b === btn) !== (b.getAttribute("aria-pressed") === "true"))
    .map((b) => b.dataset.flip);
  form.elements.flips.value = selected.join(", ") || "-";
  refresh();
};
refresh();
