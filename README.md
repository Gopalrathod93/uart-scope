# UART Scope

Encode one byte into a serial frame. Flip bits on the trace to see what the receiver reads and which errors parity misses.

**[Download ZIP](https://github.com/Gopalrathod93/uart-scope/archive/refs/heads/main.zip)** · Extract the folder and open **`index.html`** in a modern browser. All calculations run locally. No account, server or package install is needed.

## Try the example

With even parity, flip D0 once to trigger a parity error. Then flip D1. Two changed data bits can pass the parity check even though the decoded byte changed.

Edit the inputs to recalculate. Use **Reset example** to restore the defaults. Save changes before closing the tab. The export button downloads the current result.

## How it works

The model uses one low start bit, eight data bits sent least significant bit first, optional parity and one high stop bit. It assumes ideal bit timing and a known frame boundary. This is a simulation with no serial port access.

## Development

- `core.js` contains the calculation logic without browser dependencies.
- `app.js` handles input, rendering and export. The page loads both scripts directly.
- Run `node --test test.cjs` with Node.js 20 or newer to check the calculation examples and edge cases.

Built with AI assistance. [Explore the full collection](https://github.com/Gopalrathod93#projects).
