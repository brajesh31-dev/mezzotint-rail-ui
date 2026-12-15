# Mezzotint Rail UI

![An original etched bridge proof in an engraved copperplate frame](assets/copper-proof.svg)

An original print-layout instrument set. Crop Chase edits a crop, Proof Rack reorders review proofs, and Impression Ticket contributes a queue mark to a form. Each component can be used independently.

[Live gallery](https://brajesh31-dev.github.io/mezzotint-rail-ui/) · [Architecture](docs/ARCHITECTURE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Release guide](RELEASE.md)

[![Gallery verification](https://github.com/brajesh31-dev/mezzotint-rail-ui/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/brajesh31-dev/mezzotint-rail-ui/actions/workflows/pages.yml)

## Contents

- [Open a proof](#open-a-proof)
- [Use the crop editor](#use-the-crop-editor)
- [Order proofs](#order-proofs)
- [Queue a proof](#queue-a-proof)
- [Install from GitHub Packages](#install-from-github-packages)
- [Check the packages](#check-the-packages)

## Open a proof

Serve the repository root with a static server; no build or dependency install is needed.

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/> for the gallery or <http://localhost:8000/crop-chase/> for the crop editor. The copper handles accept pointer or touch. The four native ranges work with touch, mouse, and the keyboard. The small proof always displays the selected artwork area without the crop overlay.

## Use the crop editor

```html
<script type="module" src="./crop-chase/crop-chase.js"></script>
<mezzotint-crop-chase></mezzotint-crop-chase>
<script type="module">
  const editor = document.querySelector("mezzotint-crop-chase");
  editor.bounds = {left: 10, top: 15, right: 80, bottom: 90};
  editor.addEventListener("mezzotint-change", () => {
    console.log(editor.toPixels(1800, 950));
  });
</script>
```

The edges are whole percentages of original width or height. The editor prevents both dimensions from falling below 8% of the plate. The getter returns a copy of the bounds object, and the setter clamps valid finite numbers silently. `toPixels(width, height)` converts to `{x, y, width, height}` for any positive source dimensions, without imposing raster rounding. The demo displays one original print; bring your own image export pipeline if you integrate these geometry tools elsewhere.

A native input or ongoing corner drag emits bubbling, composed `mezzotint-input` with the draft bounds. Finishing the operation emits `mezzotint-change`. An interrupted corner drag restores its previous bounds and emits `mezzotint-cancel` if it had changed. Keyboard callers use the labeled native ranges; decorative brass lift and settle are bypassed in reduced motion.

## Order proofs

Import `./proof-rack/proof-rack.js` and mount `<mezzotint-proof-rack></mezzotint-proof-rack>`. Supply a list through the `items` property: up to twelve `{id,label,note}` objects with nonempty, distinct IDs. Read or replace `order` with a list containing each current ID once. The native Up and Down buttons move one row, announce its new position, keep focus on the activated button, and emit a composed, bubbling `mezzotint-order` with `{order,moved,from,to}` (indexes are zero-based). Programmatic list or order updates are silent. [Try the isolated route](./proof-rack/).

## Queue a proof

```html
<script type="module" src="./impression-ticket/impression-ticket.js"></script>
<form>
  <mezzotint-impression-ticket name="queue" value="plate-07" required>
    <span slot="label">Queue copper proof 07</span>
  </mezzotint-impression-ticket>
</form>
```

The reflected Boolean `queued` property determines whether the ticket contributes a named `FormData` value. `value` defaults to `proof`; use a stable proof identifier on each ticket. A required unchecked ticket is invalid until checked. Disabled tickets are omitted; resetting the form restores the initial checked state. A user toggle emits a composed, bubbling `mezzotint-ticket` with `{queued,value}`; setting the property is silent. The stamp and seal are decorative. [Try the isolated route](./impression-ticket/).

## Install from GitHub Packages

Authenticate the `@brajesh31-dev` scope for GitHub Packages and install the tool you need:

~~~sh
npm install @brajesh31-dev/mezzotint-rail-ui-crop-chase
npm install @brajesh31-dev/mezzotint-rail-ui-proof-rack
npm install @brajesh31-dev/mezzotint-rail-ui-impression-ticket
~~~

Install `@brajesh31-dev/mezzotint-rail-ui` instead for a single import registering the three tags. Use the component modules in a browser; if rendering on the server, register during hydration.

## Check the packages

```sh
npm test
npm run test:packages
CHROME_PATH=/path/to/chromium npm run test:browser
```

The packaging test verifies the three local component tarballs and the umbrella tarball by offline installation. The [v1.0.0 release](https://github.com/brajesh31-dev/mezzotint-rail-ui/releases/tag/v1.0.0) includes four package tarballs, a source ZIP and SHA256SUMS. Download the assets into one directory and run `sha256sum -c SHA256SUMS` there before installing a tarball.

[Architecture](./docs/ARCHITECTURE.md) · [Accessibility](./docs/ACCESSIBILITY.md) · [Support](https://github.com/brajesh31-dev/mezzotint-rail-ui/blob/main/SUPPORT.md) · [Contributing](./CONTRIBUTING.md) · [Security](./SECURITY.md) · [Project notice](./NOTICE.md) · [MIT](./LICENSE)
