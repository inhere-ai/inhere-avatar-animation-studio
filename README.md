# InHere Avatar Animation Studio

Tools for designing, tuning and exporting the animated states of the InHere avatar. Everything is a
self-contained HTML page: open it in Chrome, Edge or Safari, no build step and no server.

| Page | What it is for |
|---|---|
| `index.html` | **Motion Lab.** Each of the ten approved states as a short, editable JavaScript snippet with a live preview and a collapsible code panel. |
| `states.html` | **Avatar States.** The ten approved states plus any number of added ones, with the transitions between them, the screen gradient, a Controls panel, motion import, and every export (Lottie, MP4, MOV, PNG, spec, web runtime). |

Both pages run the same motion engine and avatar runtime, originally designed by [HOW+HOW](https://how.studio).

## Avatar States (`states.html`)

- **States** on the left. The ten approved states are unchanged; states added from motions are listed
  below them, numbered from 11.
- **Stage** in the middle: icon, gradient, pause, invert, and a live microphone for states that listen.
- **Controls** on the right (fold it away with the arrow). Speed and size work on every state. Each of
  the ten approved states has its own fine controls (Working's pieces and tilt, Listening's swell, Idle's
  breath and squareness, and so on); every one starts at its approved value and **Reset to approved**
  brings it back exactly. A state added from a motion shows that motion's parameters and its gradient.
  The **Code** tab shows the source behind the state; an imported source can be edited there and applied.
- **Import motion** reads motion source (paste, choose or drop a `.js` or `.html` file) and turns each
  motion into a state. It also reads Motion Lab snippets from `index.html`, so a state tuned there can be
  brought across.
- **Export** writes Lottie, MP4, MOV with alpha, PNG frames, the developer spec and the web runtime.
- Settings are remembered in the browser. **Save tool with these states** (in Import) writes a copy of the
  page with the current states and settings built in.

### Writing a motion

A motion is a picture of time, registered with `add({ ... })` and drawn with the engine's own parts:

```js
add({
  id: 'ring-swell', name: 'Ring swell', L: 4,           // L: seconds per loop (or a function of the parameters)
  params: { swell: { label: 'Swell', min: 0, max: 1.5, step: 0.01, value: 0.5 } },   // sliders in Controls
  draw(ctx, t, p) {                                     // t runs 0 to L; the frame at L must equal the frame at 0
    ctx.fillStyle = INK;
    for (let i = 0; i < 10; i++) {
      const a = ringA(i, 10), wave = bell(wrap(t / 4 - i / 10, 1) * 2.5);
      mark(ctx, G.RING * Math.cos(a), G.RING * Math.sin(a), G.DOT * (1 + p.swell * wave), wave, a);
    }
  }
});
```

Units: 1 is the frame width, the origin is the centre, y runs down. Solid ink only; nothing fades, marks
come and go by size. Parts: `dot`, `mark` (a dot that can become a soft square), `ell`, `capsule`, `line`,
`drawPieces`; sizes `G.R` (the circle), `G.RING`, `G.DOT`; helpers `ringA`, `ease5`, `ramp`, `bell`,
`spring`, `lerp`, `clamp`, `wrap`; the voice as `level(voiceIn, t)`. Drawing with these parts is what
gives a motion its transitions, its Lottie export and a gradient. Press **Template** in Import for a
working example.

### How states change into one another

Every change passes through one dot, the circle. The old picture's shapes grow into it one after another,
clockwise from the top (up to 0.5s); the new picture's shapes peel out of it the same way round (up to
0.62s). A state that already starts on the dot (Idle, Speaking, every orb state) simply begins.

- The only exception among the ten: two states with the same number of shapes (Listening, Thinking and
  Complete, all ten dots) go shape for shape.
- A motion that says `via: 'circle'` always goes through the dot, whatever its count. The orb states do.
- Marks drawn inside `trim(() => { ... })` (a faint path, the links of a chain) take no part: they shrink
  away as a change begins and grow back as it ends.
- A motion with more than 14 main shapes cannot turn each into the circle without making a heap, so its
  shapes draw in to the circle instead. Keeping to about ten main marks, with the rest as trim, avoids this.

## Motions (`motions/`)

| File | What it holds |
|---|---|
| `orb-states.js` | Nine states (Working, Searching, Listening, Solving, Connecting, Weaving, Composing, Breathing, Shaping) whose movement comes from thinking-orbs and which are made of the avatar's own parts. Each starts and ends on the dot and opens and closes with the same peel every change of state uses. Ten main marks: round in front and soft-square behind, Speaking's upright capsules where the library draws bands, links as thick as the dots they join, with paths and lattice as trim. Built into `states.html` as states 11 to 19. |
| `orb-lattice.js` | An earlier study of the same nine: the library's whole figure (a globe of 26, a cube of 26) in bold marks. Richer pictures, but they do not share a frame with the rest. Ready to add in Import, to compare. |
| `thinking-orbs.js` | The same nine in the library's own look (hundreds of fine dots), adapted only as far as this engine needs: exact loops, and greys turned into dot size. Ready to add in Import, to compare. |

After editing a motion file, import it again in `states.html` (states from it update in place), then use
**Save tool with these states** to write the page with the new source built in.

## Credits and licences

- The avatar, its ten approved states, the motion engine and the Avatar States tool were designed by
  [HOW+HOW](https://how.studio). The Motion Lab shell and the later additions to the states tool (motion
  import, added states, Controls, the orb states) are not part of the approved set.
- The orb movements come from [thinking-orbs](https://github.com/Jakubantalik/thinking-orbs) by Jakub
  Antalik, MIT licensed. Its notice is carried in both files under `motions/`.
- `states.html` bundles [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) by Vanilagy, MIT licensed.
