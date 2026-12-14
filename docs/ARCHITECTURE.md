# Architecture

The shadow root holds one vector plate, one proof with an independently updated SVG viewport, and four native range inputs. The plate and proof reference the exact same authored source geometry. Copper and masking effects do not alter the crop or proof values.

```mermaid
flowchart LR
    Pointer[Captured corner pointer] --> Draft[Clamp and update corner edges]
    Range[Labeled native range] --> Draft
    API[Programmatic bounds] --> Draft
    Draft --> View[Plate mask and cropped proof]
    Draft --> Decision{User operation outcome}
    Decision --> Commit[Commit and announce]
    Decision --> Revert[Restore on pointer cancel]
```

The DOM and pixel API derive from one normalized rectangle. The minimum-size check applies independently on both axes. Pointer capture is limited to the selected corner; draft changes are reversible on cancellation. Range controls provide a no-drag alternative. A polite status line announces committed dimensions without repeating draft movements.
