# Mezzotint Rail UI

An original print-layout instrument set. **Crop Chase is implemented.** Proof Rack and Proof Comparator are concept notes in the gallery, not shipped components.

- [Open a proof](#open-a-proof)
- [Use the crop editor](#use-the-crop-editor)
- [Check the package](#check-the-package)

## Open a proof

Serve the repository root with a static server; no build or dependency install is needed.

```sh
python3 -m http.server 8000
```

Try either the gallery or the [isolated Crop Chase route](./crop-chase/). The copper handles accept pointer or touch. The four native ranges work with touch, mouse, and the keyboard. The small proof always displays the selected artwork area without the crop overlay.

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

## Check the package

```sh
npm test
npm run test:packages
CHROME_PATH=/path/to/chromium npm run test:browser
```

The packaging test verifies both local tarballs by offline installation. No package registry, Pages site, or hosted release has been published.

[Architecture](./docs/ARCHITECTURE.md) · [Project notice](./NOTICE.md) · [MIT](./LICENSE)
