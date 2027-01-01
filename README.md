# Bayview Tower (React)

An interactive 3D office building: a basement car park, a reception hall and 24 office floors with 38 offices, each planned and furnished differently. React owns the page, the overlay and the layers. The 3D engine in `src/engine/` is plain JavaScript (Three.js), started and torn down by one React component.

The original Bayview office is still here, unchanged, in the east wing of floor 7. Its furniture, interactions and look are what every other office is built on.

## Run it

```powershell
npm install
npm run dev        # development server, http://localhost:5173
```

For the production build and the local apple-os relay:

```powershell
npm run build      # writes dist/
npm run serve      # serves dist/ on http://localhost:5178 and the apple-os relay on 5179
```

Check every floor plan for overlaps, blocked doors and misplaced pieces:

```powershell
npm run check
```

## The building

| Level | What is there |
| --- | --- |
| B1 | Car park: 57 marked bays (tenants, visitors, electric, accessible, deliveries), motorcycles, bicycles, ramp |
| G | Reception, directory wall, speed gates, café, security, post room, events room, signed fire exits |
| 1 to 24 | Offices. One, two or three per floor, always behind their own front door |
| 17 to 18 | Arcadia Pictures, one office on two floors |
| 21 to 23 | Solstice Technologies, one office on three floors |

Every level has the same core: two lifts, two enclosed fire stairs, washrooms, and an evacuation plan drawn from that floor's own walls.

## Getting around

- **Tower view:** drag to turn it, click a floor to go in, or use Spread floors to see every plan.
- **Directory:** find an office by name, trade or floor number.
- **On a floor:** Page Up and Page Down change floor, Esc goes back out.
- **On foot (Walk):** `WASD` to move, `Enter` to use what the dot is on, `N`/`P` to step through nearby objects, `Space` to drink, `X` to put a cup down. Choosing another floor takes you there by lift. Fire stairs and the open stairs inside the larger offices work too.
- **Addresses:** `#tower`, `#lobby`, `#parking` and `#floor-12` open that place directly.

## Layout

| Path | Role |
| --- | --- |
| `src/components/` | Starts the engine; markup for the overlay, computer screen and notepad |
| `src/engine/main.js` | `startOffice()`: renderer, loop, input; returns a teardown |
| `src/engine/tower/program.js` | Which level is which, the list of offices, the directory |
| `src/engine/tower/plate.js` | The typical floor: `half`, `pair`, `whole`, and the `Plan` recorder |
| `src/engine/tower/offices/` | The 38 offices: finishes and layouts |
| `src/engine/tower/core.js`, `ground.js`, `basement.js`, `vehicles.js` | Lifts, stairs and signs; reception; car park |
| `src/engine/tower/exterior.js` | The building from outside, with a miniature of every floor |
| `src/engine/tower/levels.js` | Loading levels and moving between them |
| `src/engine/furniture/catalogue.js` | Every piece a layout can use, with its footprint |
| `src/engine/rooms/` | One level: shell, lighting, collisions, and the original Bayview rooms |
| `src/engine/interactions/`, `ui/`, `core/` | Behaviours, panels, camera and rendering |

## Adding or changing an office

An office is a tenant (name, sign, finishes) and a plan (rooms and furniture in metres). In a wing, `u` runs from the façade (0) to the core (15.7) and `v` from north (0) to south (26). East wings are mirrored for you.

```js
const acme = tenant('acme', 'Acme', 'What they do', 'hex', ['teal', 'cream'], { wood: 'oak', seat: 'teal', sofa: 'sand' }, { floor: 'plankOak' });

half(level, 'W', acme, (s) => {
  s.room('meet', 'Meeting room', 0, 0, 5, 5, { walls: 'SE', glass: 'S', doors: { S: 4 } });
  s.zone('floor', 'Open floor', 0, 5, 15.79, 26);
  s.meeting(2.4, 2.4, { w: 2.4, chair: 'loop' }).pinwheel(4, 10, { computer: 'laptop' }).plant(1, 24, { kind: 'palm' });
});
```

The same plan makes the detailed floor, its miniature in the tower view, the evacuation drawing and the check. Finish and fabric names are in `SWATCH` in `src/engine/core/materials.js`.

## Notes

- Every piece of furniture is a named, selectable object. The Objects panel lists everything on the current floor.
- Only the level you are on is fully furnished. The last three visited stay in memory; notepad drawings are kept after that.
- Static furniture is merged into one mesh per room and material; moving parts (doors, drawers, chairs, cups) are marked with `userData.moves`.
- Screens open the live apple-os site through the relay. If it cannot be reached, a built-in desktop opens instead.
