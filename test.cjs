const assert = require("node:assert/strict");
const test = require("node:test");
const { parity, frame, decode } = require("./core.js");
test("round trip over all bytes and parity modes", () => {
  for (const mode of ["None", "Even", "Odd"])
    for (let x = 0; x < 256; x++)
      assert.deepEqual(decode(frame(x, mode), mode), { byte: x, errors: [] });
});
test("parity misses an even number of data errors", () => {
  const f = frame(13, "Even");
  f[2] ^= 1;
  assert.deepEqual(decode(f, "Even").errors, ["Parity"]);
  f[5] ^= 1;
  assert.deepEqual(decode(f, "Even").errors, []);
  f[0] = 1;
  f[10] = 0;
  assert.deepEqual(decode(f, "Even").errors, ["Start", "Stop"]);
});
