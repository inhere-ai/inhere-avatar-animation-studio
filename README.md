# InHere Avatar Animation Studio

Tools for designing, tuning and exporting the animated states of the InHere avatar. Everything is a
self-contained HTML page: open it in Chrome, Edge or Safari, no build step and no server.

| Page | What it is for |
|---|---|
| `index.html` | **Current editor entry.** Opens `states.html` with Recording v3 selected. A `?state=recording-v4` link selects v4 instead. |
| `motion-lab.html` | **Motion Lab.** Each of the ten approved states as a short, editable JavaScript snippet with a live preview and a collapsible code panel. It carries its own copy of the engine from before Recording became the ring of ticks, so its Recording is still the Microphone. |
| `states.html` | **Avatar States.** Twenty-one selected states, including Recording v2, v3 and v4, with support for more imported motions, transitions between states, the screen gradient, a Controls panel, motion import, and every export (Lottie, MP4, MOV, PNG, spec, web runtime). |
| `avatar-system/index.html` | **Liquid avatar system.** One avatar for the device's front display and the app (sidebar icon, companion over the chat, status chip), driven by system status. Its twenty-two states each stand for one status of the system, and every change of state flows like a liquid. See [`avatar-system/README.md`](avatar-system/README.md). |

Avatar States and the liquid avatar run the same motion engine and avatar runtime (the avatar's
`states-runtime.js` is generated from `states.html`); Motion Lab runs an earlier copy of it. The engine and
runtime were originally designed by [HOW+HOW](https://how.studio).

## Avatar States (`states.html`)

- **States** on the left: twenty-one selected states, keeping their original numbers. **05 Speaking**, **16 Pending**,
  **18 Adrift** and **21 Hop** are removed from the studio list and all studio exports. **23 Recording v2** and
  **24 Recording v3** and **25 Recording v4, waveform** follow the remaining system states. The native liquid system keeps its 22-state contract.
- **Stage** in the middle: icon, gradient, offline, pause, invert, and a live microphone for states that listen.
- **Controls** on the right (fold it away with the arrow). Speed and size work on every state. Each of
  the ten core states has its own fine controls (Working's pieces and tilt, Listening's swell, Recording's
  dot and ticks, Idle's breath and squareness, and so on); every one starts at its designed value and
  **Reset to approved** brings it back exactly. A state added from a motion shows that motion's parameters and its gradient.
  The **Code** tab shows the source behind the state; an imported source can be edited there and applied.
- **Import motion** reads motion source (paste, choose or drop a `.js` or `.html` file) and turns each
  motion into a state. It also reads Motion Lab snippets from `motion-lab.html`, so a state tuned there can be
  brought across.
- **Export** writes Lottie, MP4, MOV with alpha, PNG frames, the developer spec and the web runtime.
- Settings are remembered in the browser. **Save tool with these states** (in Import) writes a copy of the
  page with the current states and settings built in.

### Recording: a ring of ticks

Recording follows the InHere Motion Kit V3 concept (Figma *Inhere - Brand Guidelines*, page 5 Avatar,
Further Experiments), measured off its render frame by frame and built into the engine as motion `rec-ring`
(06G). A dot in the middle swells with the voice. Round it, twelve small dots at the hours turn into soft
squares one by one, clockwise from the top, so the ring fills like a clock face over 10.2 s and empties the
same way round over the next 10.2 s. Its fine controls are the dot's size, how much it swells with the
voice, and the ticks' size. Set **Center dot size (0 hides it)** to **0** in Controls to show only the ring; this setting is saved and included in exports. **Reset to approved** restores the center dot. Its light fills the rim with the ring, with a brighter light gliding round
where the ticks are changing.

The Microphone it replaces stays in the engine as motion 06F: add it in **Import motion** to compare. It
keeps its own controls and the pace it had as Recording.

### Recording v2: a single ring

Select **23 Recording v2** for one circular ring of twelve recording ticks and an empty center.
The ticks fill clockwise into soft squares over 10.2 seconds and empty over the next 10.2 seconds,
using Recording’s original size, corner and turn easing. There are no inner marks or orbit paths.
A subtle voice pulse changes tick size; Controls adjust Tick size, Swell with the voice, Speed and Size.
Enable the microphone for live audio, or leave it off for the simulated voice.
Source: [`motions/recording-v2.js`](motions/recording-v2.js). All studio exports are supported.
This replaces the previous Recording v2 experiments; the system’s Recording status is unchanged.

### Recording v3: a liquid ring

Select **24 Recording v3** for the Orb family’s softer motion: ten marks peel out of a dot into one
slightly tilted ring, drift and swell with a travelling voice wave, then gather back into the dot.
Front marks are rounder and fuller; back marks become soft squares. There are no extra orbits or
inner decorations. The full loop is 10.57 seconds. Controls adjust Mark size, Voice wave, Ring tilt,
Depth and Soft squares, plus overall Speed and Size. Live microphone input is optional.
Source: [`motions/recording-v3.js`](motions/recording-v3.js).

### Recording v4: Pending movement, recording waveform

Select **25 Recording v4, waveform** for an extension of 16 Pending: the opening dot becomes a ring
of ten marks, then the marks gather in pairs into five upright waveform bars. Their heights respond
to voice, with softer bars at the sides. They separate back into the ring and gather home for a
10.57-second loop. Controls adjust Mark size, Voice response and Bar spacing. No live microphone
is requested until you enable it; otherwise the animation uses the engine’s simulated voice.
Source: [`motions/recording-v4.js`](motions/recording-v4.js).

Direct links select a state after the page restores saved motions:
[`states.html?state=recording-v3`](states.html?state=recording-v3) and
[`states.html?state=recording-v4`](states.html?state=recording-v4).

### The orb states

Five of the nine orb states are states 11 to 15: Working (several tasks at once), Searching, Listening
(transcribing a recording), Solving (arranging the calendar) and Weaving (updating memory), one for each
status of the system they stand for in the liquid avatar. Connecting, Composing, Breathing and Shaping are
no longer states, but their motions stay in the library: **Import motion** can add any of them back. A set
this browser saved before the change comes back with your own additions and tuning, but without those four
and without any tuning of the old Recording.

### The gradient, online and Offline

The gradient is the light inside the round screen, behind the icon. Every state shapes it in its own way
(a glow at the rim, lights that travel, blooms, waves), and a state added from a motion gets one too. Its
colours come from the brand's Visual Treatment tool: the online liquid is that tool's Blob in its **Lime**
palette.

**Offline** is a mode of the whole device: the internet is cut off to keep data private. Tick **Offline**
on the stage (it brings the gradient with it) and the same light changes its dress, on every state, with
nothing about the states themselves changing:

- **Colour.** The same Blob in another of the tool's palettes. The dots beside the tick box choose which:
  Lilac (the default), Coral, Indigo or Blush. The colours are read off the tool's ramp at the same tones
  the online look takes from Lime, with the palette's own halation tint.
- **Shape**, because a state is never told by colour alone. The light is held back from the edge of
  the screen, with nothing drawn round it. The band outside it is left empty, and round the very edge runs
  a ring of small dots in the brand's offline grey: the line out, cut.
- **Ring colour.** The dotted rings beside the palette dots choose the colour of that ring: the offline
  grey (the default), or a colour out of the palette Offline is wearing, as the Visual Treatment tool holds
  it: its Deep tone, a low tone, the body of the palette, its Bright tone, or the tint its halation bleeds.
  Change the palette and the choices change with it.
- **Pace.** Half the speed, and no gloss.

Online and Offline change into one another over 0.7s. The caption carries the word Offline, exports made
with it ticked carry `_Offline` in their names, and the spec describes both looks under `gradient`. In the
web runtime: `avatar.gradient = true; avatar.offline = true; avatar.offlinePalette = "lilac"; avatar.offlineRing = "grey";`.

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
| `orb-states.js` | Nine states (Working, Searching, Listening, Solving, Connecting, Weaving, Composing, Breathing, Shaping) whose movement comes from thinking-orbs and which are made of the avatar's own parts. Each starts and ends on the dot and opens and closes with the same peel every change of state uses. Ten main marks: round in front and soft-square behind, Speaking's upright capsules where the library draws bands, links as thick as the dots they join, with paths and lattice as trim. Built into `states.html`: Working, Searching, Listening, Solving and Weaving are states 11 to 15; the other four wait in the library. |
| `orb-lattice.js` | An earlier study of the same nine: the library's whole figure (a globe of 26, a cube of 26) in bold marks. Richer pictures, but they do not share a frame with the rest. Ready to add in Import, to compare. |
| `thinking-orbs.js` | The same nine in the library's own look (hundreds of fine dots), adapted only as far as this engine needs: exact loops, and greys turned into dot size. Ready to add in Import, to compare. |

After editing a motion file, import it again in `states.html` (states from it update in place), then use
**Save tool with these states** to write the page with the new source built in.

## Credits and licences

- The avatar, its ten approved states, the motion engine and the Avatar States tool were designed by
  [HOW+HOW](https://how.studio). The Motion Lab shell and the later additions to the states tool (motion
  import, added states, Controls, the orb states) are not part of the approved set.
- Recording's ring of ticks is the InHere Motion Kit V3 concept (Figma *Inhere - Brand Guidelines*,
  Avatar, Further Experiments), rebuilt in the engine; it replaces the approved Microphone.
- The orb movements come from [thinking-orbs](https://github.com/Jakubantalik/thinking-orbs) by Jakub
  Antalik, MIT licensed. Its notice is carried in both files under `motions/`.
- `states.html` bundles [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) by Vanilagy, MIT licensed.
