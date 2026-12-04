<!-- AI Disclosure: This Threlte animation code was generated with Claude and tested/integrated by me (Sieuwke) for this assignment. -->
<script lang="ts">
  import { T, useTask, useThrelte } from '@threlte/core'

  // ---------- Settings ----------
  const COUNT = 10 // number of cubes in the trail
  const SIZE = 0.5 // size of the first cube
  const ZOOM = 50 // camera zoom = pixels per world unit (1 unit = 50px)
  const FOLLOW = 0.01 // lower = faster trail, higher = slower and floatier (keep below 1)

  // useThrelte gives access to the renderer, so we can find the canvas on the page
  const { renderer } = useThrelte()

  // ---------- Data that changes ----------
  // Where the mouse is, in world units. Not $state, because we only read it inside useTask
  let cursor = { x: 0, y: 0 }

  // One {x, y} position per cube, all starting in the middle.
  // $state.raw means Svelte only redraws when the whole array is replaced
  let trail = $state.raw(Array.from({ length: COUNT }, () => ({ x: 0, y: 0 })))

  // Seconds since the scene started. Drives the bobbing, spinning and colors
  let time = $state(0)

  // ---------- Mouse ----------
  // Convert the mouse position (pixels) to world units
  function onMove(e: PointerEvent) {
    // Size and position of the canvas on the page (needed when a header sits above it)
    const rect = renderer.domElement.getBoundingClientRect()

    cursor = {
      // Pixels from the canvas center, divided by ZOOM to get world units
      x: (e.clientX - rect.left - rect.width / 2) / ZOOM,
      // Minus sign: on screen "down" is positive, in 3D "up" is positive
      y: -(e.clientY - rect.top - rect.height / 2) / ZOOM
    }
  }

  // ---------- Animation (runs every frame) ----------
  // The first cube sticks to the cursor,
  // every other cube moves a bit towards the cube before it
  useTask((delta) => {
    // delta = seconds since the last frame (about 0.016)
    time += delta

    // Share of the gap a cube closes this frame (0 to 1).
    // Using delta makes the speed the same on slow and fast computers
    const k = 1 - FOLLOW ** delta

    // map creates a new array, which makes Svelte redraw the cubes
    trail = trail.map((p, i) =>
      i === 0
        ? cursor // first cube: exactly on the cursor
        : {
            // other cubes: move a fraction (k) of the distance towards the cube in front
            x: p.x + (trail[i - 1].x - p.x) * k,
            y: p.y + (trail[i - 1].y - p.y) * k
          }
    )
  })
</script>

<svelte:window
  // listen to mouse movement anywhere on the window
  onpointermove={onMove}
/>

<T.OrthographicCamera
  // camera without perspective, so cubes don't get smaller when further away
  zoom={ZOOM}
  makeDefault
/>

<T.AmbientLight
  // lights everything evenly
  intensity={2}
/>
<T.DirectionalLight
  // gives the shading on the sides of the cubes
  position={[3, 5, 5]}
  intensity={2}
/>

{#each trail as p, i}
  <T.Mesh
    // p = position of this cube, i = index (0 = at the cursor)
    position.x={p.x}
    // every cube floats higher than the one before (i * 0.15) and bobs up and down.
    // "i * 2.3" makes every cube start at a different point of the wave
    position.y={p.y + i * 0.15 + Math.sin(time * 1.5 + i * 2.3) * 0.25}
    // every cube gets its own depth so they don't cut through each other
    position.z={-10 - i}
    // sin(i * ...) gives each cube its own fixed tilt, "+ time * ..." adds a slow spin.
    // the different numbers (3, 5, 7) make the tilts differ from each other
    rotation.x={Math.sin(i * 3 + 1) * 0.8 + time * 0.3}
    rotation.y={Math.sin(i * 5 + 2) * 0.8 + time * 0.2}
    rotation.z={Math.sin(i * 7 + 3) * 0.4}
    // cubes get smaller towards the tail, down to 30% of SIZE.
    // i / COUNT goes from 0 at the cursor to almost 1 at the tail
    scale={SIZE * (1 - (i / COUNT) * 0.7)}
  >
    <T.BoxGeometry />
    <T.MeshStandardMaterial
      // rainbow color: the hue (0-360) shifts per cube and over time,
      // "% 360" wraps around the color wheel. Commas are required, three.js ignores spaces
      color={`hsl(${(i * 40 + time * 20) % 360}, 100%, 80%)`}
      roughness={0.5}
      transparent
      // tail cubes are more see-through
      opacity={1 - (i / COUNT) * 0.7}
      toneMapped={false}
    />
  </T.Mesh>
{/each}